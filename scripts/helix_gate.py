#!/usr/bin/env python3
"""Queue local Helix commands without changing Helix's own locks or sync state."""
import fcntl
from contextlib import contextmanager
import json
import os
from pathlib import Path
import signal
import stat
import statistics
import subprocess
import sys
import time


def replace_json(path, value):
    temp = path.with_suffix('.tmp-' + str(os.getpid()))
    temp.write_text(json.dumps(value))
    temp.replace(path)


class Ticket:
    """Order contenders under a short directory mutex. Execution still needs
    the original writer lock. Death releases the ticket's flock, even on SIGKILL."""

    def __init__(self, lock, name):
        self.root = lock.with_name(lock.name + '.queue')
        self.root.mkdir(mode=0o700, exist_ok=True)
        info = self.root.lstat()
        if not stat.S_ISDIR(info.st_mode) or info.st_uid != os.getuid() or info.st_mode & 0o077:
            raise RuntimeError('Helix ticket directory must be private')
        self.name = name
        self.entered = time.time()
        self.queued_at = time.monotonic()
        self.started = None
        self.position = None
        self.status = os.environ.get('SWEGEN_QUEUE_STATUS')
        self.history = self.root / 'durations.json'
        with self.mutex():
            number = max((int(p.stem) for p in self.root.glob('*.ticket')), default=0) + 1
            self.path = self.root / f'{number:020d}.ticket'
            self.file = self.path.open('x+')
            fcntl.flock(self.file, fcntl.LOCK_EX)
            self.file.write(name)
            self.file.flush()

    @contextmanager
    def mutex(self):
        fd = os.open(self.root, os.O_DIRECTORY | os.O_NOFOLLOW)
        try:
            fcntl.flock(fd, fcntl.LOCK_EX)
            yield
        finally:
            os.close(fd)

    def durations(self):
        try:
            return json.loads(self.history.read_text())
        except (FileNotFoundError, ValueError):
            return {}

    def report(self, position, estimate=None):
        if not self.status or self.position == position:
            return
        self.position = position
        replace_json(Path(self.status), dict(operation=self.name, position=position,
                                             enteredAt=self.entered, updatedAt=time.time(),
                                             etaSeconds=estimate))

    def first(self):
        ahead = []
        with self.mutex():
            for other in sorted(self.root.glob('*.ticket')):
                if other == self.path:
                    break
                with other.open() as ticket:
                    try:
                        fcntl.flock(ticket, fcntl.LOCK_EX | fcntl.LOCK_NB)
                    except BlockingIOError:
                        ahead.append(ticket.read())
                    else:
                        other.unlink()
            if ahead and self.status and self.position != len(ahead):
                samples = self.durations()
                estimate = None
                if all(samples.get(k) for k in ahead):
                    estimate = round(sum(statistics.median(samples[k]) for k in ahead))
                self.report(len(ahead), estimate)
        return not ahead

    def close(self):
        with self.mutex():
            self.path.unlink(missing_ok=True)
            self.file.close()
            if self.started is not None:
                history = self.durations()
                history[self.name] = history.get(self.name, [])[-19:] + [round(time.monotonic() - self.started, 2)]
                replace_json(self.history, history)
        if self.status:
            status = Path(self.status)
            status.unlink(missing_ok=True)
            end = time.monotonic()
            with status.with_name('helix-times.jsonl').open('a') as log:
                print(json.dumps(dict(operation=self.name, enteredAt=self.entered,
                                      queuedMs=round(1000 * ((self.started or end) - self.queued_at)),
                                      heldMs=round(1000 * (end - self.started)) if self.started else None)), file=log)


def author_status(event):
    """Private PTY control pipe, deliberately not inherited by the Helix child."""
    if os.environ.get('SWEGEN_AUTHOR_STATUS_FD'):
        try:
            os.write(int(os.environ['SWEGEN_AUTHOR_STATUS_FD']), (json.dumps({'type': event}) + '\n').encode())
        except (OSError, ValueError):
            pass


def operation(args):
    if 'task' in args:
        at = args.index('task')
        return ' '.join(args[at:at + 2])
    return args[0] if args else 'help'


def main():
    executable, *args = sys.argv[1:]
    # These do not take Helix's writer and remain usable inside an author session.
    if not args or any(arg in ('--help', '-h', '--version') for arg in args) or args[0] in ('help', 'version'):
        os.execv(executable, [executable, *args])
    # Helix 0.4 doctor also acquires run/state.lock. Queue diagnostics alongside
    # other state operations rather than racing concurrent startup preflights.
    if os.environ.get('SWEGEN_HELIX_ACTIVE'):
        print('Close and save the active Helix author session before running another Helix command.', file=sys.stderr)
        return 75

    lock_path = Path(os.environ['SWEGEN_HELIX_GATE_LOCK'])
    lock_path.parent.mkdir(mode=0o700, parents=True, exist_ok=True)
    fd = os.open(lock_path, os.O_RDWR | os.O_CREAT | os.O_CLOEXEC | os.O_NOFOLLOW, 0o600)
    if not stat.S_ISREG(os.fstat(fd).st_mode) or os.fstat(fd).st_uid != os.getuid():
        os.close(fd)
        raise RuntimeError('Helix queue lock must be a regular file owned by the current user')
    child = None
    cancelled = 0

    def cancel(signum, _frame):
        nonlocal cancelled
        cancelled = signum
        if child is not None and child.poll() is None:
            # PTY signals already reach the whole foreground group. Non-TTY
            # controller cancellation targets this wrapper and needs forwarding.
            if not os.isatty(0):
                try:
                    child.send_signal(signum)
                except ProcessLookupError:
                    pass

    for signum in (signal.SIGINT, signal.SIGTERM, signal.SIGHUP):
        signal.signal(signum, cancel)
    acquired = False
    waiting = False
    job = os.environ.get('SWEGEN_HELIX_JOB', '')
    deadline = time.monotonic() + 14400
    ticket = Ticket(lock_path, operation(args))
    try:
        while not acquired:
            if cancelled:
                return 128 + cancelled
            try:
                if not ticket.first():
                    raise BlockingIOError()
                fcntl.flock(fd, fcntl.LOCK_EX | fcntl.LOCK_NB)
                acquired = True
            except BlockingIOError:
                try:
                    owner = json.loads(os.pread(fd, 4096, 0))
                except (ValueError, OSError):
                    owner = {}
                if job and owner.get('job') == job and owner.get('operation') == 'task author':
                    print('Close and save this job\'s active author session before requesting another Helix command.', file=sys.stderr)
                    return 75
                if not waiting:
                    if ticket.position is None:  # Existing pre-ticket writer.
                        ticket.report(1)
                    author_status('helix_queued')
                    print('[swegen] Waiting for another local Helix operation to finish; remote compute can continue.', file=sys.stderr, flush=True)
                    waiting = True
                if time.monotonic() >= deadline:
                    raise TimeoutError('Timed out waiting for the shared local Helix queue')
                time.sleep(0.1)
        if cancelled:
            return 128 + cancelled
        ticket.started = time.monotonic()
        ticket.report(0, 0)
        owner = json.dumps({'pid': os.getpid(), 'job': job, 'operation': operation(args)}).encode()
        os.ftruncate(fd, 0)
        os.pwrite(fd, owner, 0)
        if waiting:
            print('[swegen] Local Helix queue acquired.', file=sys.stderr, flush=True)
        env = os.environ.copy()
        env.pop('SWEGEN_AUTHOR_STATUS_FD', None)
        env.pop('SWEGEN_QUEUE_STATUS', None)
        if operation(args) == 'task author':
            env['SWEGEN_HELIX_ACTIVE'] = 'author'
        author_status('helix_started')
        child = subprocess.Popen([executable, *args], env=env)
        if cancelled and not os.isatty(0):
            child.send_signal(cancelled)
        code = child.wait()
        return code if code >= 0 else 128 - code
    finally:
        # Hold the queue until Helix has finished cleanup, including cancellation.
        if child is not None and child.poll() is None:
            child.terminate()
            child.wait()
        if acquired:
            os.ftruncate(fd, 0)
        os.close(fd)
        ticket.close()


if __name__ == '__main__':
    sys.exit(main())

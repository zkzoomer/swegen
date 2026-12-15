import * as fs from 'node:fs'
import * as path from 'node:path'
import {createHash, randomUUID} from 'node:crypto'
import {spawnSync} from 'node:child_process'
import {setTimeout as delay} from 'node:timers/promises'

type Next = {owner: 'author' | 'operator' | 'none'; action: string}
type Active = {operation: string; action: string; startedAt: string; job?: string}
type Outcome = 'running' | 'completed' | 'review_required' | 'incomplete'
type Result = {error?: string; exitCode?: number; turn?: {status: string; usage?: object}; event?: string;
  traceSaved?: boolean; sent?: boolean; passed?: boolean; qc?: {status: string}}
const now = () => new Date().toISOString()
const idle: Next = {owner: 'none', action: 'wait'}

export function saveJson(file: string, value: unknown) {
  const temp = file + '.' + randomUUID()
  fs.writeFileSync(temp, JSON.stringify(value, null, 2) + '\n', {mode: 0o600, flag: 'wx'})
  fs.renameSync(temp, file)
}

// A lifetime lock for one assignment, not a global lock on compute. flock(1)
// locks the shared open-file description; Node holds it until close or death.
export function claimTask(gate: string, taskId: string): () => void {
  const dir = path.join(path.dirname(gate), 'active-tasks')
  fs.mkdirSync(dir, {recursive: true, mode: 0o700})
  const file = path.join(dir, createHash('sha256').update(taskId).digest('hex'))
  const fd = fs.openSync(file, fs.constants.O_RDWR | fs.constants.O_CREAT | fs.constants.O_NOFOLLOW, 0o600)
  const lock = spawnSync('flock', ['-n', '3'], {stdio: ['ignore', 'ignore', 'pipe', fd]})
  if (lock.status !== 0) {
    fs.closeSync(fd)
    throw lock.error ?? new Error(lock.status === 1 ? 'Task already has a live controller; attach to its context' : 'Failed to lock task')
  }
  return () => fs.closeSync(fd)
}

export class RuntimeSession {
  readonly context: string
  readonly queueFile: string
  readonly stop = new AbortController()
  private end!: (reason?: string) => void
  readonly done = new Promise<string | undefined>(resolve => {this.end = resolve})
  private active = new Map<string, Active>()
  private work = new Set<Promise<void>>()
  private timer: NodeJS.Timeout
  private state: Outcome = 'running'
  private phase = 'startup'
  private next = idle
  private startedAt = now()
  private changedAt = this.startedAt
  private lastOperation?: string
  private lastInner?: string
  private workerId?: string
  private delivery?: string
  private finishing = false
  private lastInteraction = Date.now()
  private writerIdle?: () => boolean

  constructor(readonly logs: string, readonly taskId: string, private redact: (text: unknown) => string,
              private idleMs: number) {
    this.context = path.join(logs, 'context.json')
    this.queueFile = path.join(logs, 'helix-queue.json')
    fs.mkdirSync(path.join(logs, 'operations'), {mode: 0o700})
    this.update('startup')
    this.timer = setInterval(() => {
      if (!this.finishing && this.writerIdle?.() && !this.busy('inner-') && Date.now() - this.lastInteraction >= idleMs)
        this.requestEnd('Unattended Helix writer exceeded its idle deadline')
      this.publish()
    }, 10_000)
    this.timer.unref()
  }

  private publish() {
    saveJson(path.join(this.logs, 'runtime.json'), {
      version: 1, role: 'author', taskId: this.taskId, pid: process.pid,
      threadId: process.env.CODEX_THREAD_ID || null, context: this.context,
      state: this.state, phase: this.phase, next: this.next,
      startedAt: this.startedAt, changedAt: this.changedAt, heartbeatAt: now(),
      workerId: this.workerId ?? null, active: [...this.active.values()],
      lastOperation: this.lastOperation, pendingInnerInput: this.lastInner, delivery: this.delivery,
    })
  }
  record(data: object) {
    fs.appendFileSync(path.join(this.logs, 'runtime-events.jsonl'), JSON.stringify({at: now(), phase: this.phase, ...data}) + '\n', {mode: 0o600})
  }
  update(phase: string, next: Next = idle) {
    this.phase = phase
    this.next = next
    this.changedAt = now()
    this.record({type: 'phase', next})
    this.publish()
  }
  ready(writerIdle: () => boolean) {
    this.writerIdle = writerIdle
    this.update('intake', {owner: 'author', action: 'read_assignment'})
    this.receipt('ready', {context: this.context, assignment: path.join(this.logs, 'JOB.md')})
  }
  workerAllocated(id: string) {this.workerId = id; this.publish()}
  workerReady() {
    const operation = [...this.active.values()].find(item => /^(worker|qc)-/.test(item.action))
    if (!this.finishing && this.phase === 'provisioning' && operation) this.update(operation.action)
  }
  interact() {this.lastInteraction = Date.now()}
  busy(prefix = '') {return [...this.active.values()].some(op => op.action.startsWith(prefix))}
  get closing() {return this.finishing}
  requestEnd(reason?: string) {
    if (this.finishing) return
    this.finishing = true
    if (reason) this.stop.abort()
    this.update(reason ? 'recovering' : 'finalizing')
    this.end(reason)
  }
  async drain() {
    this.stop.abort()
    await Promise.allSettled(this.work)
  }
  private receipt(operation: string, result: unknown) {
    const file = path.join(this.logs, 'operations', operation + '.json')
    if (JSON.stringify(result).length > 6400) {
      const details = path.join(this.logs, operation + '-details.json')
      saveJson(details, result)
      result = {operation, details, note: 'Inspect the full result in the private log before continuing.'}
    }
    saveJson(file, result)
    this.record({type: 'result', operation, bytes: fs.statSync(file).size})
  }
  complete(state: Exclude<Outcome, 'running'>, delivery?: string, error?: unknown) {
    clearInterval(this.timer)
    this.state = state
    this.delivery = delivery
    const next: Next = state === 'completed' ? {owner: 'none', action: 'authoring_complete'} :
      {owner: 'operator', action: state === 'review_required' ? 'review_disputes' : 'inspect_recovery'}
    this.update('closed', next)
    this.receipt('finished', {state, next, delivery, error: error && this.redact(error).slice(-1000), logs: this.logs})
  }
  // Response delivery and job lifetime are independent: losing a client only
  // detaches the waiter. The operation remains addressable in this run.
  schedule(action: string, run: (jobStarted: (id: string) => void) => Promise<unknown>) {
    if (this.finishing) throw new Error('Runtime is closing')
    const operation = randomUUID()
    const active: Active = {operation, action, startedAt: now()}
    this.active.set(operation, active)
    this.update(action)
    const work = (async () => {
      let result: unknown
      try {
        result = await run(id => {active.job = id; this.publish()})
      } catch (error) {
        result = {error: this.redact(error).slice(-1500)}
      }
      this.interact()
      this.active.delete(operation)
      this.lastOperation = operation
      const value = result as Result
      if (value.turn?.usage) this.record({type: 'inner-usage', phase: 'inner-send', usage: value.turn.usage})
      this.receipt(operation, {operation, action, job: active.job, result})
      if (this.finishing) return
      const failed = value.error || value.exitCode || value.passed === false || value.sent === false ||
        value.turn && value.turn.status !== 'completed' || value.event === 'closed' && !value.traceSaved
      if (action.startsWith('inner-'))
        this.lastInner = ['input_required', 'inspection_required'].includes(value.event ?? '') ? operation : undefined
      const next = this.lastInner ? 'inspect_inner_prompt' : failed ? 'inspect_failure' :
        value.qc ? 'review_qc' : 'review_result'
      this.update(action + ':result', {owner: 'author', action: next})
    })()
    this.work.add(work)
    work.then(() => this.work.delete(work), error => this.requestEnd(this.redact(error)))
    return {context: this.context, operation}
  }
}

function readJson(file: string) {
  try {
    const stat = fs.lstatSync(file)
    if (!stat.isFile() || stat.size > 2 * 1024 * 1024) throw new Error('Invalid runtime receipt')
    return JSON.parse(fs.readFileSync(file, 'utf8'))
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return undefined
    throw error
  }
}
export function readStatus(context: string) {
  const logs = path.dirname(path.resolve(context))
  const status = readJson(path.join(logs, 'runtime.json'))
  if (!status || status.version !== 1 || status.context !== path.resolve(context)) throw new Error('Unknown runtime context')
  if (status.state === 'running') {
    const queue = readJson(path.join(logs, 'helix-queue.json'))
    if (queue) {
      status.helix = {...queue, elapsedSeconds: Math.floor(Date.now()/1000 - queue.enteredAt),
        etaSeconds: queue.etaSeconds == null ? null : Math.max(0, Math.round(queue.etaSeconds + queue.updatedAt - Date.now()/1000))}
      if (queue.position > 0) status.waitingFor = 'helix'
    }
    let live = Date.now() - Date.parse(status.heartbeatAt) < 60_000
    try {process.kill(status.pid, 0)} catch {live = false}
    if (!live) {
      status.state = 'unreachable'
      status.next = {owner: 'operator', action: 'verify_controller_and_recover'}
    }
  }
  return status
}

// Both the CLI and the read-only MCP tool wait on the same atomic receipts.
// Their cancellation signal is deliberately not the controller stop signal.
export async function awaitResult(context: string, operation: string, signal: AbortSignal) {
  if (!/^(ready|finished|[a-f0-9-]{36})$/.test(operation)) throw new Error('Invalid operation')
  const file = path.join(path.dirname(context), 'operations', operation + '.json')
  while (true) {
    signal.throwIfAborted()
    const status = readStatus(context)
    const result = readJson(file)
    if (operation !== 'ready' && result !== undefined) return result
    if (status.state === 'unreachable') throw new Error('Runtime unreachable; inspect ' + status.context)
    if (status.state !== 'running') {
      if (operation !== 'ready' && operation !== 'finished') throw new Error('No receipt for operation in closed runtime')
      const closed = readJson(path.join(path.dirname(file), 'finished.json'))
      if (closed) return closed
      if (Date.now() - Date.parse(status.heartbeatAt) > 5000) throw new Error('Missing final receipt; inspect controller logs')
    } else if (result !== undefined) {
      return result
    } else if (operation !== 'ready' && operation !== 'finished' && !status.active.some((a: Active) => a.operation === operation)) {
      throw new Error('Unknown operation for this task')
    }
    await delay(500, undefined, {signal})
  }
}

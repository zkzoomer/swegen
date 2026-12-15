# Runtime bridge commands

These are **SDK** sequences. With `client: chat`, use [task-chat](task-chat.md)
instead. Long actions already include waiting and QC collection, and the task
chat must pass the current context explicitly. Do not mix the two sequences.

Read the context JSON path supplied in JOB.md / SWEGEN_CONTEXT_PATH. Fields include
helper, taskDir, reasoningFile, staging, logs, workerId, kitDir and remoteStaging. Use the absolute
helper path in that file. SWEGEN_CONTEXT_PATH is inherited by both local agents.
outer-save-text saves staged instruction.md inside taskDir and staged reasoning.md
at reasoningFile in the sibling reasonings tree. Only that file belongs in each
reasoning folder. The returned taskChanged flag distinguishes task edits (including
legacy task-root reasoning removal) from external reasoning-only saves.
taskChanged is a full-task/QC change flag, not an instruction to rerun the oracle.
Small prompt/prose edits need no inner session. For a standalone prose-only request,
the helper can use the latest closed run's saved `--context` and staging without a
live bridge; verify that it names the intended canonical task and no writer is active.
This does not launch a new swegen job or certify old QC against changed wording.
When polishing, include the CURRENT absolute context filename and staging path in
the first inner request. A resumed conversation can remember an old run or inherit
its old bridge context; use the supplied current file and explicit `--context`
when needed. In an active polishing job, write drafts only to that job's staging.
If the conversation is read-only, use the supported menu to open an editable one
within the same Helix process; never rewrite session databases or journals.
The examples below are separate actions, not a script to paste as a batch. Fill
shell variables from the current context and inspect each result before continuing.

```bash
node "$helper" inner-start
node "$helper" inner-read
node "$helper" inner-wait --timeout 45
node "$helper" inner-send --file "$staging/inner-request.md"
node "$helper" inner-exit
```

These are implemented bridge actions, not Helix flags. inner-start opens the real
local `helix task author` in the linked task. Read the screen and handle genuine
prompts, then send one request at a time. Multiline files are pasted literally.
inner-read returns running, phase, ready, launchStarted, exitCode, traceSaved, screen
and the session log path. Wait for ready=true before inner-send. A queued or
connecting launch returns sent=false and sends no bytes; retry the same request only
after readiness. A process existing is not proof that its terminal has connected.
The screen is bounded and remains available to the agent. Logs save status and a
failed exit screen, without repeated terminal redraws. Helix retains its author trace.
inner-wait waits for the first connection, an approval prompt, process exit, or at most 55 seconds,
then returns the rendered state. Use it for ordinary waiting; inspect the screen
before acting. Local Helix write operations share a cross-job queue: a waiting launch is
not a failure. Close/save the session before long remote builds or QC so other jobs
can author, then reopen it for repairs. Download references before opening it; other
Helix write operations within the same active session fail promptly to avoid deadlock.
The controller queues `helix doctor` and `helix task status` too. Only help and
version queries bypass this state queue. Do not bypass native locks.
For genuine menus, inner-key --key enter/up/down/escape/tab/y/n sends a bounded
terminal key; read the prompt and act within the job authorization.
If needed, inner-interrupt sends one Ctrl-C; it does not certify a saved trace.

For a started session, use inner-exit when ready to close. Use bounded waits and
check inner-read for running=false and traceSaved=true. The bridge verifies a
new complete capture and stable upload evidence for this task. Native Helix 0.4
requires closed, contiguous thread-bound receipts covering every byte. Legacy
journals require pending_snapshot=null and uploaded_digest matching events.jsonl.
A console message is not proof. Inspect the returned journal path or traceError.
For a queued launch that has never started Helix, inner-exit cancels the wait instead
of typing into a disconnected terminal. It returns queuedCancelled=true; wait for
running=false. There is no authoring trace to save for that entry. It cannot certify
any edits, and final delivery still requires at least one real saved author segment.

If upload recovery is needed, use supported local `helix task author --upload-only`,
then poll inner-read to recheck the receipt. uploaded=0 means no additional sessions
were uploaded; it is not a failure. Never edit journals, receipts or save state.
If only upload failed, retain the original nonzero exit and verify the recovered
journal and traceSaved after upload-only. A forced exit, incomplete capture or
unresolved upload remains a blocker.

## Compute

```bash
node "$helper" worker-sync --source "$task_dir"
node "$helper" worker-sync --source "$staging/capture-source-task"
node "$helper" worker-run --file "$staging/run-check.sh" --cwd "$remote_run_dir"
node "$helper" worker-status --job "$job_id"
node "$helper" worker-wait --job "$job_id" --timeout 45
node "$helper" worker-logs --job "$job_id"
node "$helper" worker-fetch --remote "$remote_output" --local "$staging/result.mp4"
```

worker-sync accepts only the linked task or a directory under local staging. It
returns a verified content ID/path. The first snapshot is full; later transfers
apply changed files and deletions without altering earlier snapshots. Root generated
jobs/QC/credentials and dependency caches are excluded and reported. Production
folders named jobs are preserved. Symlinks require explicit resolution.

Write shell scripts locally in staging. worker-run sends the script, starts a job in
the same persistent worker and returns its job ID. Use worker-status and worker-logs
while it runs. worker-logs returns recent stdout/stderr plus paths to complete local
copies; final remote evidence is collected before worker cleanup. worker-wait polls
in code and returns status plus logs when done. Completed jobs retain timing receipts.
Ordinary log output is limited to 4000 characters per stream; full logs stay local. Capture/probe paths
belong under /home/daytona/author-staging or /home/daytona/capture-staging. Copy frozen
snapshots into per-run directories before modifying source. Reuse Docker cache.

worker-fetch downloads one file, verifies SHA-256 and writes only a NEW local staging
path. Fetch recordings, frame images, reports or permitted result archives there.
The inner then copies chosen final files into the local task while recording. A raw
archive is not evidence that its media or assertions are correct; inspect contents.

For several artifacts, write a staging JSON array of {"remote":"...","local":"..."}
objects and use worker-fetch-many --file that-file.json. Each download is verified
and each failure is returned; inspect every result. For probe-login recovery use
worker-auth-refresh, then worker-wait on the returned job. Credentials stay private.

## QC commands

```bash
node "$helper" qc-run --checks preflight
node "$helper" worker-wait --job "$job_id" --timeout 45
node "$helper" qc-collect
# After the completed draft preflight and controls, start the initial five lanes:
node "$helper" qc-run
# Wait for the returned job, then qc-collect after each batch.
# For a targeted retry, use the actual affected IDs:
node "$helper" qc-run --checks swemultimodal/probe-gameability,swemultimodal/tests-exercise-observable-behavior
```

qc-run syncs the linked task, clones execution inputs and starts one asynchronous
batch. Wait for its returned job before qc-collect. Results and counters persist in
worker /home/daytona/author-staging/qc and local staging/qc-results; original model
JSON also appears at staging root for stage_qc_reports.py. These commands reduce
mechanical work; the outer still reviews patches, trajectories and verifier evidence.
Use the same ledger for the whole job, including errors. Inspect the receipt for reused
checks; only matching, clean passes are eligible for automatic reuse. Do not run qc-run twice for
the same initial batch or bypass the counters with manual model calls.

After collecting results, preserving reports privately, completing review and
confirming local oracle coverage, finalize on the unchanged task:

```bash
node "$helper" qc-finalize
# Instead, for supported disputes, supply an assessment file:
node "$helper" qc-finalize --file "$staging/qc-review.json"
```

Use `{"disputes":[{"check_id":"...","reason":"...","evidence":["relative/staging-file"]}]}`
with real staging proof for each disputed completed finding. Return explanations
in chat, never in task files. qc-completion.json records passed, review_required or
incomplete. Final task or evidence changes invalidate the gate. Finalize again only
after resolving the change; do not rerun successful models just to refresh a receipt.

## Final local oracle

```bash
node "$helper" oracle-start
node "$helper" oracle-status
node "$helper" oracle-wait --timeout 45
```

A launched job needs at least one real recorded segment in this bridge, all
started segments closed with saved traces, and no active writer. This invokes LOCAL
`helix task oracle --output json` on the linked task. Use oracle-wait for asynchronous
execution and inspect the full log. passed requires exit zero, explicit full reward and stable
input hashes during execution. Run it after initial construction and substantive
changes under [the edit policy](verification.md#small-edits-and-oracle-reuse).
A matching passing result in this bridge can be reused.
oracle-start returns reused=true without launching Helix in that case, preserving
the original input and returning currentInput; staging/oracle-reuse.json records
the two full hashes and execution hash. Full task hashes still govern QC and
packaging. Do not replace a required oracle with a remote result or verbal claim.
A fresh inner segment alone also does not require another oracle.

Record review answers in validation-summary.md before the final oracle. Finish
it with actual oracle and QC results in local staging. The controller handles
[delivery](helix-workflow.md#package-and-return-default-endpoint).

# One task chat, one controller

For an assigned **new build**, this chat is the outer. Don't run `npm start`,
start another agent, fork history or create a second runtime for the assignment.
For review or a small edit alone, use the direct skill route, not this guide.
Technical work still belongs to the recorded local Helix inner.

## Start or reconnect

After eligibility and intake, from the built swegen checkout:

```bash
node dist/runtime.js start --task-url "$url" --pr "$pr"
```

Include the supplied `--brief-file`, `--task-dir` or `--output-dir` when applicable.
Start returns **context + operation**, not completion. Keep both. The context
file itself is written only after queued local checks and task binding. For a live
run use its context instead of starting again. After the ready receipt read
the assignment, AGENTS.md and context. Verify task identity. Use the context's
absolute helper and staging paths. Pass `--context "$context"` explicitly on
each helper call. The chat doesn't inherit swegen's PATH or environment.

**For every operation handle**: do independent useful work first. Then call
`swegen_wait` once with exactly the returned `context` and `operation`. Don't
loop over status, sleep, logs, or terminal reads. Inspect the result, including
errors, exit code and any linked details. If the client lacks that tool, run
`node dist/runtime.js wait --context "$context" --operation "$operation"` in
one pending tool invocation. Keep process-handle waits inside the tool, not
separate model decisions. An external timeout or disconnect detaches the
waiter only; reattach to that **same** operation, never resubmit to check.

For recovery or an explicit status request:
`node dist/runtime.js status --context "$context"` gives state, active operation
IDs, last operation, pending input, next action, worker and queue details.
A stale or closed runtime isn't a live bridge. Inspect evidence and recover
using the existing task and counts. Never treat a progress receipt as proof.
Use `checkpoint --phase reproduction --next "Compare captures"` at material
transitions invisible to the controller; add `--owner operator` for a blocker.
No heartbeat messages from the model.

## Bridge actions

Example: `node "$helper" inner-start --context "$context"`. These actions
return operation handles in chat mode, unlike the SDK launcher:

- `helix-references` downloads into staging/references; `helix-status` checks
  the linked task. Never call raw Helix from this chat to bypass the queue.
- `inner-start` waits through the queue and connection. Require connected
  and ready=true before `inner-send --file "$staging/request.md"`. This waits
  for the matching native turn, input or exit. Check sent=false, turn status
  and response. Use `inner-read` only for needed screen detail.
- On input_required, inspect the real prompt, handle only authorized choices
  via `inner-key --key ...`, then use `inner-wait` for the same turn. Do not
  repeat the request. On inspection_required or missing events, diagnose the
  terminal first. Composer visibility or silence isn't completion.
- `inner-exit` when idle; verify closed, running=false and traceSaved=true.
  To cancel a queued start use inner-exit and inspect the original start receipt.
  No trace exists for a never-started entry. For upload-only recovery use
  `helix-upload-trace`, then inner-read to recheck the native receipt.
- `worker-sync --source "$source"`, `worker-run --file "$script"` (optional
  `--cwd "$remote_dir"`), `worker-fetch`, `worker-fetch-many` and
  `worker-auth-refresh` use the [usual inputs](local-bridge.md#compute).
  The first sync, run or QC provisions the one worker. Reread context for
  worker ID and browser image. Clone snapshots before mutation. Keep the
  writer closed during long remote work. One tracked compute operation and
  one local operation may overlap; never edit frozen inputs.
- `qc-run --checks preflight`, then after controls `qc-run` for all five
  lanes. Each wait includes collection. No extra worker-wait or qc-collect
  on success. Use qc-collect separately for recovery. Review original results
  and [retry only affected checks](qc-loop.md).
- `oracle-start` includes the wait or returns verified reuse. Check passed
  and log, not just exit code. The writer must already be saved.

Short actions (keys, reads, checkpoint, outer-save-text, qc-finalize) return
directly. Keep the existing [text and evidence rules](verification.md).
After final review, local oracle, qc-finalize and validation-summary.md, call
`runtime-finish` and wait for **finished**. If blocked or stopping, save the
inner and evidence, then `runtime-abort --reason "specific reason"` and wait
for recovery. Don't leave the service running when ending the assignment.
Report completed, review_required or incomplete exactly; no hosted claims.

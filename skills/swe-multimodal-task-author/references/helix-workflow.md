# Helix workflow and sandbox boundaries

Use for download, session control, uploads, artifact transfers, and recovery.

## Intake

The [launcher](worker-launch.md#launch-contract) downloads or verifies the assigned
task before the outer starts. Use context.taskDir. Do not create another task or
download over a linked draft. Inspect its template, source, media, solution, tests,
metadata and receipts first. If needed, use supported local
`helix task references download` before opening the writer. Keep references
outside the submission.

Keep the skill and author staging outside the configured task root. Use persistent
staging for text drafts, captures, job state, frozen verifiers, and selected evidence;
`/tmp` is suitable only for disposable scratch. Neither `.gitignore` nor deleting
generated files later guarantees that Helix never captured them.

## Local agents and remote compute

Both agents run locally. Read [local-bridge.md](local-bridge.md) for the actual bridge.
The outer uses the local Codex login and supervises the local interactive Helix
session. Daytona receives frozen execution copies and the private capture kit;
it has no Helix pairing or authoring agent. Keep the laptop awake.

The launcher verifies local Helix/Codex, Python, uv and Docker before creating one
compute worker. Runtime kit transfer does not prove capture/provider availability.
Tier 2 still restricts other nonessential destinations; classify those failures as
infrastructure. Never copy Helix credentials or sync databases to the worker. The
launcher's private Codex login transfer is the documented rv probe exception.

The terminal controller provides real PTY input/output and screen reconstruction.
Fixture tests are not proof of trace upload. Require [journal confirmation](local-bridge.md)
for each started segment, including after upload-only recovery. Do not substitute another SDK agent
for the recorded session, fabricate save messages, remove locks or edit journals.

## Recorded authoring

Use [inner-start](local-bridge.md) for the real local `helix task author`.
This opens interactive Codex; it is not an ordered form. Supply the task goal,
scope/exclusions, supplied task text, media paths, technical build request and
validation criteria. The inner session makes substantive technical changes. Small
revisions use the direct local path in
[verification.md](verification.md#small-edits-and-oracle-reuse), without joining
the shared Helix queue. The inner may flag factual gaps in supplied text; the outer revises and saves its prose with outer-save-text.

Prepare capture prerequisites in an outer disposable scaffold first. If a preliminary
recorded session is necessary, save it and record the ordering exception. Resume for
technical media integration and repairs; the outer saves both prose files. Exit
Codex and wait for Helix's saved-session confirmation before closing the terminal,
interrupting again, or launching separate writers. Recover unfinished trace uploads from the task folder with:

```bash
helix task author --upload-only
```

An active authoring session can hold a writer lock. Do not remove locks or force
competing oracle/upload processes. Trace upload and task-file upload are distinct;
absence of a transcript in the task folder does not prove absence of a saved trace.

## Local oracle

After [post-drafting review](verification.md#post-drafting-review-before-handoff),
save and close author segments. Use the [local bridge](local-bridge.md#final-local-oracle)
for `helix task oracle`, not a separate competing process.

Helix uses a pinned Harbor runner and Docker. The oracle runs the supplied reference
solution, collects its change, and grades through the task verifier. It does not ask
a solver model to implement the task. Independently establish starter failures and
fair alternatives; a green oracle proves only the reference path passes its verifier.
Reuse a passing result after small edits when executable inputs still match.
Prompt/prose or descriptive metadata changes need local review, not another
session or reference execution. See verification.md for classification and QC reuse.
Local success does not replace required hosted checks.

The first run needs setup network access. On cancellation, wait for Docker cleanup.
Use installed help/upgrade if capabilities are missing; do not replace the recorded
workflow with an independently launched Codex process and call it Helix provenance.

## Package and return (default endpoint)

After the local gates and any assigned hosted work, the outer finishes
validation-summary.md and exits. The controller checks readiness, validates external reasoning, runs
local `helix task zip` and audits the handoff. Do not wait inside the outer for
that future ZIP or make a competing export. With `SWEGEN_SKIP_TASK_ZIP=1` the
linked folder is the deliverable; all other gates still apply.

The coordinator checks the controller log, audit, output path and SHA256 against
the reviewed version. The handoff contains the official task ZIP and validation
summary. Neither private staging nor diagnostics belong in the task ZIP.
A review handoff is not a clean pass. An incomplete recovery archive is not
submission evidence.

The outer keeps `reasonings/<task-folder>/reasoning.md` current during building and
polishing, then saves the reviewed final platform fields with outer-save-text.
Return its path/hash for direct entry into the platform. This file stays outside
the task and official ZIP. External reasoning-only saves need no resumed author
session or new task oracle. Migration removing legacy task-root reasoning also
does not change executable inputs. Use authoring.md for the exact field mapping.

## Optional upload and platform gates

Only if JOB.md includes upload, use the reviewed linked task after the local
gates, before the outer exits. Do not ask for repeat approval:

```bash
helix task status
helix task upload
```

Inspect unexpected files/conflicts first. Confirm the uploaded task version and match
all later checks/results to it. Upload is distinct from submission. Hosted oracle,
checks, final-attempt selection/analysis, judge review, later evaluation stages,
required metadata, and final submission are separate gates. Follow the live pipeline;
do not hardcode a historical model ladder.

Run remote evaluation and final submission only within the initial job's authorization
and spending/retry limits. Do not repeat approvals already granted. If an interface
for a website-only gate is unavailable, report that gate instead of inventing a CLI
command or claiming completion. Listing/downloading results is read-only retrieval.

`helix task zip` also supports website upload, but does not repair broken sync state. `helix task download` fetches updates in a linked folder.
Resolve conflicts before intentionally discarding either version.

## Results outside the task root

```bash
helix --output json task checks list
helix task checks download --run RUN_ID --format zip --destination /outside/task/rollout-RUN_ID.zip
helix task checks download --stage rollouts
```

Replace placeholders with real values. Destination is a new filename outside the
task root; existing files are not overwritten. Defaults in the supplied CLI docs
were `~/.micro1-helix/results/`, formerly `~/.helix/results/`. JSON summary stages
include `all`, `oracle`, `rollouts`, and `checks`. Upgrade missing capabilities and
verify backend support rather than mutating task files to fix download errors.

## Recovery

Use status/doctor before pairing or cleanup. A rejected credential can require
`helix pair`; a temporary connection warning alone does not. Cancel unfinished
pairing with `helix pair --cancel`.

Use `helix conflicts list`, inspect protected copies, and resolve the intended
version with `helix conflicts resolve CONFLICT_ID --keep local` or `--keep server`.
Keeping server discards the local change. With no listed conflict, preserve files
and report the error/task link rather than deleting the workspace.

Preview `helix cleanup --dry-run` before `helix cleanup`. The documented cleanup
preserves task files, credentials, sync state, and recovery files; it does not promise
to clear a captured upload queue. Do not edit Helix's database. Export diagnostics
to a new filename with `helix diagnostics export helix-diagnostics.json` and review
before sharing. Use the recorded inner for substantive symlink repairs and the
[edit policy](verification.md#small-edits-and-oracle-reuse) for private clutter; never relax permissions across the project.

CLI 0.0.4's specific "entries not owned by its manifest" error had a documented
upgrade-to-0.0.5+ repair on normal upload. Do not generalize that remedy to every
pending-file or permission failure. Keep bulky `jobs/`, extracted rollouts, and replay
corpora outside synchronization from the outset.

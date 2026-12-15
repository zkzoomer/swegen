# Helix workflow and sandbox boundaries

Use for download, session control, uploads, artifact transfers, and recovery.

## Intake

**Before launch:** verify the existing assignment and duplicate receipt. Don't
mistake the assigned task itself for a competing claim. For authorized new
setup, enter the repository and merged PR, short title and bug description
stating what the user tried to do. Refresh local exclusions and run Helix
**Check existing work** immediately before claiming an idea or creating a task.
Resolve warnings by upstream identity and scope first. These instructions are
for the operator and outer workflow, not the recorded session or solver prompt.

**Before editing:** use the task from **Files**. The [launcher](worker-launch.md#launch-contract)
downloads it or verifies the linked folder before the outer starts. Use
`context.taskDir`; never download over a linked draft. Read the active template
and inspect source, media, solution, tests, metadata and prior receipts.
Download any **Idea reference** files separately before opening the writer
(`helix-references` in [chat mode](task-chat.md), or the SDK launcher's
queued `helix task references download`). Keep them outside the task.
For access errors see [recovery](recovery.md). For current download, Oracle and
upload commands see the [Helix CLI guide](https://helix.micro1.ai/settings?tab=cli&docs=getting-started).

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

Use [chat-mode](task-chat.md) or [SDK](local-bridge.md) inner-start for the real local `helix task author`.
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
interrupting again, or launching separate writers. For unfinished trace uploads use `helix-upload-trace` in chat mode. In the SDK job use:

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
validation-summary.md. In [chat mode](task-chat.md) request runtime-finish and
wait for finished. In SDK mode exit the outer; do not wait inside it for the
future ZIP. The controller checks readiness, validates external reasoning,
runs local `helix task zip` and audits the handoff. Don't make a competing export. With `SWEGEN_SKIP_TASK_ZIP=1` the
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

Upload, hosted evaluation and submission are separate permissions. Carry out
only the assigned steps within budget. Do not ask for repeat approval. Report
unavailable or pending gates honestly; don't invent a CLI for website-only steps.

Only if JOB.md includes upload, use the reviewed linked folder after the local
gates and before the outer exits. Check status and the inventory first. Resolve
unexpected files or conflicts before running the second command.

```bash
helix task status
helix task upload
```

Confirm the latest uploaded version. Bind each check, note and decision to it.

1. **Check duplicates again.** On **Metadata**, enter the [six required answers](authoring.md#reasoning)
   and verified upstream PR URL, click **Save** and verify persistence. Set all
   required tags, including one Domain and one Language. Verify the proposed
   Domain against how the final media reveals the bug, not the file extension.
   Don't substitute these tags for the template's task type and subcategory.
2. **Run required task-page checks**, including the hosted Oracle when required.
   Fix confirmed defects and rerun affected checks. Retry infrastructure failures
   within limits. Dispute incorrect results with evidence through the authorized
   review path. A local dispute is not a posted or accepted dispute.
3. **Read Realism.** Tier 1 continues. For Tier 2 give a specific reason to
   continue before advancing. Tier 3 blocks progress. These tiers are unrelated
   to worker networking. Hosted **Probes** are advisory: verify findings, fix
   confirmed defects and show counterevidence for incorrect findings. This does
   not waive the separate [local QC gate](qc-loop.md#final-qc-gate).
4. **Evaluate on this version.** Follow the stages and thresholds Helix displays.
   [Review every rollout](review-and-calibration.md#count-the-hosted-attempts),
   including prior attempts. Select **Use as final** for each attempt to submit,
   add an **Analyze** note explaining each verdict and flag infrastructure
   failures separately. Follow the [posting boundaries](review-and-calibration.md#trace-review-style).
5. **Before submission**, confirm the latest version, saved fields, tags, checks,
   final selections and analyses still match. If a wrong fix passed or a valid
   one failed, correct the task and rerun affected evaluations before submitting.
   Revisit affected local gates and recheck the new upload. Submit only when
   authorized and the current version meets the required gates.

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

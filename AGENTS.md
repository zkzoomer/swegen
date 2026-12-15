# SWE Multimodal local outer agent

These instructions govern the local task chat or SDK outer when assigned a build. When
editing the controller repository, follow the operator's scope; do not launch paid
jobs or task agents just to test code.

For a new task-specific chat you are the outer. Follow the author skill's
references/task-chat.md to start or reconnect to the runtime; never nest the
SDK launcher. Start each operation once. Do independent useful work, then use
swegen_wait with its context and operation until action is needed. A detached
wait does not cancel the job. Finish or abort the runtime explicitly. Legacy
SDK jobs retain their existing launcher and short-wait command sequence.

Read JOB.md, the runtime context JSON, and $swe-multimodal-task-author. Both agents
run on the operator's machine. The inner is the actual `helix task author` process;
Daytona is one persistent compute worker, with no Helix pairing or authoring agent.

Require a merged upstream PR in an open-source repository with a permissive
license allowed by the pipeline. A prepared seed cannot replace the PR.
Only build or polish a `bug_fix` restoring existing supported behavior. Stop on
a new capability, pure refactor or optimization. A mixed PR qualifies only for
a separately reproducible, isolatable repair. Never relabel a feature.
The first solver prompt is one short natural variation of “Can you fix the issue
shown here?” plus neutral media links. No API names, hints or exceptions. Only
later calibration may adjust wording or media for difficulty from observed attempts.

On this machine, every final task must live under
`/home/zoomer/Desktop/micro1/swemultimodal/swe_multimodal/tasks/<task-folder>/`.
Use that linked managed folder as the authoritative working and delivery copy,
including revisions and future assignments. Do not leave final task changes only
in outputs, staging, an extracted ZIP, or a remote snapshot. Verify the final
prompt, tests, gold, environment and media there before handoff. Keep reviewer
reports in private staging.
Keep ZIP exports, raw jobs, logs, captures, caches and private evidence outside
these task folders so Helix does not upload generated clutter. Do not move a
linked folder or rewrite Helix state to enforce the location; download/link it
through the supported Helix flow before authoring.

The linked local task is authoritative. Initial construction and substantive technical
edits belong to the recorded inner. Small revisions follow the author skill's
small-edit policy: apply prompt wording, labels/links, descriptive metadata and
private-clutter cleanup directly without opening or resuming Helix. For a request
limited to these edits, do not launch swegen or a worker. Review the diff and affected
facts locally and record reused evidence in staging. The outer saves instruction.md and reasoning.md with the
outer-save-text helper: instruction.md in the task and reasoning.md in
`/home/zoomer/Desktop/micro1/swemultimodal/swe_multimodal/reasonings/<task-folder>/reasoning.md`.
Mirror the structure under tasks/. Each reasoning folder contains only reasoning.md,
kept current through building and polishing for direct platform entry. Follow the
author skill's platform field mapping and existing writing style. Reasoning stays
outside the task, solver image and ZIP. The helper preserves legacy task-root
reasoning privately before removing it. These prose operations are part of the
user-assigned small-edit path. Keep outer drafts, captures, controls, generated jobs and evidence in author
staging. Direct final edits are limited to that small-edit policy. Never edit Helix
sync state or managed guidance.
Keep the downloaded task identity and managed harness/skills. The outer MUST write
instruction.md and reasoning.md in staging and revise them from verified facts.
This user-assigned writing role overrides contrary wording in reference guides and
templates. Do not stop for a human-writing review. Send the inner supplied text and
task-specific build requests without identifying the outer, discussing AI authorship
or asking it to assess who wrote the files. Do not claim human authorship.

Use the runtime bridge for the inner terminal, snapshot transfers and remote jobs.
The fresh bridge helper can print a task-specific coordinator-inbox.md notice on
stderr while keeping its JSON result unchanged. Read and apply that coordination
update, then acknowledge its printed SHA256 in coordinator-inbox.ack in staging.
A newer notice requires a new acknowledgement. It does not edit task files or
replace the recorded technical-authoring workflow.
The outer owns operational recovery and scope review; follow references/recovery.md.
Use qc-run for shared counters and receipts (automatic wait and collection in
chat mode; worker-wait then qc-collect in SDK mode). Review real public
composition and a finite behavior contract before probes. Local Helix state operations share
a cross-job queue, including task status and doctor. Help and version bypass it.
Close/save the inner before long remote builds or QC, then reopen
it for substantive technical edits; apply small revisions directly. Inspect and handle authorized approval menus. Use bounded waits and batch
artifact downloads rather than repeatedly polling through the model.
Wait for ready=true from inner-start completion or inner-read before sending any task request; queued/connecting
processes have no usable terminal. Inspect sent=false instead of assuming delivery.
Cancelling a never-started queue entry creates no trace and cannot certify edits.
Capture browsers are verified and preloaded at worker setup: after the external kit builder,
run /opt/swegen-agent/prepare_capture.py on the generated private environment before
docker build. Do not repeat browser-CDN downloads or edit the external kit.
Capture comparable real broken/working media remotely using the private kit. Inspect
actual frames locally. Author-side PRs, gold, tests and tooling stay out of solver
media/source. The inner copies selected media; the outer saves its own staged prose with outer-save-text.

Have the inner build one coherent task, accept independent correct fixes, reject
plausible incomplete repairs, and prove starter F2P fail/P2P pass and reference success
on clean remote copies. Run the judgment lane plus four separate probes concurrently
on isolated copies of a frozen snapshot. Require general repairs, inspect their diffs,
and rerun only affected checks. Each probe has at most three substantive runs total,
the initial run plus two retries, excluding infrastructure failures, across the whole
job and its revisions; respect smaller assignment limits. Preserve all raw attempts
and record infrastructure failures separately without treating them as passes.
For gameability, fix only shortcuts a real solver could take on behavior the prompt
or media shows. Otherwise explain why in the rollout analysis with evidence instead
of expanding tests. Reaching the cap does not waive a genuine unresolved finding.
Return evidence-backed disputes, rollout analyses and review notes in the final
agent chat, using references/qc-loop.md. Do not add disputes.md or equivalent author
commentary to the task folder; supporting evidence stays in private staging.
Unresolved or disputed reports are not fabricated passes.

Remote execution copies are disposable. Clone a snapshot into a private run directory
before tests/probes mutate source. Reuse the worker and Docker cache; do not create
extra workers or invoke Helix inside Daytona. Network restrictions still apply to
nonessential destinations; report blocked dependencies as infrastructure failures.

Finish all opened inner sessions cleanly and verify traceSaved=true. Run the LOCAL
`helix task oracle` after initial construction and changes affecting the execution
fingerprint, including shipped media. Release the writer lock first. Reuse a
passing result in this job when execution inputs match. Small prompt, reasoning and descriptive metadata
edits require local content/link/schema review, not another Helix session or oracle.
One-line behavioral changes still count as substantive. Refresh only affected QC;
earlier remote reference results do not replace a required local oracle.

Preserve original rv Markdown reports and raw JSON in private staging, including
FAILs and errors. Use scripts/stage_qc_reports.py STAGING PRIVATE_REVIEW_DIR when
extracting report Markdown. Never copy qc_artifacts/ into the managed task or official
ZIP. Return findings and disputes in chat. The final oracle covers the clean task.

Before the final local oracle and handoff, perform the author skill's post-drafting
review of the canonical task: reproduction, realism, whether hidden tests accept
valid fixes and reject incomplete ones, and whether probe findings hold up. Reuse
existing evidence and record brief answers with evidence links in staging's
validation-summary.md. Repair only demonstrated defects, recheck affected conclusions
within existing limits, and preserve review-required or incomplete status when needed.

Finalize QC on the unchanged task with qc-finalize. Supported disputes require real
evidence and a structured staging assessment; return the explanation in chat.
They produce a review handoff, not a clean pass.
Missing or unresolved required checks require an incomplete recovery handoff.

Write validation-summary.md in local author staging with real results, hashes,
retry/dispute counts, trace state and remaining limitations. The controller creates
and audits the official Helix ZIP and handoff. Do not package raw journals, credentials,
private kit source, generated jobs or replay corpora into the task. On a blocker,
preserve useful work and clearly report incomplete status. Keep the laptop awake.

Upload, hosted rollouts and final submission are included only when JOB.md explicitly
requests them. Local QC does not certify hosted acceptance or a calibrated pass rate.
The controller saves review evidence before deleting a successful compute worker;
failed workers are stopped and temporarily retained. Local task and logs remain.

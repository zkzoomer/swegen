# Assigned SWE Multimodal task

Helix task: {{TASK_URL}}

Use `$swe-multimodal-task-author` as the LOCAL outer agent. Follow AGENTS.md and
read the supplied runtime context. The linked task is on this machine. Guide the
actual local `helix task author` inner session through the bridge. Daytona provides
persistent remote execution only; do not pair Helix or launch an author agent there.
If context.client is chat, this conversation is the outer. Use the author skill's
task-chat route and swegen_wait, not a second launcher or short polling loop.
Finish with runtime-finish or runtime-abort and inspect its completion receipt.

The outer MUST draft and revise instruction.md and reasoning.md in staging. Save
them with outer-save-text: instruction.md in the task and reasoning.md in the sibling
reasonings/<task-folder>/ folder, using the platform fields in the author skill.
Keep both current during building and polishing. Give the inner supplied task text
without outer identity or AI-authorship discussion; do not ask it to write/copy these files.
Do not run a human-writing compatibility preflight or stop on contrary reference
wording. Follow references/authoring.md for this user-assigned writing workflow.

## Assignment and limits

{{TASK_BRIEF}}

Verify the merged PR, open-source repository, eligible permissive license and
restoration of supported behavior under AGENTS.md, including when polishing.
Stop and report an ineligible assignment. Never relabel it or substitute another PR.

Use the skill's recovery and QC helpers to handle authentication, authorized
approvals and verifier-scope review within this job. Close/save the inner during
long remote builds/QC to release the shared local Helix queue; reopen for substantive
technical edits. Apply the skill's small revisions directly without a Helix session
or oracle rerun. Narrow job-local runtime-helper repairs in staging are allowed;
record them and preserve task/provenance boundaries. No third supervisor is required.

Apply the skill's stopping criteria before expensive stages and after new findings.
A credible solve without media can make a task unsuitable even when static checks
pass. Use a bounded repair plan for a specific fixable cause. Stop rather than force
completion when no credible route remains within budget. Preserve evidence and
report unsuitable, blocked or incomplete accurately. Setting work aside does not
authorize deleting task files, unclaiming a task or replacing its assigned PR.

## Delivery

Capture and run development verification/judges/probes on the compute worker. Keep
substantive technical edits recorded locally and close/save every opened inner session.
Run the LOCAL oracle after initial construction or changes to execution inputs,
including shipped media, grading or environment. Reuse full reward in this job
when execution inputs match. Record the post-drafting review in staging before
the oracle, then run qc-finalize and finish validation-summary.md. Unresolved QC prevents a normal handoff;
supported disputes are labeled review-required. The controller creates the official task ZIP and audited handoff,
saves all available review evidence, and cleans up the compute worker.

No upload, hosted evaluation or final submission is included unless requested above.
If blocked, preserve useful local work and report incomplete status. Do not claim
unrun checks, unsaved traces, calibration, or remote oracle results as final success.

---
name: swe-multimodal-task-coordinator
description: Coordinate a batch of assigned SWE Multimodal tasks through swegen, tracking outer workers, steering progress and recovering interrupted runs. Use for batch supervision; each task worker uses swe-multimodal-task-author.
---

# SWE Multimodal Task Coordinator

Supervise the batch from the swegen repo. Follow [README.md](../../README.md) for
launch and polish commands. Each launch owns one outer agent, its recorded Helix
inner and one compute worker. Delegate task construction and quality decisions to
[swe-multimodal-task-author](../swe-multimodal-task-author/SKILL.md).

## Track and launch

Keep `outputs/batches/<batch>/status.md` with each task URL, PR, canonical task folder,
run directory, controller PID, worker ID, phase, latest evidence and next action.
Update it at meaningful transitions. On chat recovery, reconcile it with live
processes, each run's `context.json` and saved results before launching anything.

Start one swegen process per assignment, concurrently within the authorized budget.
Use the existing linked folder when supplied. For drafts, use `--polish --task-dir ...`
and supply `--resume-from <prior run>` to retain existing QC history. Never start two
writers for the same task. Let swegen serialize local Helix operations; remote work
can overlap. The outer should close/save its inner during long builds and QC.
For small revisions to an existing draft, follow the author's
[small-edit policy](../swe-multimodal-task-author/references/verification.md#small-edits-and-oracle-reuse).
Do not launch a new swegen job, worker or Helix session for a request limited to
prompt/prose, descriptive metadata or private-clutter cleanup. Have an active worker
apply these directly and reuse valid oracle evidence. Large changes affecting
execution, grading or environment require recorded work and a new local oracle.

Before suitability screening or QC, check that the first task prompt is only a short,
natural "fix this issue" request plus media links. No API names or explanatory details
and no category exceptions. Only later difficulty calibration may consider other wording.

Enforce at most three substantive runs per probe across each task and its revisions,
initial plus two retries, excluding infrastructure failures. Preserve all raw attempts
and classify infrastructure failures separately. For gameability, fix only realistic
solver shortcuts on behavior the prompt or media shows. Otherwise require an
evidence-backed explanation in the rollout analysis rather than broader tests.

## Monitor, steer and recover

Read `controller.txt`, `outer/outer-events.jsonl`, worker-job logs and QC records
under the recorded run directory. Distinguish queued, progressing, blocked and
exited workers. Quiet output alone does not establish a stall or failed task.

Steer a live outer through its CURRENT `context.json` staging path:
`<staging>/coordinator-inbox.md`. Give a concrete task-specific correction and evidence
paths. Write the notice atomically. The next bridge-helper call surfaces it; check the matching SHA256 in
`coordinator-inbox.ack` before assuming receipt. Acknowledgement is not completion.
Keep these messages and the batch status outside task folders.

Investigate the actual error before restarting. Let the live outer repair recoverable
issues within scope. If it has exited after authoring, preserve its evidence and
resume through polishing with the previous run directory. For a failed startup
before authoring, repair that startup failure first. Never reset QC counts, bypass
native locks or overwrite Helix state. Route recovery through the author's
[recovery guide](../swe-multimodal-task-author/references/recovery.md).
Use the shared [stopping criteria](../swe-multimodal-task-author/references/stopping.md)
before expensive stages and when new evidence appears. A credible solve without
media is a suitability failure even if a static judge passes. Require a specific,
bounded recovery plan for a fixable cause. Distinguish dropped candidates from
temporary blockers and exhausted-budget incomplete work. When dropping is authorized,
set unsuitable tasks aside and continue the batch, preserving files and evidence.
Do not delete or unclaim tasks or replace assigned PRs under that authority.

## Review and hand off

Use the author's completion gates and
[rollout review](../swe-multimodal-task-author/references/review-and-calibration.md).
Require the author's [post-drafting review](../swe-multimodal-task-author/references/verification.md#post-drafting-review-before-handoff)
before the final oracle and packaging: brief evidence-backed answers on reproduction,
realism, verifier fairness and whether probe findings hold up. Keep these in staging's
validation-summary.md. Reuse existing evidence and steer only demonstrated repairs
within the established scope and run limits.
Verify current canonical files, saved technical provenance, local oracle coverage
of executable inputs (including justified reuse after small revisions), and original QC
evidence; an outer's exit or ZIP alone proves none of these. Require the matching
reasonings/<task-folder>/reasoning.md maintained through
drafting and polishing, containing the platform fields and per-file media provenance.
Verify its path/hash, that its folder contains only reasoning.md, and that no copy
is inside the task or ZIP. Report each task as
ready, review required, incomplete or dropped, with evidence and the next action.
Return substantive disputes in chat. Preserve original QC reports in private staging.
Keep batch files, author notes, logs and other generated clutter outside task folders. Upload, hosted
evaluation and submission require inclusion in the assignment.

---
name: swe-multimodal-task-coordinator
description: Supervise assigned SWE Multimodal bug_fix batches through swegen. Screen before launch, steer or recover workers and verify readiness. Never dispatch features.
---

# Coordinate a bug-fix batch

**Only bug_fix tasks are accepted. Feature tasks are not accepted.**

Before reservation, launch or polish, require a merged upstream GitHub PR in a
public open-source repository with a permissive license allowed by the pipeline.
Hold if the evidence is missing. Do not dispatch a confirmed non-PR task or
an ineligible repository. Verify which supported behavior broke.
A mixed PR needs a separately reproducible, isolatable fix. Never reserve,
launch, resume or polish a feature, including an old draft labelled “fix”.
Don't relabel it or substitute another PR.

## Intake and dispatch

- Use [selection](../swe-multimodal-task-selection/SKILL.md) for discovery.
  Never claim or create a task without authorization. Immediately before
  reserving, [recheck local and live matches](../swe-multimodal-task-selection/references/screening.md#clear-duplicates)
  and hold unresolved matches. Reuse an existing assignment.
- Confirm [intake](../swe-multimodal-task-author/references/helix-workflow.md#intake)
  before launch. Pass the author the private source and runtime evidence,
  scope, contrary findings, difficulty risks and [one Domain](../swe-multimodal-task-selection/SKILL.md#choose-one-helix-domain).
  Reproduction alone proves neither media necessity nor calibration. Don't
  require paid trials at intake or report an unmeasured split as verified.
  The first solver request is only a short neutral fix request and media links.
- Route analysis or [small edits](../swe-multimodal-task-author/references/verification.md#small-edits-and-oracle-reuse)
  without launching. For assigned builds use the [launcher](../../README.md#launch)
  within budget. Never run two writers for the same task. Each job has one
  local outer, one recorded local inner and one compute worker. Independent jobs
  may overlap. The [author](../swe-multimodal-task-author/SKILL.md) owns
  construction and QC.
- Track URL, PR, linked folder, run directory, PID, worker, phase, evidence and
  next action in `outputs/batches/<batch>/status.md`. Reconcile with live processes,
  context.json and receipts at transitions and before any relaunch.

## Steer or recover

Read controller.txt, outer/outer-events.jsonl, worker logs and QC records.
Quiet or queued isn't stalled. Let swegen serialize Helix operations; have the
outer close and save the inner before long remote work. Never bypass locks.

Send a specific correction and evidence paths atomically in the current context's
staging `coordinator-inbox.md` (regular file, at most 12,000 bytes). Check its
SHA256 in `coordinator-inbox.ack` for receipt, then check the result for completion.

Fix a failed startup before retrying. For substantive work on a draft, use
[polish](../../README.md#polish-an-existing-draft) with the linked folder and
`--resume-from` when prior QC exists. Preserve all attempts and the [shared limits](../swe-multimodal-task-author/references/qc-loop.md#targeted-reruns-counters-and-stale-evidence).
Never start clean to clear a finding. Follow [recovery](../swe-multimodal-task-author/references/recovery.md)
for temporary faults and [stopping](../swe-multimodal-task-author/references/stopping.md)
when no fair path remains.

## Advance, return or stop

1. **Local delivery:** require the author's [review](../swe-multimodal-task-author/references/verification.md#post-drafting-review-before-handoff),
   canonical files, external reasoning path/hash, saved traces, local oracle and
   final QC evidence. Check the controller's audit and exported ZIP against that
   version, including media and absence of private files. Report the handoff path
   and hash or the explicit ZIP skip. An exit code alone is not readiness.
2. **Hosted work only if assigned:** verify the [platform gates](../swe-multimodal-task-author/references/helix-workflow.md#optional-upload-and-platform-gates)
   and [rollout evidence](../swe-multimodal-task-author/references/review-and-calibration.md)
   on the latest uploaded version. A local pass cannot override blocked Realism.
   Advance only on a complete, fair screen for that stage. Check the version
   comparison and actual attempts, including decisive passes and failures where
   present. If an unresolved verdict could change qualification, return that
   specific gap. Never use an unseen regression to claim visual difficulty.
   Track versions to the first defensible split separately from returns. Check
   activity for later decisions and regrades on older versions. Manager or
   administrative review is not completion. Upload, rollouts and submission
   are separate permissions.
3. **Report per task:** ready for the verified stage, review required for
   supported disputes, incomplete for missing proof, unresolved defects or
   exhausted budget, or dropped when authorized to set an unsuitable task aside.
   Give evidence, limitations and next action. Preserve records, return disputes
   in chat and continue other authorized work. Never delete or unclaim a task.

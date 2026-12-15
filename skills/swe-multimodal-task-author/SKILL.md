---
name: swe-multimodal-task-author
description: Build or polish one assigned SWE Multimodal bug_fix as the local outer agent. Review saved rollouts or calibrate when assigned. Not for features or batch supervision.
---

# Author a visual bug fix

**Only bug_fix tasks are accepted. Feature tasks are not accepted.**

Require a merged upstream GitHub PR in a public open-source repository with a permissive
license allowed by the pipeline. Verify the [source and license](references/verification.md#contract-and-environment)
before building or polishing. A prepared seed is not a substitute.
Confirm the existing supported behavior and its failure on the assigned base.
A mixed PR qualifies only for a separately reproducible, isolatable repair.
Do not start, resume, calibrate or polish a feature, even a legacy draft labelled
“fix”. Never relabel it or replace the assignment. For a mismatch or doubtful
scope, use [eligibility](references/categories/bug-fix.md) before spending.

## Choose the route

- **Analysis only:** [review existing evidence](references/review-and-calibration.md).
  Don't launch work or post feedback.
- **Revision:** inspect the linked draft, feedback and prior receipts first.
  Use the [edit policy](references/verification.md#small-edits-and-oracle-reuse).
  For small edits alone, work directly without swegen, a worker, Helix or a new
  oracle. For substantive polish resume at the affected step with existing counts.
- **New task chat or live chat runtime:** this conversation is the outer.
  Follow [task-chat](references/task-chat.md) for start, completion waits,
  reconnect and explicit finish. Never nest another SDK agent. Use the same
  [ownership](references/orchestration.md), [recovery](references/recovery.md)
  and [stopping rules](references/stopping.md) as the SDK route.
- **Already launched SDK job:** read JOB.md, AGENTS.md and the current context. Follow
  [launch and resume](references/worker-launch.md), [ownership](references/orchestration.md)
  and the [bridge commands](references/local-bridge.md). Keep the laptop awake.
  Use [recovery](references/recovery.md) for operational faults and
  [stopping](references/stopping.md) before expensive stages or after new findings.

## Build and verify

1. **Reproduce.** Check [intake and references](references/helix-workflow.md#intake),
   offline prerequisites and supplied evidence. Run [static preflight](references/qc-loop.md#automated-path)
   before heavy setup. [Verify the source pair and runtime](references/verification.md#contract-and-environment),
   reusing matching evidence. Capture the same interaction on both builds with
   the [capture kit](references/capture-kit.md). Inspect both privately. Choose
   [solver media](references/media.md) that shows the decisive fact, not the answer.
2. **Write and direct.** First prompt: one short natural request to fix the issue
   shown, plus neutral media links. No API names, hints or exceptions. The outer
   writes and saves both prose files with `outer-save-text`; follow the
   [writing roles and platform fields](references/authoring.md). Wait for a ready
   inner terminal. Supply the fixed scope, text, media and technical request.
   The recorded local Helix inner builds the task and integrates selected media.
3. **Prove the contract.** On clean copies on the same Daytona worker, check the
   real public path against starter, the reference fix, an independent correct repair
   and a plausible partial repair. Follow [verification](references/verification.md).
   Close and save the inner before long builds or QC. Reopen for substantive repairs.
4. **Freeze and check.** For initial QC run [five lanes](references/qc-loop.md)
   concurrently on isolated copies. No edits during the batch. Inspect patches
   and results, preserve raw reports and counts, and refresh only affected checks.
5. **Review and deliver.** Reconcile final prose and files. Complete the
   [post-drafting review](references/verification.md#post-drafting-review-before-handoff)
   in staging's validation-summary.md before the final local oracle. Confirm
   `traceSaved=true` for every started segment, full LOCAL oracle coverage and
   `qc-finalize` on unchanged inputs. Report task URL/version, results, hashes,
   retry counts, disputes and gaps. The controller [packages on finish](references/helix-workflow.md#package-and-return-default-endpoint).

[Upload, hosted evaluation and submission](references/helix-workflow.md#optional-upload-and-platform-gates)
each require explicit assignment.
For authorized calibration, use the [observed mistake](references/review-and-calibration.md#calibrate-by-what-agents-actually-missed)
to choose the next fair edit. Return to the affected gates after a revision.
Local QC does not establish a hosted split. Return review notes and supported
disputes in chat, never in the task. Disputed QC requires review; missing proof
or unresolved defects mean incomplete.

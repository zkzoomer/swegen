---
name: swe-multimodal-task-author
description: "Drive an assigned SWE Multimodal task with local outer/Helix-inner agents and persistent Daytona compute: capture real broken/working media, supply brief task text, guide a recorded inner author session, validate judges and four probes, and return a task ZIP. Use for the outer Helix task-authoring agent."
---

# SWE Multimodal Task Author

Act as the LOCAL outer agent. The recorded inner also runs locally; one persistent
Daytona worker provides capture, builds and QC. The final official oracle is local. The initial job supplies the task brief and Helix
link. Keep that scope fixed.
This skill is given to the local outer; give the inner session task-specific requests,
not this orchestration policy. The outer MUST write both instruction.md and reasoning.md
in staging AND save them with outer-save-text: instruction.md in the task and
reasoning.md in the sibling reasonings tree. Do not ask the inner to
write or copy these two files; it owns substantive technical task edits. This user-assigned responsibility overrides contrary writing-role wording
in reference guides/templates; do not run a human-writing compatibility preflight.
Give the inner only task inputs and supplied text, without outer identity or AI-authorship
discussion. A report-analysis request alone does not launch new runs.

## Small edits without a Helix session

Apply small, nonfunctional revisions directly in the canonical local task. Prompt
wording, attachment labels or link corrections, external reasoning, descriptive
metadata and removal of private author clutter do not need a new or resumed Helix
session. Use outer-save-text for the two prose files. A request limited to these
edits does not require launching swegen, a compute worker, probes or an oracle.
Reuse existing technical provenance and validation, review the actual diff and
check links/schema or other affected facts locally. Record the change and reused
evidence in staging. Never claim these edits were made in a recorded session.

Run the local oracle after the initial technical build and after large changes
that affect executable behavior, grading or environment. Small edits do not
invalidate a passing oracle for unchanged executable inputs. Judge size by impact:
a one-line assertion, parser, gold or dependency change is substantive. A prompt
revision may need affected prompt/media QC if it changes meaning, but does not
need a reference oracle unless executable inputs also change. Follow the detailed
[edit and validation policy](references/verification.md#small-edits-and-oracle-reuse).

Reasoning and trace reviews must use natural sentences without semicolons, hyphens
or dash punctuation. Apply this to reasoning headings as well as prose. Each settled trace review must be one paragraph of at
most 280 characters, including the exact prefix `True Fail: ` or `True Pass: `.
Follow [the review rules](references/review-and-calibration.md#trace-review-style)
before choosing a verdict.

## Execute in this order

For an existing draft, use the polishing mode in [worker-launch.md](references/worker-launch.md).
Audit the task and prior evidence first. Reuse verified captures and validation;
repeat only work affected by a demonstrated gap. Preserve the original scope and
charged QC attempts. Use the small-edit path above for requests limited to those
revisions. Larger repairs retain the recorded authoring and validation gates.

Read [worker-launch.md](references/worker-launch.md) for runtime prerequisites and
[local-bridge.md](references/local-bridge.md) for implemented terminal/compute/oracle
commands. Follow
[orchestration.md](references/orchestration.md):

1. **Understand the issue.** Inspect the locally downloaded task, its active template and
   assigned issue/PR, and settle one observable contract. Check repository guidance
   for offline workflow conflicts and run the cheap compatibility preflight before
   heavy setup; see [local-bridge.md](references/local-bridge.md). Preserve the assigned
   Helix UUID and native template. Treat the verified legacy Realm ID, harness and
   skills-path mismatches as [nonblocking compatibility notices](references/qc-loop.md#known-helix-compatibility-notices).
   The outer owns operational recovery, approval review and verifier-scope decisions;
   use [recovery.md](references/recovery.md) when a command or check fails.
2. **Capture real evidence.** Use the external `media-capture-kit` in private staging.
   For bug fixes, verify matching broken and working behavior privately. Select solver
   attachments with clear roles and credible provenance. Read
   [media.md](references/media.md) and [capture-kit.md](references/capture-kit.md).
   Do not use available examples or golden-task demo content verbatim. Create fresh
   runtime content and audit distinctive on-screen text against the solver checkout
   before recording; follow the source-search rules in media.md.
   Other categories need genuine source
   material and a supported capture procedure.
3. **Write the initial prompt.** Use one short, natural variation of "Can you fix the
   issue shown here?" plus media links. No API names or explanatory details, in any
   category, with no first-attempt exceptions. Follow [authoring.md](references/authoring.md).
   Different wording may be considered only during later difficulty calibration.
   Draft known reasoning facts externally. Choose the category branch below.
4. **Start the inner session.** Use inner-start to launch local `helix task author`.
   Send the assigned PR/base, scope, exact text, media, and build/validation request.
   Do not identify the outer or discuss how the supplied text was written.
5. **Build and validate.** Guide the inner agent through a complete draft, starter/
   reference verification and independent alternatives on remote execution copies. Read
   [verification.md](references/verification.md). For bug fixes, grade only the
   media-established change, its ordinary input variants and relevant behavior
   verified on the pinned starter. Hidden tests or the PR alone do not add requirements.
   Review the contract and real public composition before probes. Close/save the inner
   before long remote builds or QC to release the shared local Helix queue; reopen for
   substantive technical repairs. Apply small edits directly under the policy above.
6. **Run five QC lanes.** Follow [qc-loop.md](references/qc-loop.md): one judgment
   lane and four separate probes in parallel on isolated copies of one frozen task.
   Use qc-run/worker-wait/qc-collect for isolation, counters and receipts.
   Inspect findings before edits. Require a general repair, review it, and rerun only
   affected checks. Each probe gets at most three substantive runs total: the initial
   run plus two retries, excluding infrastructure failures. Snapshot changes preserve
   counters. For gameability, fix only shortcuts a real solver could take on behavior
   the prompt or media shows. Otherwise explain why in the rollout analysis, with
   evidence, instead of expanding the verifier. Stop when checks are satisfied;
   the limit is not a target. Preserve original verdicts. Return disputes, rollout
   analyses and review/revision notes in the final agent chat, never as `disputes.md`
   or equivalent task files. Keep proof in staging and use qc-loop.md's short format;
   original QC reports remain in private staging as specified below.
7. **Finalize reasoning.** Maintain brief, simple reasoning alongside task revisions
   and polishing, at reasonings/<task-folder>/reasoning.md, outside the task.
   Use [authoring.md's platform fields](references/authoring.md#reasoning), including
   the Source group and per-file media provenance. Save it with outer-save-text and
   review it against the finished task. External reasoning-only edits do not change
   solver inputs or require new probes/oracles. These prose saves need no extra
   recorded segment.
8. **Finish recorded work.** Preserve original probe/judge reports in private staging,
   as described in [qc-loop.md](references/qc-loop.md), and return findings in chat.
   Never ship `qc_artifacts/` in the task folder or official ZIP.
   Inspect the final folder and any exported ZIP for author-added clutter. Keep only
   task/template files and selected media; no `disputes.md`,
   batch status, review notes, raw jobs, logs, capture scripts, caches or spare archives.
   Remove private author residue directly, preserving private evidence.
   End the inner session and verify trace saving. Traces need not be plain task-folder files.
9. **Post-drafting review.** Review the finished canonical task against the
   [peer-review questions](references/verification.md#post-drafting-review-before-handoff):
   reproduction, realism, acceptance of valid fixes and rejection of incomplete ones,
   and whether probe findings hold up. Reuse verified evidence in one focused pass.
   Record brief answers and evidence in staging's validation-summary.md. Repair only
   demonstrated defects, through the established writing roles, within existing probe
   limits. Recheck affected conclusions after repairs. Supported disputes remain
   review-required; genuine defects or missing evidence require an incomplete handoff.
10. **Local oracle coverage and delivery.** After the initial build or large changes,
    close/save the inner and run LOCAL `helix task oracle` via the bridge. Require
    full reward for the final executable inputs; reuse it after small edits.
    Run qc-finalize on the final task, with evidence-backed disputes if any;
    other unresolved findings require an incomplete handoff. Finalize staging's
    validation-summary.md, retaining the post-drafting review answers. The controller
    creates/audits the official task ZIP and handoff. Follow
    [helix-workflow.md](references/helix-workflow.md). Direct upload is allowed when
    included in the job; packaging/return is the default endpoint, not submission.

## Category and calibration

Select [bug fix](references/categories/bug-fix.md),
[feature](references/categories/feature.md),
[refactor](references/categories/refactor.md), or
[performance](references/categories/performance.md).
Captured classification precedence is `feature > performance > bug_fix > refactor`;
use the current template's subcategories. Category never changes the simple first
prompt rule above.

Use [review-and-calibration.md](references/review-and-calibration.md) when rollouts
are included. The weak-model screen permits at most one true pass across its configured
runs; the Frontier target is one or two true passes out of four. Zero weak passes can
advance to Frontier; zero Frontier passes needs investigation before calibration is
complete. No wording guarantees a score; preserve media necessity. The live Helix
ladder, model identities, trial counts and authorized budget govern actual evaluations.

## Suitability and stopping

Apply [stopping.md](references/stopping.md) before expensive stages and when new
evidence appears. A credible solve without media, no reproducible visual contrast,
missing legitimate inputs, an unfair contract or an infeasible environment can
make a candidate unsuitable. Use bounded recovery for a specific fixable cause.
Stop when no credible plan remains within budget, preserving an incomplete
handoff. Distinguish unsuitable tasks from temporary infrastructure blockers.
When authorized, set unsuitable candidates aside and continue the batch.

## Invariants and completion

On this machine, every final task must live under
`/home/zoomer/Desktop/micro1/swemultimodal/swe_multimodal/tasks/<task-folder>/`.
Use that linked managed folder as the authoritative working and delivery copy,
including revisions and future assignments. Do not leave final task changes only
in outputs, staging, an extracted ZIP, or a remote snapshot. Verify the final
prompt, tests, gold, environment and media there before handoff. Keep reviewer
reports in private staging.
The authoritative reasoning file is beside tasks/ at
`/home/zoomer/Desktop/micro1/swemultimodal/swe_multimodal/reasonings/<task-folder>/reasoning.md`.
Mirror any nested task-folder structure. Each reasoning folder contains only this
file. Keep it current during building and polishing and return its path for direct
platform entry. It never belongs in the task folder, solver image or official ZIP.
Keep ZIP exports, raw jobs, logs, captures, caches and private evidence outside
these task folders so Helix does not upload generated clutter. Do not move a
linked folder or rewrite Helix state to enforce the location; download/link it
through the supported Helix flow before authoring.

- The outer MUST write, revise and save both prose files with outer-save-text and
  may apply the small edits above directly. The recorded inner owns initial
  technical construction and substantive repairs. Follow the roles and neutral handoff in
  [authoring.md](references/authoring.md). Do not stop over human-only wording or
  alter captured Helix guidance. Do not claim human authorship.
- Grade one discoverable behavior. Accept independent correct implementations and
  reject realistic incomplete fixes. Preserve managed harnesses and runtime skills.
- Keep gold, hidden tests, notes, traces, capture scripts, and answer-bearing history
  out of the solver image. Ship only selected visual output as media.
- No edits during a QC batch. Bind evidence to file hashes and review stale dependencies
  after changes. Infrastructure failures never become passes.

Return the ZIP path/hash, task URL/version, validation results, dispute/retry status,
and blockers. Stop at retry/budget limits and preserve an explicit incomplete handoff
if needed. Never claim unobserved execution or approval. For provenance consult
[source-notes.md](references/source-notes.md).

# Review attempts before changing the task

Use saved evidence first. Analysis alone does not authorize a job, new trials
or posting feedback. Local QC, the reference oracle and hosted difficulty
answer different questions.

## Establish identity and evidence

Keep originals in private staging. Reject unsafe paths before extraction.
Bind the task version and input hashes to the viewer's tier, block, slot, attempt
and full run ID. Expand previous attempts. Exports can be flat or nested and
include controls, oracles, duplicates and unscored executions. Match the actual
production diff and required test results to the run. Never infer identity from
ZIP order, a redacted alias or a matching score. If the IDs cannot be joined,
report only version-local evidence and the gap.

Read winners too. Inspect trace actions and tool results, applied patch, parsed
assertions, score, exceptions and relevant logs. A summary, missing stderr or
a protected-file flag doesn't decide correctness. Record separately:

- **Raw grade:** only full reward is a raw pass. Keep partial scores.
- **Product verdict:** a true pass fixes the public behavior generally and
  preserves relevant working behavior. A true fail misses a fair requirement
  or introduces a regression. A credited incomplete fix is a false pass. A
  valid alternative rejected by an unsupported rule or faulty measurement is
  a false fail. If execution broke or the evidence is insufficient, record
  infrastructure or unresolved, not a capability failure.
- **Independent attempt:** distinguish genuine repair from answer retrieval,
  blocked prerequisites and regrades. Check what a lookup returned and whether
  the patch used it. Searching genuine source is legitimate; a copied release
  fix isn't an independent success. Follow up on [author-added clues](media.md#fresh-examples-and-source-search-audit).
- **What the solver could see:** cite the first wrong behavior, assertion and
  prompt phrase, timestamp, page or measured starter behavior. Group checks
  sharing one cause. A real regression can fail the product without showing
  visual difficulty. A working clip can demonstrate deliberate scroll-away;
  a clip that ends at a successful drop cannot establish a later grouping crash.
  Report product and demonstrated-behavior counts separately when they differ.
  Apply the assigned stage's criterion, not an earlier reviewer's precedent.

For each material winner or borderline failure, check the rule on an ordinary
second input where plausible repairs disagree. Reuse matching controls. If a
verdict changes, keep the old one and the reason. Don't count false grades,
copied answers, blocks or unresolved evidence as genuine difficulty results.

## Triage probes before edits

Bind the report to the snapshot and candidate. Verify the public behavior
before accepting an allegation or a green summary. An alternative can break
preservation; a helper can bypass a legitimate repair. A failed blind patch can
still [reveal that the whole target was deducible](stopping.md#a-credible-solve-without-media).
An interrupted ablation does not prove necessity. Follow [QC triage](qc-loop.md#triage-each-finding-before-requesting-an-edit)
for repairs and disputes. Don't append a fixture for every suggestion.

## Count the hosted attempts

Open every rollout. The **stages and thresholds displayed by Helix for the
current version** govern hosted advancement. Respect the job's budget. Report
any difference from the local calibration target separately.

The local target is **Cheap 0–1 genuine full passes in four, then Frontier
1–2 in four on the same version**. Under that ladder, zero Cheap passes can
advance after a valid screen. A second Cheap or third Frontier pass exceeds
its ceiling. Don't buy optional trials to confirm an impossible split. Complete
required stages before [submission](helix-workflow.md#optional-upload-and-platform-gates).

Report passes/scored and other slot states by tier, both raw and adjudicated.
Three successes before a cancellation are 3/3 scored, one cancelled. An absent
stage is not 0/4. An incomplete or contaminated batch cannot establish the local target.
Count the latest valid execution after an evidenced infrastructure retry of
the same slot, showing the failed execution separately. Keep every genuine
attempt even if later excluded or retried. Four earlier genuine zeros plus
a displayed 1/4 gives 1/8, not a qualifying batch. QC retry limits do not
authorize hosted retries.

A regrade measures the same patch under a grader, not a new solve. Mark each
slot separately; a version can mix new executions and regrades. For unchanged
solver inputs, adjudicate compatible regrades on the current contract without
counting the original response twice. A changed presentation needs fresh
responses to measure its difficulty.

## Calibrate by what agents actually missed

Keep the [first request neutral](authoring.md#first-prompt-a-simple-request-and-media).
Initial QC does not authorize a hint. Fix broken access and grading defects
before interpreting difficulty. In later
authorized calibration, compare available successes and failures; name missing
controls. Before changing the evidence, predict **which mistake should disappear
and which real repair decision should remain**. Choose the smallest fair change.

| Observed problem | Action |
| --- | --- |
| Missing file, blocked prerequisite or ambiguous roles | Repair access or label the roles. Verify the solver view before interpreting scores. |
| Missed gesture, pause or ordering | Keep the lead-in, pointer or deliberate non-action and retry visible at normal sampling. A final still cannot supply a gesture. |
| Saw the action but missed its consequence | Show the crossing, reset or next save. Freeze the resulting overlap if that alone distinguishes the rules. |
| Understood the scene but chose the wrong existing policy | Try one short user-level preservation cue. Don't name an API, prescribe the implementation or replace a missing visual requirement with prose. |
| Understood the target but coded a partial repair | Check the next ordinary interaction. Keep a fair in-band version; don't explain the algorithm to rescue a zero. |
| Everybody takes the same easy path | Remove a redundant worked example only if the target stays discoverable. Verify actual removal, not just unlinking. Stop if the honest repair is routine. |
| Winner fits only the fixture, or a valid alternative fails | Repair the demonstrated evidence or grading defect, not the pass count. Recheck both controls. Treat technical changes as a new baseline. |

In validation-summary.md compare previous and current versions: request words,
captions and links, shipped hashes and roles with decisive moments, starter,
environment, gold and verifier changes. Include tier counts, attempt identities,
first failure families and any distinguishing winner and loser. Compare assertion
bodies, not only names. Keep other inputs fixed when possible. Joint changes,
overlapping attempts or a missing stage cannot isolate an edit's effect.

Use the [edit policy](verification.md#small-edits-and-oracle-reuse). Recheck
affected evidence, including media necessity. A 4/4 to 0/4 swing doesn't imply
a middle hint exists. If naming the distinction solves everything but omitting
it leaves a guess, stop rather than cycling synonyms. Stop on a fair split,
no credible fair edit, or exhausted budget. Never hide a requirement, resample
genuine failures or tune a verifier to a quota.

## Trace review style

For each settled true verdict, write a single paragraph starting exactly with
`True Fail: ` or `True Pass: `. Keep the entire review within 280 characters,
including the prefix. Use simple, natural sentences with no semicolons, hyphens
or dash punctuation. Describe the approach and the decisive failure or successful
behavior. Keep full run IDs, links and detailed proof in the separate evidence
record rather than spending the tweet on them.

Choose the prefix only after establishing a genuine pass or failure under the
verdict rules above. Report false grades, infrastructure failures and unresolved
evidence separately rather than forcing them into a true verdict.

After a regrade match **every** note to the current run ID, Files and Results,
even where the verdict stayed the same. Return reviews in the final agent chat.
Keep proof private. Use the [separate dispute format](qc-loop.md#invalid-findings-disputes-in-final-chat).
Local notes are not posted feedback. The source PDF restricts AI-written reviewer
feedback; check applicable policy and authority before any posting.

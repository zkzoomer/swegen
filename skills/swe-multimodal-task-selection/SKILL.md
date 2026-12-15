---
name: swe-multimodal-task-selection
description: Find and compare SWE Multimodal bug_fix PRs before authoring. Decide go, hold or drop and hand off a reproducible visual defect. Not for claims or paid runs.
---

# Select a visual bug fix

**Only bug_fix tasks are accepted. Feature tasks are not accepted.**

A fix restores existing supported behavior. Reject a new capability, pure refactor
or optimization, even in a legacy draft or a PR labelled “fix”. A mixed PR qualifies
only for a separately reproducible defect whose production fix can be isolated.
Never relabel a feature. Screening does not authorize reservations, launches, paid
trials or replacement of an assignment.

## Eliminate poor bets first

1. **Verify the source first.** Require a merged upstream PR in an open-source
   repository with a permissive license allowed by the pipeline. Verify the
   owner, repo, PR URL, merge and base commit. Check the license at that base,
   including any separate terms for affected packages and shipped files. Public
   visibility alone is not a license. A prepared seed cannot replace a PR.
   Check duplicates, claims, cancellations and prior no-media results. Honor exclusions
   and don't offer a taken PR as new. Check tests, offline prerequisites and
   the cost of the real browser or service.
2. **Show where supported use breaks.** Establish the expectation from docs,
   tests or product behavior, not the new patch. Compare the same ordinary input
   on base and reference. Note the first visible difference and the next action.
   A still can suffice for a static defect. Reuse matching evidence. A failed
   setup is not a reproduction.
3. **Separate finding the bug from fixing it.** With only a neutral fix request,
   what does a frame, gesture or document establish that authentic source,
   demos and siblings don't? Assume the solver knows it. Trace or try the
   cheapest reasonable repair through the next interaction. What still goes wrong?
   Use the [borderline checks](references/difficulty-and-trace-review.md) if unsure.

## Decide and hand off

- **Drop** if ineligible, intrinsically solvable without visuals, routine after
  diagnosis, or impossible to demonstrate and grade fairly. Don't add another
  bug, suppress genuine evidence or rely on tuning a hint to make it harder.
- **Hold** for a specific missing fact. Name the cheapest check, its stopping
  point and the result that would change the decision.
- **Go** when the contrast is reproducible, the visual fact matters and real
  repair work remains. Describe how a public check would distinguish the partial
  repair from upstream while accepting a different correct implementation. A
  finished verifier and paid ablation are not intake requirements.

Record the decision and uncertainty privately. Pass the coordinator and author
the PR URL, base, license evidence, prior support, reproduction and visual fact,
cheap repair and its counterexample, valid alternative, exclusions and remaining
risk. Mark observations versus predictions. Keep this out of solver text.
[Examples](references/past-tasks.md)
illustrate decisions, not pass-rate forecasts.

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

1. **Verify the source first.** Require a merged upstream GitHub PR in a
   public open-source repository with a permissive license allowed by the pipeline.
   Verify owner, repo, PR URL, merge and base commit. Confirm redistribution at
   that base, including separate terms on affected packages and shipped files.
   A seeded idea still needs a qualifying PR. Check duplicates, claims,
   cancellations and prior no-media results before investing. Honor exclusions
   and don't offer a taken PR as new. Require enough code to investigate and
   an existing test suite. Check offline setup costs.
2. **Show where supported use breaks.** Establish the expectation from docs,
   tests or product behavior, not the new patch. Compare the same ordinary input
   at the PR's base commit and with its fix. Look for follow-up changes needed
   to finish the fix. If the merge still fails, test a specific follow-up or
   drop the candidate when no credible fix remains. Note the first visible
   difference and next action.
   A still can suffice for a static defect. Reuse matching evidence. A failed
   setup is not a reproduction.
3. **Separate finding the bug from fixing it.** With only a neutral fix request,
   what does a frame, gesture or document establish that authentic source,
   demos and siblings don't? Could the solver identify the cause or make the
   repair without seeing it? Then assume a correct diagnosis. Trace or try the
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
  repair from the working reference while accepting another correct approach.
  A finished verifier and paid ablation are not intake requirements.

Record each decision and its uncertainty privately. For a Go, pass the PR URL,
base, license evidence, relevant follow-ups, prior support, reproduction,
decisive observation and proposed Domain to the coordinator and author.
Include the cheap repair and counterexample, valid alternative, exclusions and
risk. Separate observations from predictions. Keep this out of solver text.
[Examples](references/past-tasks.md) illustrate decisions, not pass-rate forecasts.

## Choose one Helix Domain

Choose by **how you can tell there is a bug**, not the attachment extension.
For example, a stale selection needs video if the change matters, but is an
interface state bug if a still shows the displayed and applied values disagree.

| Domain | Decisive evidence |
| --- | --- |
| Code is colored incorrectly | Wrong highlighting exposes a grammar, parsing or tokenization defect. |
| Video or GIF behaviour bug | The order or timing across frames or steps reveals the failure. |
| Interface state bug | After an interaction, what the UI shows disagrees with what the software does. |
| Screenshot symptom to debug | A still shows a measurable symptom whose visual clues lead to the cause. |

Domain is a Helix tag. Use the template's task type and subcategory in `task.toml`.

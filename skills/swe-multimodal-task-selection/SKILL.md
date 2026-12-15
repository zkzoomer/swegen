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

1. **Check identity before checkout.** Even a seed needs a merged upstream
   GitHub PR in a public open-source repository. Confirm owner, repo, PR and
   merge. Check the [private ledger, then live Helix](references/screening.md#clear-duplicates)
   before deep research. Resolve similar matches by scope, not title alone.
2. **Verify eligibility.** Require a permissive license allowed by the pipeline.
   Check redistribution at the base, including package and file exceptions.
   Confirm an existing suite, enough code to investigate, feasible offline
   setup and evidence of prior support independent of the patch.
3. **Reproduce the break.** [Verify both revisions and what ran](references/screening.md#prove-the-comparison).
   Compare the same input on base and reference. Note the first visible
   difference and what happens next. Check for follow-up fixes. Hold on
   unexplained failures of supported variants. Setup failure isn't reproduction.
4. **Separate diagnosis from difficulty.** What does the media establish that
   a neutral request and genuine source don't? Now assume the solver knows
   the diagnosis and intended outcome. Where does the cheapest plausible fix
   fail? Can the solver still finish a general repair?
   [Check both risks](references/difficulty-and-trace-review.md).

## Decide and hand off

- **Drop** if excluded, ineligible, solvable without media, routine after
  diagnosis, intractable within budget or impossible to grade fairly. Don't
  add another bug, hide contrary evidence or count on finding a magic hint.
- **Hold** for a specific missing fact. Name the cheapest check, its stopping
  point and the result that would change the decision.
- **Go** when the candidate is eligible and cleared, the bug reproduces and
  the media supplies a material fact. Sketch a general repair that is challenging
  but feasible within the solver budget. Describe a public check that rejects
  the partial repair and accepts the reference and a different correct approach.
  No finished verifier or paid trials are needed at intake.

Record each decision privately. For a Go, give the coordinator and author the
PR URL, duplicate receipt, license evidence, prior support, verified source pair,
runtime proof, follow-ups, reproduction, decisive observation and proposed Domain.
Include the partial repair and counterexample, valid alternative, justified
exclusions and risks of both a routine and an excessively broad repair.
Report reproduction, blind testing and calibration separately. Say “not run”
where applicable and label predictions. Keep this out of solver text.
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

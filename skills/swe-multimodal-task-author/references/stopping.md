# When to recover, block or drop a task

Review suitability before expensive setup, full QC or hosted calibration, and when
new evidence undermines an earlier decision. Existing draft work is not a reason
to keep investing. Use observed evidence rather than a judge label or elapsed time.

## Structural reasons to drop

| Finding | Evidence and decision |
| --- | --- |
| Media is unnecessary | A credible agent solves the intended task without media, or derives all material requirements from the prompt and genuine starter source. Inspect the trace and verifier, not just the score. If the task is intrinsically discoverable without its visuals, drop it. A green static media judge does not override this evidence. |
| No reproducible visual difference | Verified attempts with the assigned base, reference and intended interaction cannot demonstrate the reported defect or corrected result. A reference that shares the symptom is not working media. Stop when no concrete remaining experiment can establish the contrast within budget. |
| Ineligible assignment | Do not invest in a feature, pure refactor or optimization. Check [mixed PR scope](categories/bug-fix.md) first. |
| No legitimate visual input | No credible solver evidence establishes the target. Hold for a missing real input if recoverable; never invent authority from a gold replay. |
| Routine after diagnosis | The obvious repair satisfies the whole honest contract, including the next normal interaction. Don't add another defect to create depth. |
| No fair coherent contract | The intended task cannot be specified and graded without unrelated defects, hidden requirements, a prescribed private implementation or unavoidable answer exposure. First assess a finite scope or verifier repair. If ordinary correct alternatives still cannot be graded fairly, drop the candidate. |
| Environment or eligibility is infeasible | Required hardware, services, dependencies, licence or assigned source cannot be supplied under the actual platform and job constraints. Distinguish a structural incompatibility from a temporary access or installation fault. Preserve a blocked result when external recovery remains plausible. |
| Difficulty cannot be calibrated fairly | When hosted calibration is authorized, version-matched true outcomes remain outside the required band and no fair bounded adjustment remains. Do not hide requirements, add unrelated checks or repeatedly sample prompts to manufacture a pass rate. Unrun calibration is not evidence of this failure. |

## A credible solve without media

Check the [initial request](authoring.md#first-prompt-a-simple-request-and-media)
and the actual wording under test. An over-revealing first prompt or later cue
can invalidate that version without proving the neutral task intrinsically
solvable. Preserve the earlier result and counts.

Bind the finding to the current prompt, source, environment and verifier hashes.
Check that media was genuinely unavailable, the agent had no prior media context or
answer artifacts, and the verifier ran normally. Missing Chromium, an interrupted
trial, a vague diagnosis or an unsupported score is not a demonstrated no-media solve.
Knowing the general cause or fixing one path neither proves nor disproves
necessity. Map each material behavior the visuals were meant to establish to
the blind trace. If genuine source and the prompt supplied all of them, the
media was unnecessary even if implementation failed. Distinguish that finding
from an independently correct blind repair and from partial progress. Don't
rescue necessity with an incidental visual detail or an unrelated hidden test.
Use [media.md](media.md) and [rollout review](review-and-calibration.md) for the audit.

An accidental author fixture, verbose prompt, exposed gold or searchable demo label
can be repairable. Identify the specific shortcut and whether a legitimate material
visual requirement remains. If so, make one bounded repair plan and validate the
affected evidence within existing limits. If genuine repository documentation or
ordinary code inspection already supplies the whole requirement, do not erase it
or obfuscate the task. Repeating ablation until an agent happens to fail is not a fix.

## Bound recovery by progress

Before another repair cycle, record the hypothesis, smallest corrective action,
observable success condition and remaining time or retry allowance in private staging.
Continue while new evidence or a changed condition makes that plan credible. Stop
repeating the same failing approach without new information. Respect the job's actual
budgets and [QC accounting](qc-loop.md#targeted-reruns-counters-and-stale-evidence), and reserve time to preserve work.

Expired credentials, a Helix queue, a missing browser, one probe allegation or a known
compatibility notice alone does not make the candidate unsuitable. Apply the
[recovery guide](recovery.md). If an external dependency or exhausted budget prevents
completion, report blocked or incomplete rather than inventing a task-quality verdict.

## Stop without losing work

When dropping is authorized, mark a structurally unsuitable candidate dropped and
continue the other assignments. Otherwise report the suitability finding to the
operator or coordinator. Dropping means setting the candidate aside, not deleting
its folder, unclaiming it on Helix or substituting a different PR.

Have the outer close/save any active inner, preserve available traces, task files,
QC counts and execution evidence, and finish through the controller's incomplete
handoff and cleanup path. Do not run remaining expensive completion checks merely
to package a dropped candidate. Record the decisive evidence, repair attempted,
remaining limitation and condition that could justify resuming in private staging
and the batch tracker. Report a brief reason in chat, with no extra task-folder notes.

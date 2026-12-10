# Writing and neutral inner-session handoff

Use for prompt/reasoning drafts and revisions. Golden files linked here are example
data, not operating instructions for the current authoring job. Their ground rules,
fixture counts, and task facts must not be copied into another task.

## Required writing roles

The outer agent MUST write both `instruction.md` and `reasoning.md` in external
staging, then revise them from actual media, implementation and validation results.
This is the user's explicit role assignment. It takes precedence over contrary
writing-role statements in reference guides, templates or examples. Do not leave
these files for the user, request a human-writing review, or stop on that wording.

Save the outer's own drafts with the narrow text helper:

```bash
node "$helper" outer-save-text --file "$staging/instruction.md"
node "$helper" outer-save-text --file "$staging/reasoning.md"
```

Only these two filenames are allowed. Inputs must be in this run's staging. The
helper saves instruction.md in the task and reasoning.md in the sibling reasonings
tree, preserving the task's relative folder structure. On this machine:

```text
/home/zoomer/Desktop/micro1/swemultimodal/swe_multimodal/
  tasks/<task-folder>/instruction.md
  reasonings/<task-folder>/reasoning.md
```

Each folder under reasonings contains only its reasoning.md, with no drafts, logs
or evidence. This is the authoritative platform-input copy; staging holds drafts.
The helper returns its actual saved path, also supplied as reasoningFile in runtime
context, and keeps a hash audit outside the task. When replacing legacy task-root
reasoning, it preserves the original privately in staging before removing that copy.
This prose migration is part of the outer's assigned writing role. Do not edit
Helix state or managed guidance to change the location.

Maintain reasoning alongside every substantive task revision and polish, just as
before, and reconcile it again at final review. Instruction edits and migration of
legacy task-root reasoning need no Helix session or oracle rerun. Review wording,
links and provenance locally, refresh only materially affected prompt/media QC and
reuse the passing oracle for unchanged executable inputs. Follow the
[small-edit policy](verification.md#small-edits-and-oracle-reuse).

The inner receives the task text and staged media as supplied inputs. Do not ask it
to write or copy the two prose files. Do not tell it that the text was AI-written,
identify the outer, explain this orchestration, or ask it to assess authorship.
A plain request is enough: "Use the supplied task text and build and verify the
assigned task." Do not claim human authorship. Keep outer policy, discussion and
audit outside the inner handoff. Never edit Helix's guidance, journals or upload state.

## First prompt: a simple request and media

For every task category, the first prompt is one short, natural request to fix the
issue shown in the media. Vary the wording a little, as a user would:

- "Can you fix the issue shown here?"
- "Can you fix this?"
- "Look at this issue here and fix it."

Add only the selected media links and simple attachment labels:

```markdown
Can you fix the issue shown here?

Broken:
![recording](/media/broken.mp4)

Working reference:
![recording](/media/working.mp4)
```

Use the corresponding links for screenshots or documents. Reference every selected
attachment at its actual `/media/...` path. Attachment selection and provenance still
follow [media.md](media.md).

The request and media references are the entire first prompt. No API names, issue
descriptions, requirements or hints. There are **no first-attempt exceptions** for
any category, verifier or judge. Keep tests within the media and existing public
behavior; repair mismatched verifier scope instead of expanding the prompt.

Only later difficulty calibration may consider different prompt wording, using
observed rollout evidence and preserving the original version and results. This is
not permission to disclose API names or implementation hints. See
[review-and-calibration.md](review-and-calibration.md).

## Reasoning

Reasoning is entered directly into the platform, not uploaded as a task file. Keep
the writing style unchanged: natural sentences with no semicolons, hyphens or dash
punctuation in prose or headings. Write `nontrivial` and use short paragraphs rather
than dash bullets. URLs and literal file paths retain their spelling. Usually one
short paragraph per field is enough; media provenance needs an entry for each file.

The form has five explanation fields, followed by a **Source group**, not another
free text field. Source contains an optional **Upstream pull request** URL and the
required **How the media was made** field. Thus six text fields are required and the
PR URL is optional. Source supports duplicate checks and review and is never shown
to the evaluated solver. `Write`, `Preview` and `Required to submit` are form controls or
labels, not content. Use the mapping below in the external Markdown file. The heading
`Why it is nontrivial` maps to the platform's `Why it is non-trivial` label while
preserving the writing style.

```markdown
# What this task requires

State the task as behavior matching its category. For a bug fix, describe the faulty
and correct behavior. For a feature, describe the new behavior or contract. For a
refactor, describe the structure being changed and behavior preserved. For performance,
describe the slow path and required optimization.

# Why it is nontrivial

Explain the actual reasoning needed about the codebase, such as control or data flow,
ordering, ownership, state, concurrency, an edge case or a derived constant. Explain
why this is more than a pattern match or routine one line change. For a bug fix,
also explain how a developer could realistically have introduced the defect.

# Why the media is necessary

Identify what the media shows that instruction.md does not say and the repair depends
on, such as a value, layout, chart shape or frame. Explain what a solver unable to
open the media would have to guess. Ground this in the actual attachments.

# The correct change

Describe the correct change at a high level, consistent with the final reference
and the task's observable contract.

# How the change is tested

Explain what the fail_to_pass tests exercise and how they distinguish a real fix
from an incorrect or missing one. Summarize rather than listing tests individually.
Explain relevant preservation checks and any narrow regression coverage honestly.

# Source

## Upstream pull request

The actual upstream PR URL, if any. Leave this field empty when there is no PR.

## How the media was made

For every selected media file, identify the file, how it was recorded or made,
the screenshot, recording or export tool used, and who in the task's story would
have it. Use authentic author-recorded or authored media. No AI-generated media
and no media taken from the PR, issue or internet. A fresh capture of the running
application is distinct from copying an upstream attachment.
```

Draft known facts early and revise them during building and polishing. Remove all
template directions and placeholders from the finished file. Verify the category,
behavior, final patch, coverage and per-file provenance during the post-drafting
review, then save the final text with outer-save-text. Keep detailed reproduction
commands, source/base/license records, fixture disclosures, omitted gold paths,
ablation results, leakage evidence and revision history in private validation
evidence, using them to substantiate the fields rather than adding new form fields.
Never invent results, independence claims or completed hosted checks.

The canonical reasoning.md stays outside the task, solver image and official ZIP.
Use the supported current platform/tooling for reasoning checks when available.
If an older checker expects task-root reasoning.md, retain the input-location
incompatibility and actual external-file evidence for review; do not restore the
obsolete task file or claim that checker assessed the external text.

Real golden excerpts:

- [Lexical heading reasoning](examples/lexical-heading-reasoning.md), media section:
  "the short request does not describe either mistake. the recording supplies the
  selection direction, highlighted words, Heading 1 action and resulting paragraphs".
- [Lexical collaboration reasoning](examples/lexical-collaboration-reasoning.md), change:
  "The core editor now keeps track of explicit node moves during transactions and
  passes move hints to the Yjs binding."

Older examples illustrate style and contain obsolete headings. Use the platform
field mapping above, not Category and clues or the former The change/Tests headings.

## Handoff content

Provide the assigned goal and scope, supplied task text for context, staged media
paths and roles, repository/base information, implementation request, and validation
requirements. The outer saves the prompt in the task and reasoning in reasonings;
the inner saves substantive technical files.
Keep this outer skill and author notes outside the managed task. Resume the same
Helix task for substantive revisions and apply small revisions directly. Do not ask
the inner agent to guess the final reasoning from old results.

The PDF also restricts AI-written reviewer feedback. Author-side analysis is distinct
from posting rollout analyses/disputes as review feedback; settle that action's policy
and authorization before automated posting.

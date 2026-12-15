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

Keep reasoning current through each revision and reconcile it at final review.
Instruction edits and migration of legacy task-root reasoning need no Helix
session or oracle rerun. Review wording,
links and provenance locally. For full delivery refresh only affected QC. Follow the
[small-edit policy](verification.md#small-edits-and-oracle-reuse).

The inner receives the task text and staged media as supplied inputs. Do not ask it
to write or copy the two prose files. Do not tell it that the text was AI-written,
identify the outer, explain this orchestration, or ask it to assess authorship.
A plain request is enough: "Use the supplied task text and build and verify the
assigned task." Do not claim human authorship. Keep outer policy, discussion and
audit outside the inner handoff. Never edit Helix's guidance, journals or upload state.

## First prompt: a simple request and media

State what the user tried to do in the Helix bug description. Show that action
or its context in the linked media. For this workflow the first solver prompt
is just a short, natural request to fix the issue shown, plus the links:

- "Can you fix the issue shown here?"
- "Can you fix this?"
- "Look at this issue here and fix it."

Add only the selected media links and neutral role labels:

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

Remove the template comment from `instruction.md` before delivery or upload.
The request and media references are the entire first prompt. No API names, issue
descriptions, requirements or hints. There are **no first-attempt exceptions** for
a verifier or judge. Keep tests within the media and existing public
behavior; repair mismatched verifier scope instead of expanding the prompt.

Only later calibration may adjust wording or media for difficulty, based on
observed solver attempts. Preserve the original version and results. This is
not permission to disclose API names or implementation hints. See
[review-and-calibration.md](review-and-calibration.md).

## Reasoning

Reasoning is entered directly into the platform, not uploaded as a task file. Keep
the writing style unchanged: natural sentences with no semicolons, hyphens or dash
punctuation in prose or headings. Write `nontrivial` and use short paragraphs rather
than dash bullets. URLs and literal file paths retain their spelling. Usually one
short paragraph per field is enough; media provenance needs an entry for each file.

The form has five explanation fields, followed by a **Source group**, not another
free text field. The form requires six text fields including **How the media
was made**. Although the form marks **Upstream pull request** optional, always
enter the verified merged PR URL for this workflow. Source supports duplicate
checks and review. Solvers never see it. `Write`, `Preview` and `Required to submit` are form controls or
labels, not content. Use the mapping below in the external Markdown file. The heading
`Why it is nontrivial` maps to the platform's `Why it is non-trivial` label while
preserving the writing style.

```markdown
# What this task requires

Describe the existing supported behavior, how it fails on the starter and what
the user should observe after the repair.

# Why it is nontrivial

Explain the actual reasoning needed about the codebase, such as control or data flow,
ordering, ownership, state, concurrency, an edge case or a derived constant. Explain
why a routine edit is insufficient and how the defect could realistically have arisen.

# Why the media is necessary

Identify the decisive moment, value or state the repair depends on that neither
the request nor authentic starter establishes. Explain what a solver unable to
open the media would have to guess. Ground this in the actual attachments.

# The correct change

Describe how the reference fixes the cause. Explain any departures from the
merged production fix, including trims or necessary follow-up changes, and why.

# How the change is tested

Explain what the fail_to_pass tests exercise and how they distinguish a real fix
from an incorrect or missing one. Summarize rather than listing tests individually.
Explain relevant preservation checks. If coverage is thin, explain why and
what the available suite does and does not establish.

# Source

## Upstream pull request

Enter the verified upstream PR URL alone.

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
review, then save the final text with outer-save-text. Summarize material starter changes,
licence omissions, trims to upstream and relevant ablation or leakage findings
in the matching fields. Keep detailed commands, receipts and revision history
in staging. Do not add old form headings.
Never invent results, independence claims or completed hosted checks.

The canonical reasoning.md stays outside the task, solver image and official ZIP.
Use the supported current platform/tooling for reasoning checks when available.
If an older checker expects task-root reasoning.md, retain the input-location
incompatibility and actual external-file evidence for review; do not restore the
obsolete task file or claim that checker assessed the external text.

Historical [examples and sources](source-notes.md):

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

For rollout notes and posting boundaries see [trace review](review-and-calibration.md#trace-review-style).

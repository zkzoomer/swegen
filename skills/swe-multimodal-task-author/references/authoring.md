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

Save the outer's own drafts into the task with the narrow text helper:

```bash
node "$helper" outer-save-text --file "$staging/instruction.md"
node "$helper" outer-save-text --file "$staging/reasoning.md"
```

Only these two filenames are allowed. Inputs must be in this run's staging. The
helper keeps a hash audit outside the task. This explicit user-assigned prose path
is separate from the recorded inner's technical edits. Save initial text before QC,
revise it from real results and save again before the final unchanged-task oracle.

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

Use natural sentences with no semicolons, hyphens or dash punctuation in the prose
or headings. Reword compound terms, write `nontrivial`, and use paragraphs rather
than dash bullets. The same rules apply to any requested `reasoning.txt` companion.
Check the finished text before saving it.

Usually one short paragraph per heading is enough. Explain the finished task's cause,
repair, media contribution and verified coverage. Keep revision history, calibration
bookkeeping and statements about what a revision does not claim in the external
validation summary. Reviewer-facing reasoning must remain outside the solver image.
Link the upstream issue and PR, base and licence. State whether media is existing
or recreated and how it was captured. Disclose added demo/fixture paths, why they
ship and the reproduction help they give solvers. Include omitted gold paths,
ablation model/prompt/result and leakage evidence (cutoff/publication dates and
actual external fetch outcomes).

```markdown
# Category and clues

State the category/subcategory and the visual observations needed for the repair.

# What this task requires

Describe intended behavior and important exclusions.

# Why it is nontrivial

Explain the difficulty and why an obvious partial fix is insufficient.

# Why the media is necessary

Identify the material fact supplied by media and report actual ablation evidence.

# Source

Link the issue and PR. Describe media provenance and any added demos or fixtures.

# The change

Explain the starting cause or missing behavior and how the final reference handles it.

# Tests

Summarize F2P/P2P coverage, actual results, independent alternatives and incomplete fixes.
```

The required filename is `reasoning.md`, not `reasoning.txt`. Draft known facts early
for the first judge batch and mark unrun checks accurately. The outer agent finalizes
it after technical/QC work. Save the final text with outer-save-text before the final local oracle.
Run the affected reasoning judgment afterward. A requested `.txt` copy is an optional
external handoff companion; it never replaces the required Markdown file.

After implementation,
reconcile the reasoning with the final patch, scope, test IDs/counts, and evidence.
Remove template directions and placeholders before upload. Do not invent an ablation,
reference result, independence claim, or completed hosted check.

Real golden excerpts:

- [Lexical heading reasoning](examples/lexical-heading-reasoning.md), media section:
  "the short request does not describe either mistake. the recording supplies the
  selection direction, highlighted words, Heading 1 action and resulting paragraphs".
- [Lexical collaboration reasoning](examples/lexical-collaboration-reasoning.md), change:
  "The core editor now keeps track of explicit node moves during transactions and
  passes move hints to the Yjs binding."

Older examples use five sections. Use the seven sections above, including Category and clues
and Source, to cover reviewer provenance requirements.

## Handoff content

Provide the assigned goal and scope, supplied task text for context, staged media
paths and roles, repository/base information, implementation request, and validation
requirements. The outer saves the prose; the inner saves technical files.
Keep this outer skill and author notes outside the managed task. Resume the same task
for revisions; do not ask the inner agent to guess the final reasoning from old results.

The PDF also restricts AI-written reviewer feedback. Author-side analysis is distinct
from posting rollout analyses/disputes as review feedback; settle that action's policy
and authorization before automated posting.

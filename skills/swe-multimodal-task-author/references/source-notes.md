# Source and portability notes

This package distills the user-maintained
`SWE_MULTIMODAL_TASK_CREATION_AND_POLISHING_GUIDE.md` reviewed on 2026-11-20.
The original is under `/home/zoomer/Desktop/micro1/swemultimodal/` on the author's
machine; the skill does not require that directory in a worker sandbox.

Sources included the local Multimodal MasterDoc PDF, supplied Helix CLI documentation
(advertised release 0.1.3), active task files, captured Helix guidance, and five golden
task examples. The captured guidance version was
`01a1a267-4550-7c82-b090-a71eac8f5f74`. It is historical evidence, not a guarantee
of current server instructions. Inspect current versions before execution.

Bundled writing examples are verbatim Markdown files from these golden tasks:

| Bundled file | Original golden task |
| --- | --- |
| `examples/echarts-instruction.md` | ECharts — Overlapping chart labels, task `01a1cdb1-67d0-7ef0-9a0d-ddd5e7eb1311` |
| `examples/typst-instruction.md` | Typst — Prime placement on starred symbols, task `01a1cdb1-cdde-7393-b9eb-614515692732` |
| `examples/lexical-heading-instruction.md` and `examples/lexical-heading-reasoning.md` | Lexical — Heading selection boundaries, task `01a1cdb0-8412-77b2-85de-24b0a9ec0fb0` |
| `examples/lexical-collaboration-reasoning.md` | Lexical — Concurrent edits lost after reordering, task `01a1cdb1-0013-7630-86a8-06cb22e95663` |

Examples are author-only data. Their `/media/...` paths illustrate the runtime shape;
those attachments are not bundled. Do not use their prompt rules as instructions for
the current authoring job or copy their facts into a new task.

The originating combobox task grew from 19 F2P cases toward a scoped nine-F2P,
105-P2P verifier after a contract-led rework and saved-patch replay. The reusable
lesson is to settle scope, preserve justified variants, accept legitimate alternatives,
and classify probes before edits. Those counts, fixtures, run IDs, model aliases,
historical database repairs, and upstream fix are not defaults or repair recipes.

The controller now runs only the Helix multimodal workflow: task-URL/assignment
inputs, the installed outer skill, local Helix authentication, private probe login, and Helix ZIP
handoffs. Runtime kit/skill provisioning and the [capture guide](capture-kit.md) were
added on 2026-11-20. A supervised 2026-11-21 run exercised local inner recording,
real paired capture, remote probes and the final local oracle. That run required
integration repairs; unattended operation, other category evidence procedures and
hosted gates remain unproven. Offline tests do not establish live acceptance.

The 2026-11-20 automation revision adds the outer launch prompt and ordered workflow,
paired broken/working media policy, fair lower-bound screen, one judgment plus four
parallel probe lanes. The operator's 2026-12-09 revision sets at most three substantive
runs per probe, initial plus two retries, excluding infrastructure failures, across
all task revisions. It also supplies the platform gameability rule: fix only realistic
solver shortcuts on behavior the prompt or media shows; otherwise explain why in
the rollout analysis. It replaces the prior five-rerun ceiling and automatic advisory
closure after five gameability rounds. This parallelism/retry ceiling is user policy,
not a quote from the PDF. It changes default
completion to returning a Helix ZIP; upload remains available in explicitly included
jobs. The operator's subsequent platform-form revision moves the canonical
explanation to sibling reasonings/<task-folder>/reasoning.md for direct platform
entry. The outer maintains it alongside task revisions and saves both prose files
with outer-save-text to their separate destinations, without another recorded segment.

The operator's 2026-12-10 revision permits small nonfunctional task edits directly
without opening or resuming Helix. This includes prompt/prose, descriptive metadata
and private-clutter cleanup. A local oracle is required after initial construction
and substantive execution/grading/environment changes, not after every small edit.
Reuse existing provenance and oracle evidence for unchanged executable inputs,
with local diff/link/schema review and only affected QC. This is operator workflow
policy rather than a requirement from the master PDF; verification.md defines it.

The local `rv` 0.0.152 check listing exposes `judgment` and four named swemultimodal
probes. A no-network listing in the old 0.0.151 worker confirmed only three probes, with
media ablation absent. The image pin was therefore advanced to 0.0.152; verify the
rebuilt worker listing. Helix 0.1.3
help confirms `author`, `author --upload-only`, and `zip --destination`. The image
installs a pinned public binary using the official HTTPS release locator/checksum
layout inspected at https://helix.micro1.ai/install.sh; it does not include pairing.

The 2026-11-21 execution revision runs BOTH agents locally, with the actual inner
Helix author session controlled through a private PTY bridge. Daytona now supplies
persistent compute only, avoiding Tier 2 restrictions on Helix destinations. The
final official oracle and Helix ZIP are local. Older descriptions of a Daytona-hosted
outer/inner pairing are historical. This relocation does not waive recorded authoring
or replace live evidence with fixture results.

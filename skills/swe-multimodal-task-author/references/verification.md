# Technical construction and verifier fairness

Use for directing the inner build, reviewing its changes, and validating the task.
Consult the active template for exact schema and managed-file checks.

## Small edits and oracle reuse

Classify by effect, not line count. Never edit during QC or an oracle.

- **Direct small edits:** wording, role labels, link corrections, external
  reasoning, descriptive metadata, equivalent config formatting or private
  author clutter. Use [outer-save-text](local-bridge.md) for the two prose files.
  Inspect the diff, check every affected link and fact, and parse changed config.
  Record changed paths, checks and reused evidence in staging's validation-summary.md.
  For these edits alone don't start swegen, a worker, Helix, probes or an oracle.
  If technical proof is missing or a changed meaning needs fresh evidence, report
  the gap; the edit is not a new certification.
- **Recorded work:** initial construction or changes to source, gold, assertions,
  graded membership, execution, dependencies, runtime or shipped media. Even
  one assertion or physically removing an unlinked clip counts. Batch related
  repairs through the inner; rerun affected controls. Keep identity, managed
  harness, parser, helpers and skills intact.

Check dependencies separately. New public evidence can invalidate ablation and
difficulty while leaving reference execution unchanged. For full delivery refresh
affected [QC](qc-loop.md#targeted-reruns-counters-and-stale-evidence) within limits.

The bridge fingerprints execution separately from the full snapshot. It ignores
root instruction.md and reasoning.md, normalizes tests/config.json and task.toml,
and omits task.description, task.keywords and metadata.category, subcategory and
repo_language from that TOML comparison. Other included inputs, including media,
paths and modes, matter. These exclusions aren't permission to change scope.
Don't infer reuse from a label like “metadata”; verify the actual fingerprint.

Within a launched job, require the [local oracle](local-bridge.md#final-local-oracle)
after initial construction and on changed execution inputs. Reuse a passing result
on a match; a new segment alone does not invalidate it. A polish resume restores
QC, not the previous bridge's live oracle or trace state. Standalone small edits
can cite matching previous proof without a new launch. Don't rewrite receipts.

## Contract and environment

Verify the merged GitHub PR, repository and base commit against the assignment.
Require a public open-source repository with a permissive license allowed by
the pipeline and redistribution rights for the material used.
Check the root license and any package or file-specific terms covering the
repair and shipped source at that base. Preserve the root license and required
notices. Record the PR URL, base, license name and supporting paths in staging.
Reuse verified intake evidence. If proof is missing, hold for the missing fact.
If there is no qualifying PR or the license is incompatible, stop.

Require enough real code to investigate the bug and an existing test suite.
Reuse the selector's verified before/after SHAs and production comparison.
If missing or changed, establish the merge base and PR head or the pre-merge
parent and landed result. Verify the affected files against that result and
account for any differences. A clean apply alone is insufficient. Put the
verified before commit in `environment/repo/`, not the merge or current tip.
Confirm the actual capture and test builds load the intended code on both
sides, not an installed copy or stale bundle. Keep resolution evidence in
staging and recheck when the build or import path changes.

Use the active template's task type and subcategory values in `task.toml`.
Check the active pipeline for any additional size or activity criteria. The
local ZIP audit requires ten readable commits when it finds vendored Git history.
Keep source history needed by author-side checks while flattening runtime history so
the solver cannot retrieve the upstream fix.

The inner builds the editable parts of `task.toml`, `environment/{Dockerfile,repo,media,skills}`,
`solution/{solve.sh,gold_patch.diff}` and
`tests/{test.sh,config.json,test_patch.diff,log_parsers.py,helpers}`. The outer writes
and saves `instruction.md` in the task and `reasoning.md` in the sibling reasonings
tree for direct platform entry. Follow the active template without restoring the
obsolete task-root reasoning file. Preserve supplied managed blocks even inside otherwise editable files.

Install all dependencies at image build time, including required fonts,
rendering tools and browsers. Pin the runtime and package manager. Keep the
template's separate verifier environment. Test the image at actual CPU/memory
limits and offline where required. Browser geometry and focus need a real
browser; jsdom alone is insufficient.
Preserve template networking/privilege setup, managed harness/parser/helpers, runtime
skills, and `skills_dir`. Do not add verifier image overrides or separate verifier
Dockerfiles. Captured agent timeout range is 3600–7200 seconds.

In Daytona, preserve the template's `nproc` wrapper and `M1_BUILD_JOBS`; host CPU counts
can exceed sandbox capacity. Use cgroup limits/peak measurements, not host-wide free
memory, to diagnose OOMs. Do not change production behavior to accommodate build limits.

Keep authentic source history ending at the assigned base for author-side repository
checks. Use a named base branch/ref: a detached shallow checkout can leave .git/refs
empty, which file-only snapshot/ZIP transports omit and Git then fails to recognize.
Inspect follow-up fixes privately. Never invent commits or bring later
answer-bearing history into the starter. Exclude upstream .git from the image
build context where supported; preserve the managed history-flattening
block and verify the solver has only its clean initial commit.

## Reference and tests

Use the merged upstream production fix in `solution/gold_patch.diff` wherever
it satisfies the task. A seed, issue or standalone patch cannot replace the PR.
Keep unrelated hunks, documentation and graded tests out. Compare the retained
hunks with upstream. If the merge is insufficient, check follow-up fixes and
correct only the demonstrated gap in the assigned scope. Explain what differs
and why in [The correct change](authoring.md#reasoning). Never present a custom
equivalent as upstream or change gold to tune difficulty.

Verify that `solve.sh` applies the reference, that it fixes the cause beyond
the example and that the working capture matches it. Neither the PR nor a
follow-up expands what the solver must implement.

Don't discard a failing supported variation just because another demo works.
Reuse the intake comparison or isolate the trigger on starter and reference
with a valid consumer. Correct setup errors and document evidence for any
independent defect. If the repair misses the same bug or introduces a regression,
resolve it before proceeding. An unexplained failure isn't a scope exclusion.

Generate hidden tests in `test_patch.diff` using real public interfaces and supported
compositions. Use representative input/state/boundary variants, not an automatic
Cartesian product. Define scope by the requested behavior, not incidental fixture
geometry. Ordinary changes in item size, data or parent/child position can expose
incomplete repairs of the same bug. For visual boundary checks, cover the filmed
input's decisive intermediate state directly, rather than only unfilmed variants.
For example, moving a nested grid lower inside its parent need not change
the drag contract. A private exclusion or a failing starter alone does not
put that ordinary variant out of scope. Require the observable result without prescribing the reference midpoint,
helper, threshold or implementation layer. Grade outputs, content, public state,
geometry, or deterministic work rather than private helpers, caches, scheduler choices, exact scroll arguments,
or one algorithm. Permit equivalent focus policies, render arrangements, and repairs
at different layers when the public contract permits them.

Exercise the real public composition when several production layers can carry a
valid repair. Stub the external request/service boundary rather than replacing an
internal callback or provider that a solver may legitimately fix. A helper that
bypasses the repaired layer can falsely reject a correct application change. Check
that representative alternative against the real application before narrowing scope.
Preserve baseline diagnostics; do not let a test runner's error policy introduce a
new no-console/no-rejection requirement.

Each graded behavior must trace to the media-established contract
(including ordinary input variants) or relevant behavior verified on the pinned
starter. A separate starter bug outside that contract is not an introduced
regression; do not grade it merely because upstream fixes it. Already-working
behavior, including recovery after a transient failure, belongs in P2P. Record
the supporting media observation or measured starter behavior in the private
contract table before adding a requirement. A probe asking for another case
does not establish that the case belongs in scope.

Give each hidden F2P a short What/How/Why docstring: what it asserts, how it
observes the behavior and why that matters. Use the same convention for new
hidden P2P tests. Justify tolerances from measured variation. Require at least
15 P2P cases. Aim for 100 when the relevant suite is stable and fast. Explain
thin coverage in [How the change is tested](authoring.md#reasoning); don't pad
the suite. At least one F2P is required; there is no target count.

Include every graded test file in `tests/test_patch.diff` and the template's
`protected_paths`. No protection pattern may overlap a production gold path.
Move graded inline tests out of editable production source when
needed, preserve module wiring, and update IDs. Use distinctive hidden filenames such
as the realm's `sequoia` marker. Managed reconstruction excludes/restores protected
edits; a modification flag is diagnostic, not automatically proof of cheating or zero.

Set the exact `test_cmd`, `log_parser`, `fail_to_pass`, `pass_to_pass` and
`protected_paths` in `tests/config.json`. Populate IDs from parsed reference
execution and verify them against the Oracle logs. Never guess names. Expose
framework reports to the parser, keep streams ANSI-free and preserve exit codes
through pipes. Missing IDs, unexpected skips, compilation errors and broken
environments must fail the run, not silently pass or count as intended starter
failures. Diagnose the cause separately. Don't modify managed scripts or helpers.

## Before paid probes

Review one small contract table: required observable change, preserved behavior,
allowed implementation choices and exclusions. Exercise the real public composition.
Cover relevant pending/completed/error transitions, retained data and independent
instances together; do not multiply every input combination. Treat omitted optional
defaults equivalently. Do not prescribe preemption or exact scheduling unless the
task requires it. Prove starter/reference, an independent correct alternative and
representative incomplete patches in one replay batch before model QC.

## Required executable evidence

Freeze/hash prompt, media, gold, tests, config, and relevant environment files before
a validation batch. Stage frozen copies and logs outside synchronization. Require:

| Candidate | Required result |
| --- | --- |
| Starter | Every F2P fails for its intended reason; every P2P passes. |
| Reference | All required tests pass and oracle reward is 1.0. |
| Independent correct alternative using a different legitimate approach | All required tests pass. |
| Plausible incomplete or hardcoded production patch | Rejected for an in-scope public behavior. |
| Patch affecting only excluded behavior | Do not call it an in-scope attack. |

Gold-derived variants demonstrate some flexibility, not full independence. Verify
that patches actually applied, the runner started, and every required ID was parsed.
Never test the baseline accidentally after patch preparation failed. Separate runner
or parser failure from assertion failure; retain infrastructure retries.

Use full-suite results as additional evidence. A full upstream snapshot suite can
legitimately differ after a rendering fix; explain those differences. Do not silently
ignore unrelated failures or require obsolete output merely because it existed before.

Scratch replays do not replace the required local oracle or any assigned hosted
checks. See [reuse rules](#small-edits-and-oracle-reuse).

## Judges, probes, and leakage

Follow [qc-loop.md](qc-loop.md) for exact commands, the five parallel lanes, isolated
snapshots, general-repair review, targeted reruns, retry counters, and disputes. The
PDF's four manual probes are gameability, alternative solution, leakage, and media
ablation. The installed judge stage is `judgment`.

Audit image copies, Git history, services, media, caches, test outputs, author notes,
and duplicate fixed source for leakage. Keep compact review evidence in private staging;
do not accumulate raw jobs inside the managed task. Missing evidence, expired keys,
permission-denied staging, and timeouts are not clean passes. Read the candidate patch
and decisive results before accepting the report's conclusion; use
[review-and-calibration.md](review-and-calibration.md).

## Post-drafting review before handoff

After QC, final prose and cleanup, review the canonical folder **before** the
final local oracle and handoff. Record the version/hash and a short answer with
evidence for each question in staging's validation-summary.md. Reuse matching
proof. This is not a new review job or another full batch.

1. **Can the solver reproduce it?** Open every exact prompt link in the built
   image. Match the shipped inventory both ways, check decisive moments at solver
   sampling and verify the same public action on the pinned base and reference.
   Confirm the actual patches applied and the required starter and reference
   results were parsed. Separate capture or setup faults from application bugs.
2. **Is it a real report?** Check why a user would have each attachment and
   what only it establishes. [Search the final source](media.md#fresh-examples-and-source-search-audit)
   for accidental explanations. Compare starter and production gold with upstream:
   disclose changed or omitted files, licence cuts and preview wiring.
3. **Does the verifier discriminate fairly?** Check the independent alternative,
   a realistic incomplete repair and any credited winner through the real control.
   Where rules coincide on the fixture, try the next ordinary arrangement, reset
   or edit that separates them. Trace the decisive assertion to the public change
   or measured working baseline. Check both ends of a range or transition when
   both matter. If timing or geometry decides credit, compare measured variation
   on starter, reference and valid alternatives. Change a metric that cannot
   reliably distinguish them, not the score target.
4. **Do the findings hold up?** Match probes and any hosted grades to the exact
   inputs, candidate, trace and results, including green summaries. Verify
   ablation actually lacked media and reached a meaningful result. Apply
   [gameability scope](qc-loop.md#gameability-scope-and-stopping). Check the
   [decisive verdicts](review-and-calibration.md#establish-identity-and-evidence)
   and remap notes after any regrade.

Reconcile current metadata, test explanations, links and [platform fields](authoring.md#reasoning).
Remove stale claims about earlier batches or attachments. Record external reasoning
path/hash and per-file provenance. Keep hidden tests, gold and answer history out
of the solver image. The official task ZIP needs the solution and verifier but
no external reasoning, jobs, reports, controls, disputes, spare media or archives.
Don't rely on snapshot exclusions to clean the linked folder.

Repair demonstrated defects using the [edit policy](#small-edits-and-oracle-reuse).
Recheck only affected answers and gates within budget. Preserve raw evidence;
supported disputes require review, missing proof or unresolved defects mean
incomplete. Follow [delivery](helix-workflow.md#package-and-return-default-endpoint)
for the subsequent archive check.

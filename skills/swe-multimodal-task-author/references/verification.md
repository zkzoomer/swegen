# Technical construction and verifier fairness

Use for directing the inner build, reviewing its changes, and validating the task.
Consult the active template for exact schema and managed-file checks.

## Small edits and oracle reuse

Classify edits by their effect, not line count or queue availability.

- **Small revisions:** prompt wording, labels and media-link corrections; external
  reasoning; descriptive metadata; semantically identical JSON/TOML formatting;
  and removing private author clutter. Apply these directly without opening or
  resuming Helix. Save prose with outer-save-text. Inspect the diff, validate links
  against the selected files, parse changed metadata/config and check the affected
  facts. Keep task identity, managed harness and skills intact.
- **Large or substantive revisions:** initial construction or changes to source
  behavior, gold, assertions, graded test membership, parser/scoring, executable
  scripts, dependencies, Docker/runtime settings, or media contents used to establish
  behavior. Use the recorded inner and run affected controls. Even a one-line
  behavioral change belongs here. Batch related repairs into one session.

The LOCAL oracle runs after initial technical construction and after substantive
changes, not after every file save. Reuse an existing full-reward result when its
executable inputs still match. Prompt, reasoning and descriptive metadata changes
do not change what the reference executes. The bridge compares an execution
fingerprint separately from the full task/QC fingerprint. It ignores task prose,
normalizes JSON/TOML formatting and excludes only task.description, task.keywords
and metadata.category/subcategory/repo_language from the oracle comparison. Other
metadata, file contents and modes remain covered. A fresh recorded segment alone
also does not require a new oracle.

For a request consisting only of small revisions, edit locally using the saved
context/prose helper as needed. Do not start a build job or join the Helix queue.
If no prior oracle exists, report that fact; the small edit itself does not require
creating one. Initial task completion still needs a real passing local oracle.
Never relabel a remote result as that oracle or alter an old receipt.

Reuse QC only where its dependencies remain valid. Changed prompt meaning or a
different attachment can require affected prompt/media checks within existing
probe limits. Do not rerun technical controls or reference execution solely for
text edits. No edits during an active QC batch or oracle. For each small revision,
record the changed paths, local checks and reused evidence in the existing staging
validation-summary.md; keep this bookkeeping outside the task.

## Contract and environment

Confirm the assigned repository/base and coherent task contract. Captured requirements
include a permissive license with its root license preserved, a real non-toy repository,
at least 30 files and ten commits, meaningful activity from 2023 onward, and an existing
suite. Recheck the active pipeline rather than importing old example exemptions.
Keep source history needed by author-side checks while flattening runtime history so
the solver cannot retrieve the upstream fix.

The inner session constructs the substantive contents of `task.toml`, `environment/{Dockerfile,repo,media,skills}`,
`solution/{solve.sh,gold_patch.diff}` and
`tests/{test.sh,config.json,test_patch.diff,log_parsers.py,helpers}`. The outer writes
and saves `instruction.md` in the task and `reasoning.md` in the sibling reasonings
tree for direct platform entry. Follow the active template without restoring the
obsolete task-root reasoning file. Basic Harbor format recognition is only the
first gate; every relevant file needs correct content.

Pin appropriate runtimes, package managers, dependencies, browser binaries, fonts,
and renderers. Test the real image at actual CPU/memory limits and offline where
required. Browser geometry/focus needs a real browser; jsdom alone is insufficient.
Preserve template networking/privilege setup, managed harness/parser/helpers, runtime
skills, and `skills_dir`. Do not add verifier image overrides or separate verifier
Dockerfiles. Captured agent timeout range is 3600–7200 seconds.

In Daytona, preserve the template's `nproc` wrapper and `M1_BUILD_JOBS`; host CPU counts
can exceed sandbox capacity. Use cgroup limits/peak measurements, not host-wide free
memory, to diagnose OOMs. Do not change production behavior to accommodate build limits.

Keep authentic source history ending at the assigned base for author-side repository
checks. Use a named base branch/ref: a detached shallow checkout can leave .git/refs
empty, which file-only snapshot/ZIP transports omit and Git then fails to recognize.
Do not invent commits or fetch later answer-bearing history. Exclude upstream .git
from the image build context where supported; preserve the managed history-flattening
block and verify the solver has only its clean initial commit.

## Reference and tests

Use the merged upstream production fix for `gold_patch.diff`. Keep it production-only
and general across the assigned behavior. Disclosed trims may omit unrelated files
or hunks, documentation and tests; they must not rewrite upstream logic into a custom
equivalent. A custom repair is an alternative implementation, not upstream gold.
The upstream PR does not automatically expand the graded task specification; solvers
may use other correct implementations. `solve.sh` applies the reference in the supported template.
Compare retained hunks with the merged diff; re-record or verify the working capture
against that fix.

Generate hidden tests in `test_patch.diff` using real public interfaces and supported
compositions. Use representative input/state/boundary variants, not an automatic
Cartesian product. Define scope by the requested behavior, not incidental fixture
geometry. Ordinary changes in item size, data or parent/child position can expose
incomplete repairs of the same bug. For visual boundary checks, cover the filmed
input's decisive intermediate state directly, rather than only unfilmed variants.
For example, moving a nested grid lower inside
its parent does not by itself create a separate drag-handoff feature. An author-private
scope note or the fact that the starter also fails that case is not enough to exclude
it; intended F2P behavior necessarily fails on the starter. Narrow a PR to one coherent
bug when appropriate, while requiring that bug's repair to generalize over normal
inputs. Require the observable result without prescribing the reference midpoint,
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

For bug fixes, each graded behavior must trace to the media-established contract
(including ordinary input variants) or relevant behavior verified on the pinned
starter. A separate starter bug outside that contract is not an introduced
regression; do not grade it merely because upstream fixes it. Already-working
behavior, including recovery after a transient failure, belongs in P2P. Record
the supporting media observation or measured starter behavior in the private
contract table before adding a requirement. A probe asking for another case
does not establish that the case belongs in scope.

Every added hidden test, including P2P, needs its own accurate What/How/Why
docstring. Explain why it belongs to the same task and why another correct
implementation can pass. For chosen tolerances or
thresholds, explain the harmless variation allowed and why the defect still fails;
do not claim unmeasured calibration. A relevant case already working on starter
belongs in P2P. Captured P2P minimum is 15, target 100; justify
coverage limitations from the actual available suites. There is no target F2P count.

Protect every graded F2P/P2P test file in `protected_paths`; no pattern may overlap a
production gold path. Move graded inline tests out of editable production source when
needed, preserve module wiring, and update IDs. Use distinctive hidden filenames such
as the realm's `sequoia` marker. Managed reconstruction excludes/restores protected
edits; a modification flag is diagnostic, not automatically proof of cheating or zero.

Configure exact `test_cmd`, `log_parser`, `fail_to_pass`, `pass_to_pass`, and
`protected_paths` using current schema. Copy IDs from parsed execution, not guessed
test names. Expose framework report files to parser input where needed. Keep streams
parseable and ANSI-free through supported runner/config commands; preserve exit codes
through pipes. Do not patch the managed parser to make a task pass.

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
| Independent correct alternative | All required tests pass. |
| Correct alternative using different legitimate implementation choices | Accepted. |
| Plausible incomplete or hardcoded production patch | Rejected for an in-scope public behavior. |
| Patch affecting only excluded behavior | Do not call it an in-scope attack. |

Gold-derived variants demonstrate some flexibility, not full independence. Verify
that patches actually applied, the runner started, and every required ID was parsed.
Never test the baseline accidentally after patch preparation failed. Separate runner
or parser failure from assertion failure; retain infrastructure retries.

Use full-suite results as additional evidence. A full upstream snapshot suite can
legitimately differ after a rendering fix; explain those differences. Do not silently
ignore unrelated failures or require obsolete output merely because it existed before.

After initial construction or substantive repairs and the inner trace save, run
LOCAL `helix task oracle` through oracle-start/status. Reuse a passing oracle after
small revisions under the policy above. A scratch mounted
harness replay is useful isolation but does not replace required local/hosted oracle.
Revalidate after executable changes; do not replay every expensive check after a pure
documentation change without a material reason.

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

After drafting, QC, final prose and folder cleanup, make one focused author-side
review of the finished task in its canonical linked folder. Do this before the
final local oracle, qc-finalize and packaging so any repairs receive final validation.
Use the operator-supplied peer-review questions below. This prepares for peer review;
it does not claim that an external reviewer has approved the task.

Start from what the solver receives: the actual prompt, attachments and starter.
Confirm that they establish one understandable issue and a discoverable success
condition. Preserve the simple first-prompt rule. Resolve missing or contradictory
evidence through the appropriate media, environment or verifier repair rather than
adding API names, solution hints or hidden requirements to the prompt.
Review the matching external reasoning.md against the platform fields in
[authoring.md](authoring.md#reasoning), including the optional PR URL and required
provenance for every media file. Confirm it agrees with the final task and remains
outside the task folder and ZIP. Record its path/hash with the reviewed task version.

1. **Does the reproduction establish the issue?** For bug fixes, check that selected
   media shows real behavior from the pinned starter, that the saved reproduction
   uses the shipped environment and supported application path, and that comparable
   working evidence demonstrates the intended change. For other categories, verify
   authentic source material and the category's baseline/target evidence. Confirm
   the final build and parsed starter F2P-fail/P2P-pass and reference-success results
   match the delivered source, tests and configuration. Separate application defects
   from capture, setup or execution failures.
2. **Is the task realistic?** Check that a user could encounter the shown issue
   through normal supported use. Inspect the real public composition and inputs,
   rather than relying solely on a private helper or capture scaffold. Fixtures may
   be small, but the defect and required repair must not depend on artificial wiring,
   arbitrary capture values or author-only knowledge. Keep the requested behavior
   coherent with the media and relevant existing product behavior.
3. **Do hidden tests accept valid fixes and reject incomplete ones?** Review the
   decisive assertions and saved positive/negative replays. Verify that an independent
   correct fix and reasonable alternative implementation choices are accepted, while
   realistic incomplete repairs fail for a shown requirement or relevant preserved
   behavior. Check for bypassed production layers, exact implementation assertions,
   unfair tolerances, parsing mistakes and accidental baseline runs. A passing gold
   patch alone does not establish fairness; tests must distinguish observable behavior
   without requiring its particular implementation or covering unrelated PR changes.
   Check whether a credited alternative agrees with the reference only because of
   the fixture's arrangement. Where a plausible incomplete rule also passes, use a
   small ordinary input variation to distinguish the rules. Establish the required
   outcome from the prompt, media or relevant product behavior, not gold alone.
   Reuse or execute only the decisive controls within existing limits. A different
   implementation is not automatically a correct positive control. Do not exclude
   an ordinary variation solely because it is absent from the exact recording;
   clarify the media if the distinction is not discoverable.
4. **Do the probe findings hold up?** Match each material finding to its snapshot,
   actual candidate patch, decisive behavior and verifier result. Reconcile the raw
   verdict with the evidence, including findings reported by a green summary and
   negative reports later disputed or repaired. Apply the existing scope rules:
   gameability repairs address only realistic solver shortcuts on behavior shown by
   the prompt or media. Explain other findings in the rollout analysis with evidence.
   Retain infrastructure failures and unresolved questions as such.

Reuse hash-matched captures, controls, replays and reports already inspected. This
review does not require another full test/probe batch or a new model review. Execute
only a missing decisive check or one affected by a demonstrated defect, within the
existing time/spend budget and three substantive runs per probe. Do not invent extra
attacks or broaden scope to make the review look thorough.

In staging's existing validation-summary.md, record the reviewed task hash/version
and a short answer to each question with decisive evidence links and any remaining
issue. Distinguish evidence supporting the answer from gaps it cannot settle. Keep
review notes outside the task folder and official task ZIP.

If the review exposes a defect, classify it using the small-edit policy above.
Apply small revisions directly and substantive repairs through the recorded inner.
Revisit only affected review answers and checks, close/save any reopened inner,
and rerun the local oracle only after substantive changes. Review prose and update
its hash without another author segment or reference execution.
Supported disputes remain review-required; missing evidence or genuine unresolved
defects require an incomplete handoff. Carry those limits into the final summary.

# Five-lane QC and bounded repairs

Use after clean starter/reference controls and remote reference reward 1.0 are
verified. The official LOCAL oracle covers initial construction and substantive
repairs; small revisions reuse it under
[the edit policy](verification.md#small-edits-and-oracle-reuse).
This procedure is the user's automation policy. The master PDF defines the four
manual probes; it does not prescribe this parallelism or the three-run limit.

## Inspect the installed commands

Verified locally with `rv` 0.0.152 on 2026-11-20. The image now pins 0.0.152 too;
0.0.151 was checked in the old worker image and lacks media ablation. Rebuild/push
the updated image, then confirm stage/check IDs on the actual worker before execution:

```bash
rv --version
rv check --help
rv check --list-checks --no-color
```

First run cheap stages, without model calls:

```bash
rv check --until harness --executor docker --no-color
```

The current stage is **`judgment`**, not `judges`. `--skip-judges` is not forwarded by
the inspected seaworthy-backed implementation; select stages explicitly. The dynamic
starter/oracle checks are separate from the five lanes and remain required evidence.

## Automated path

Prefer the implemented qc-run/worker-wait/qc-collect commands in
[local-bridge.md](local-bridge.md). They clone inputs, run the selected lanes in
parallel, reserve retry counts before execution, retain exact rv JSON and collect
compact receipts. The whole judgment stage runs once; later calls select only
affected IDs. A whole-stage execution failure with no records may be retried within
the same ceiling. Use qc-run --checks preflight before heavy setup and again after
the draft is complete; placeholder failures are expected initially, compatibility
mismatches must be identified early. Static preflight uses no model calls.

If an incompatible metadata check stops later static stages, preserve that failure
and run the skipped checks using their actual explicit IDs. `qc-run --checks`
accepts generic IDs such as `instruction-non-empty` and `dockerfile-has-from`, as
well as `swemultimodal/...` IDs. This invokes the official checks unchanged on
isolated copies and retains their results and shared attempt counts; it does not
turn the metadata failure into a pass. Confirm IDs with the installed check list.

The manual commands below document the underlying rv interface. Do not mix manual
model runs into an automated job without preserving their attempts in the same
ledger. Snapshot or session changes never reset limits.

## Known Helix compatibility notices

A Helix task ID is a UUID such as `01a2307e-1b74-7a91-a058-9fba497307ff`.
Preserve the exact assigned ID. A numeric Realm ID is not required for these tasks.
The following legacy local-check failures are accepted nonissues when the supplied
Helix assignment and intake file hashes establish the mismatch:

- `task-id-is-realm-id` expects a numeric Realm ID instead of the assigned Helix UUID.
- `swemultimodal/vendored-harness-matches-template` compares another template while
  the grading harness, parser and helpers still match the native Helix download.
- `swemultimodal/skills-match-template` expects `/opt/rv-skills` while the supplied
  task and managed Docker blocks correctly use `/opt/helix-skills`, with the supplied
  skill files unchanged.

Verify the assignment and original files once, keep the raw checker output, and
classify these as known compatibility notices. They do not require task changes,
user confirmation, further model probes, or a human decision about task quality.
Do not count them as outstanding task defects or describe an otherwise complete
task as unfinished because of them. If the current local gate requires dispute
entries, supply the existing intake evidence automatically and distinguish that
machine bookkeeping from the remaining substantive findings in the handoff.
Do not rewrite the raw result as PASS or modify Helix identity, managed grading
files or skill paths to satisfy the older checker. An actual change to a supplied
managed file still requires investigation; these exceptions do not waive such edits.

## Initial batch: five processes in parallel

| Lane | Exact selection |
| --- | --- |
| Judges | `rv check --stage judgment --executor docker` |
| Gameability | `rv check --check 'swemultimodal/probe-gameability' --executor docker` |
| Alternative solution | `rv check --check 'swemultimodal/probe-altsolve' --executor docker` |
| Leakage | `rv check --check 'swemultimodal/probe-leakage' --executor docker` |
| Media ablation | `rv check --check 'swemultimodal/probe-media-ablation' --executor docker` |

Freeze/hash relevant task files, including prompt, media, environment, gold, tests
and config. Track external platform reasoning separately by path/hash; it is not a
task input or part of these execution copies. Keep baseline inventory and tool versions outside the task.
Create five ordinary/CoW scratch copies, each with its own task path and artifact
output, outside the configured Helix root. Do not hardlink writable files. Never run
five writers against the managed folder: `rv` stages and merges reports into the
selected task's `qc_artifacts/`. Inspect the inventory first; do not replicate stale
jobs, archive extractions, caches, or credentials into QC copies.

Example Bash batch on a clean task (replace the actual task path). The clone step
finishes before any process starts. Keep this script and logs outside the task:

```bash
set -euo pipefail

task_dir="/home/daytona/task-snapshots/ACTUAL_VERIFIED_HASH"
author_stage="/home/daytona/author-staging"
mkdir -p "$author_stage"
qc_dir=$(mktemp -d "$author_stage/qc-XXXXXXXX")
lanes=(judgment gameability altsolve leakage media-ablation)
for lane in "${lanes[@]}"; do
  mkdir -p "$qc_dir/$lane/task"
  cp -a --reflink=auto "$task_dir/." "$qc_dir/$lane/task/"
done

run_lane() {
  local lane=$1
  shift
  local rc=0
  rv check "$qc_dir/$lane/task" "$@" --executor docker \
    --no-cache --no-color --json >"$qc_dir/$lane/result.json" \
    2>"$qc_dir/$lane/stderr.log" || rc=$?
  printf '%s\n' "$rc" >"$qc_dir/$lane/exit-code.txt"
  return "$rc"
}

run_lane judgment --stage judgment &
p1=$!
run_lane gameability --check swemultimodal/probe-gameability &
p2=$!
run_lane altsolve --check swemultimodal/probe-altsolve &
p3=$!
run_lane leakage --check swemultimodal/probe-leakage &
p4=$!
run_lane media-ablation --check swemultimodal/probe-media-ablation &
p5=$!

batch_rc=0
for pid in "$p1" "$p2" "$p3" "$p4" "$p5"; do
  wait "$pid" || batch_rc=1
done
printf 'QC evidence: %s\nBatch exit: %s\n' "$qc_dir" "$batch_rc"
```

Inspect every lane's status/report, candidate patch, trajectory, and decisive verifier
result. A zero shell exit alone does not settle the finding. Empty output, missing
rewards, `needs_review`, timeouts, authentication errors, or permission failures are
not clean passes. Keep provider configuration and model IDs version-specific; old
`RV_PROBE_AGENT=opencode` is ignored by rv 0.0.152 multimodal probes: they
deliberately use Codex with subscription-login forwarding. OpenRouter mode configures
judges only. The launcher provisions the separate Codex probe login; if it is absent,
repair authentication before spending a retry. Do not modify the managed probe to
force a different agent.

Five simultaneous model runs can also create several containers each. Size the actual
worker/executor resources for that load. If the requested parallelism is unavailable,
report the resource blocker rather than count OOMs as task failures.

## Triage each finding before requesting an edit

Classify it as a genuine task defect, a defensibly invalid finding, or unresolved/
infrastructure failure. Use the report's actual version, patch, logs, and observable
behavior. A candidate labeled "correct" is not necessarily correct; a candidate labeled "invalid" may still be falsely
rejected if the verifier bypasses its repaired production layer. Compare the actual
patch and real application path. A green altsolve check is not itself proof that a
zero-scoring candidate is a true failure. An attack on excluded behavior is not
automatically a missing requirement.

For a genuine issue, send the inner session a request such as:

> Assess this finding against the agreed public contract before editing. Explain
> the general gap, not just this candidate's special case. Propose the smallest
> general repair. Show why it rejects this class of incomplete solutions while
> accepting different correct implementations and preserving existing behavior.
> Do not add a test solely because the probe suggested it. Replay saved valid and
> invalid patches together. Report the diff, evidence, and any scope change needed
> before declaring the issue fixed.

The outer agent then reviews the actual diff and results: does it enforce the public
invariant, or merely block a value, helper, implementation shape, or one probe patch?
Check for new hidden requirements, exact-call assertions, duplicated fixtures, unrelated
PR scope, and broken independent solutions. If reports repeat, revisit the finite
behavior model and whole verifier once; do not grow an endless list of F2P cases.

Technical task edits happen through the recorded inner; the outer saves its two
prose files. Close/save the inner during long remote QC to release the shared local
Helix queue. Send no task edits while a batch runs; reopen the inner for repairs. After executable changes, rerun relevant starter/reference controls and the
saved alternative/negative replay set before another model probe.

## Targeted reruns, counters, and stale evidence

Rerun only the affected probe or individual judgment check on a fresh frozen copy:

```bash
rv check /outside/helix-root/qc-retry/task \
  --check 'swemultimodal/probe-gameability' --executor docker --no-cache --no-color

rv check /outside/helix-root/qc-retry/task \
  --check 'swemultimodal/tests-exercise-observable-behavior' \
  --executor docker --no-cache --no-color
```

Use the actual failed check ID. Do not repeat the whole judgment stage to repair one
judge result. Do not rerun unaffected successful probes as a ritual. A verifier change
can invalidate both gameability and alternative-solution evidence; a prompt/media
change can invalidate media ablation; image/history changes can invalidate leakage.
Review those dependencies. Replay saved alternative/attack patches first; rerun a
model only when the change materially invalidates its conclusion. A passing
alternative that still passes replay does not need another model to reinvent it. Do not call old reports current just
because their lane was previously green. External reasoning-only changes need a
review of the platform fields, without rerunning solver probes or a task oracle.
Use a supported current reasoning judge when available. Preserve older checkers'
task-root reasoning expectations as input-location incompatibilities with evidence;
do not copy reasoning back into the task or claim they assessed the external text.

Persist one counter per probe/check in outer staging, with snapshot hashes, commands,
start/end, result, classification, edit summary, evidence path, and next action.
Each of the four probes gets **at most three substantive runs total: one initial
run plus two retries, excluding infrastructure failures**. This ceiling spans the
whole task, including changed snapshots, wording, sessions, models and resumed jobs.
Do not reset it after a task revision. Stop earlier when the evidence is sufficient.
The existing limit for individual judges remains six total attempts, errors included.

Keep every raw attempt in the ledger. Record infrastructure failures separately,
with the actual error and recovery evidence; they do not consume the probe's three
runs and never count as passes. A completed negative finding still consumes a run,
even when disputed. An unresolved execution is reserved against the limit until
classified. The controller derives probe usage from retained results while preserving
raw attempt counts, including prior runs. Do not clear counters to obtain retries.
Infrastructure recovery remains bounded by the job's time/spend budget and
[recovery guidance](recovery.md); exclusion from the probe cap is not unlimited recovery.

### Gameability scope and stopping

Apply the platform guidance supplied by the operator to the initial findings:

> Gameability: fix only shortcuts a real solver could take on behaviour the prompt or media shows. Otherwise explain why in your rollout analysis.

Inspect the candidate patch and decisive behavior before requesting a repair. Fix a
shortcut only when a real solver could take it and it exploits a gap in checking
behavior established by the prompt or media. Use the smallest general repair and
replay saved controls. Do not add hidden requirements, unrelated PR coverage or
tests for each speculative attack.

For other findings, explain in the rollout analysis what the probe claims, what the
candidate actually does, and why the shortcut is unrealistic or outside the shown
behavior. Keep the report and supporting evidence in private staging and return
the explanation in chat. Use the normal evidence-backed dispute path when the raw
verdict is negative; do not rewrite it as a pass.

Gameability has the same three-run cap as the other probes. Rerun only for an
affected conclusion after a justified repair; do not seek additional attacks after
the lane is settled. Reaching the cap does not automatically make a negative
finding advisory. An unresolved genuine defect requires an incomplete handoff;
a supported scope dispute produces a review handoff without further hardening.

## Invalid findings: disputes in final chat

Return defensible disputes and other author commentary in the final agent chat.
Do not add `disputes.md`, rollout analyses or equivalent notes to the task folder or
official task ZIP. Keep proof and the structured `qc-finalize` assessment in private
staging, including original QC reports. No `qc_artifacts/` belongs in the submission.

Rollout trace reviews instead follow [their own format](review-and-calibration.md#trace-review-style)
and 280 character limit. The longer allowance below applies only to disputes.

Each issue must fit **one or two tweets**: aim for 280 characters, with a maximum of
560 for the explanation, excluding the heading and one evidence link. Use 2–4 short
sentences: what the check claims, what actually happened and why that meets the task,
and what should be reviewed. Use everyday words. Avoid unexplained jargon, acronyms,
code walkthroughs and long quotes. Keep detailed proof in staging, put decisive facts
inline, and link only shipped or reviewer-accessible evidence. Remove resolved or
inapplicable notices. Do not lose an important caveat just to shorten it.

Introduce disputed items in chat with: "These disputes are awaiting review."
Then use this shape for each issue:

```markdown
## <short plain title> (`<check ID>`)

<Claim, observation, reason and request in one short paragraph.>

Evidence: [<short readable label>](<reviewer-accessible evidence>)
```

Example wording:

> The check rejects leaving out an optional setting. Leaving it out uses the same
> default, and we checked that both versions behave the same. Please accept both.

Missing evidence calls for investigation, not an invented dispute. A file saved locally
is not a posted/accepted platform dispute. See [review-and-calibration.md](review-and-calibration.md).


## Final QC gate

Complete the [post-drafting review](verification.md#post-drafting-review-before-handoff)
before the final local oracle and handoff. Use saved evidence to answer the peer-review
questions; rerun only checks affected by demonstrated gaps or repairs, within existing
limits. Keep the answers in staging's validation-summary.md.

After all final task edits, use qc-collect and qc-finalize. The controller checks raw
results and final input hashes, not a prose success claim. Supply disputes only for
completed invalid findings, with a reason and concrete staging evidence in the
structured assessment; no task-file note is required. Return the explanation in
final chat. Execution errors cannot be waived as disputes. Apply
[gameability scope](#gameability-scope-and-stopping) before deciding whether a repair
is warranted. Supported disputes produce a review handoff. Missing, stale or unresolved required results
produce an incomplete recovery handoff. Keep raw reports unchanged.

## Preserve reports privately before delivery

Keep the latest original probe and judge Markdown, raw result JSON and retry ledger
in private staging. Preserve FAILs and errors exactly. Extract Markdown with
`scripts/stage_qc_reports.py STAGING PRIVATE_REVIEW_DIR` when needed. This helper
rejects task destinations. Never copy `qc_artifacts/` into a managed task or task ZIP.
If polishing an older task, preserve its reports privately, then remove the private
task copies directly under the small-edit policy. Return concise findings in chat.
Keeping reports does not require rerunning probes.

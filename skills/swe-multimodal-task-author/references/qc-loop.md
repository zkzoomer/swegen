# Five-lane QC and bounded repairs

Run static preflight early. Start model QC only after clean starter/reference
controls and remote reference reward 1.0. The official LOCAL oracle covers initial construction and substantive
repairs; small revisions reuse it under
[the edit policy](verification.md#small-edits-and-oracle-reuse).
This procedure is the user's automation policy. The master PDF defines the four
manual probes; it does not prescribe this parallelism or the three-run limit.

## Inspect the installed commands

The documented worker uses rv 0.0.152. Verify with `rv --version` and
`rv check --list-checks --no-color` on the actual worker. The stage is
`judgment`, not `judges`. Version 0.0.151 lacked media ablation. Report a
missing required check rather than substituting a pass or changing the image.
Static preflight runs before heavy setup; it does not replace dynamic controls.

## Automated path

Use [chat-mode qc-run and swegen_wait](task-chat.md) or the SDK
[qc-run/worker-wait/qc-collect sequence](local-bridge.md). They clone inputs, run the selected lanes in
parallel, reserve retry counts before execution, retain exact rv JSON and collect
compact receipts. The whole judgment stage runs once; later calls select only
affected IDs. If judgment failed with no records, retry just that stage with
`qc-run --checks judgment` within the judge limit. Use `qc-run --checks preflight`
before heavy setup and again after
the draft is complete; placeholder failures are expected initially, compatibility
mismatches must be identified early. Static preflight uses no model calls.

If an incompatible metadata check stops later static stages, preserve that failure
and run the skipped checks using their actual explicit IDs. `qc-run --checks`
accepts generic IDs such as `instruction-non-empty` and `dockerfile-has-from`, as
well as `swemultimodal/...` IDs. This invokes the official checks unchanged on
isolated copies and retains their results and shared attempt counts; it does not
turn the metadata failure into a pass. Confirm IDs with the installed check list.

Do not bypass counters with manual model calls. Snapshot and session changes
never reset limits. A smaller assignment limit always wins.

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
Report the gate's actual status even for a notice-only review handoff.
Do not rewrite the raw result as PASS or modify Helix identity, managed grading
files or skill paths to satisfy the older checker. An actual change to a supplied
managed file still requires investigation; these exceptions do not waive such edits.

## Initial batch: five processes in parallel

For a new build, after preflight and controls use `qc-run` without selectors
for the initial batch. For prior QC, resume from the ledger instead. The helper freezes the snapshot and clones isolated inputs for
judgment, gameability, altsolve, leakage and media ablation. Never run these
writers on the linked task or share writable files. No edits during the batch.
The chat wait includes collection. Only SDK jobs use `worker-wait`, then `qc-collect`. Keep external reasoning and the
baseline inventory separate. Use the [bridge examples](local-bridge.md#qc-commands)
for the exact sequence.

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

For a substantive defect, send the recorded inner a request such as:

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

Apply [small revisions](verification.md#small-edits-and-oracle-reuse) directly.
Close and save the inner before long remote work. Reopen for substantive repairs.
After executable changes, replay affected starter/reference and saved alternative
and incomplete patches before another model probe.

## Targeted reruns, counters, and stale evidence

Use `qc-run --checks` with the affected IDs on a fresh frozen copy.
Do not repeat the whole judgment stage to repair one
judge result. Do not rerun unaffected successful probes as a ritual. A verifier change
can invalidate both gameability and alternative-solution evidence; a prompt/media
change can invalidate media ablation; image/history changes can invalidate leakage.
Review those dependencies. Replay saved alternative/attack patches first; rerun a
model only when the change materially invalidates its conclusion. A passing
alternative that still passes replay does not need another model to reinvent it. Do not call old reports current just
because their lane was previously green. External reasoning-only changes need a
review of the platform fields, without rerunning solver probes or a task oracle.
For assigned QC use a supported current reasoning judge when available. Preserve older checkers'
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

After all final task edits, confirm collection and use qc-finalize. The controller checks raw
results and binds finalization to the current snapshot. It does not establish
that each earlier lane still covers its dependencies. Check those yourself. Supply disputes only for
completed invalid findings, with a reason and concrete staging evidence in the
structured assessment; no task-file note is required. Return the explanation in
final chat. Execution errors cannot be waived as disputes. Apply
[gameability scope](#gameability-scope-and-stopping) before deciding whether a repair
is warranted. Supported disputes produce a review handoff. Missing, stale or unresolved required results
produce an incomplete recovery handoff. Keep raw reports unchanged.

## Preserve reports privately before delivery

Preserve every raw attempt and original report privately. The helper extracts
the latest Markdown per check, not a history of all runs. Keep FAILs and
errors intact. Extract Markdown with
`scripts/stage_qc_reports.py STAGING PRIVATE_REVIEW_DIR` when needed. This helper
rejects task destinations. An error summary without a report is not a verdict. Never copy `qc_artifacts/` into a managed task or task ZIP.
If polishing an older task, preserve its reports privately, then remove the private
task copies directly under the small-edit policy. Return concise findings in chat.
Keeping reports does not require rerunning probes.

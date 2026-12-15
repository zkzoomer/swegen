# Before investing in a candidate

## Clear duplicates

1. Normalize the verified GitHub identity to lowercase `owner/repo#number`.
   Check [local history](#private-ledger) first, including aliases, prior
   recommendations, claims, cancellations and blind exclusions.
2. For survivors, use Helix **Check existing work** without creating or
   claiming anything. Save the time, candidate, matches and disposition.
   If a check is unavailable, report the gap and keep any offline assessment
   provisional. A local miss is not live clearance.
3. Reject the same PR or an equivalent change, including a renamed repository,
   mirror or backport. Compare the affected interaction, production changes
   and upstream links. Different numbers don't prove different fixes. A shared
   repo or similar description alone isn't a duplicate: keyboard focus in a
   date picker and retaining an offscreen table editor are different repairs.
   Record why a warning is unrelated, or hold if it cannot be resolved.
4. After clearance, invest in the license audit, source checkout and reproduction.
   Immediately before an **authorized** reservation, refresh local history
   and the live check. A recommendation is not permission to reserve. When
   acting on an approved shortlist, its own recommendation isn't a competing
   claim. For an existing assignment, verify its identity instead of treating
   its own record as a duplicate or creating another task.

## Private ledger

Use `~/.local/share/swegen/selection/ledger-v1.tsv` across checkouts. It's an
append-only private history, not a live feed. Look up both sides of a change:

```bash
ledger="$HOME/.local/share/swegen/selection/ledger-v1.tsv"
awk -F '\t' -v key='owner/repo#123' 'NR == 1 || $1 == key || $2 == key' "$ledger"
```

Columns: `key`, `related_key` (blank unless verified equivalent), `as_of`
(ISO date), `kind`, `action`, `reason`, `evidence` (private receipt path or ID).
Read all matching rows:

- `exclude` — don't offer as new. Preserve the reason: recommended, reserved,
  exact match, equivalent, operator exclusion, reported blind pass or imported
  history. An unspecified historical exclusion is not proof of a blind solve.
- `recheck` — revisit the named uncertainty before proceeding.
- `note` — context such as a partial blind result, lifecycle stage or resolved
  similarity warning. Notes and later clean searches don't erase exclusions.

Append dated evidence for each new recommendation, confirmed reservation,
duplicate, blind finding or changed decision. Use one tab-separated row per
reason. Record a false alarm against the screened candidate, not as an
equivalence link. Keep it private, outside Git, solver inputs and task folders.
If the ledger is missing, recover from private selection receipts or report
the gap; don't silently start from zero.

## Prove the comparison

**Source.** Record the exact before and after SHAs and why they isolate the PR.
Use the actual merge base and PR head for the branch diff, or the pre-merge
parent and merged result for the landed fix. Check how a squash, rebase or
conflict resolution affects that choice. Don't assume today's target branch
tip is the base. Compare the patched production paths with the chosen after
tree, including additions, removals and renames. Explain any trims or needed
follow-ups separately. A clean patch application is not proof of equivalence.

**Runtime.** Verify that both runs loaded their intended code. Save the loaded
module path or trace the served bundle back to the affected source files.
Check workspace exports, installed packages and stale builds when they could
mask the change. Use comparable inputs, configuration and timing.
Hold unresolved mismatches rather than interpreting them as product behavior.

**Contrary evidence.** If an ordinary variation fails on the reference, keep
the failure. Verify the consumer is supported, then compare base and reference
with and without the trigger. For a caret problem, try the same controlled
editor while visible and after offscreen retention. Switching to an uncontrolled
editor doesn't explain the failure. Fix invalid setup and repeat, document an
independent defect, or check a follow-up for the same bug. Hold while unclear;
drop if no fair, working reference remains.

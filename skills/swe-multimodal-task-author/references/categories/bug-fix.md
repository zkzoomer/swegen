# Resolve scope before authoring

Verify the expected behavior independently of the proposed patch, using the
existing public interface, documentation, tests or a known working version.
Reproduce the violation on the pinned base. A selected item losing its highlight
when a filter clears can be a bug. Adding a new mode that lets two paragraphs
behave as one is a feature, even if an issue calls it a fix.

Reject pure refactors and optimizations. For a mixed PR, isolate the production
hunks that restore the supported behavior without requiring a new capability.
If those hunks cannot stand alone, or the assignment or established category
conflicts with the repair, stop and report the mismatch. A blank template field
is not an assignment. Use the current bug_fix subcategory for an eligible build.

Keep the [contract](../verification.md#reference-and-tests) to this repair,
ordinary variants and relevant behavior already working on the starter.

# What changes the intake decision?

| Tempting conclusion | Countercheck |
| --- | --- |
| Two visible symptoms mean two repairs. | Excalidraw #12634: paint and hit testing used one stale text object. Resolve it once and try the click again. Drop if that's the whole repair. |
| A small diff cannot be hard. | Glide #1052: a clamp can restore the grid after real zoom yet leave the next wheel movement stuck. Check navigation back from the bottom. |
| Correct order after save proves a fix. | Payload #19649: edit a moved memo, save again and check who owns the value. Don't ship the private setup that explains the reorder. |
| Several operations guarantee depth. | Slate #6323: even with incoming edits, undo and redo, all scored attempts passed. Look for an existing transform that handles the whole family. |
| A selected value proves a clear was accepted. | Base UI #5232: distinguish a requested clear from a committed one. Check what happens when the input keeps its old value. |

Check the [private ledger](screening.md#private-ledger) for exclusions, not this
list of examples. An earlier review stage is not approval, a cancelled reservation
isn't a diagnosis, and a regrade isn't a fresh attempt.

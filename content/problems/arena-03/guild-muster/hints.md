## Hint 1

Both rolls are already in order. If you look only at the front badge of each roll, which one belongs next in the parade? Think of merging two sorted piles of cards into one.

## Hint 2

Keep one index on each roll and always take the smaller front badge. Because badges reach the parade in ascending order, a badge you have already placed can only be the parade's last entry. What single comparison skips every repeat, whether it comes from the same roll or the other one?

## Hint 3

Write `call(badge)`: push it only when the parade is empty or `parade.back() != badge`. Loop while both indices are in range, calling the smaller front (`east[i] <= west[j]` takes East). When one roll runs out, keep calling the rest of the other roll through the same `call`, then return the parade.

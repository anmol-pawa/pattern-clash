## Hint 1

Take `[30, 20, 10]` and sort it with neighbour swaps by hand. Now list every pair of books that are in the wrong order relative to each other. Compare the two counts. What does one neighbour swap do to that list of pairs?

## Hint 2

A neighbour swap of two out-of-order books removes exactly one out-of-order pair and creates none, so the answer is the number of such pairs. Insertion sort counts them as it goes: every time it slides a larger book one slot right to make room, that is one neighbour swap.

## Hint 3

For each `i` from `1`, lift `books[i]`, then walk `j` left from `i − 1` while `j >= 0` and `books[j]` is larger: copy `books[j]` into `j + 1` and add one to a `long long` counter. Drop the lifted book into `j + 1`. Because a book drifted at most `k` slots, the walk stops within about `2k` steps, so the whole pass is `O(n · k)`.

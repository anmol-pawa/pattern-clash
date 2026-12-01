## Intuition

Call a pair of books *crossed* when the earlier one has the larger number. A sorted shelf has no crossed pairs. Swapping two neighbours that are crossed uncrosses exactly that pair and leaves every other pair as it was, because each of the two keeps its order against every other book. So each swap removes at most one crossed pair, and swapping crossed neighbours always removes one: the fewest swaps is exactly the number of crossed pairs.

The three elementary sorts treat that count very differently. Selection sort jumps a book straight to its slot, which is one swap but not a *neighbour* swap. Bubble sort makes only neighbour swaps, so its swap count is right, but without an early exit it makes `n − 1` full passes whatever the shelf looks like. Insertion sort slides each book left past the larger ones before it, one neighbour at a time, so its number of slides is the answer, and its running time is `n` plus that answer.

## Brute force

Check every pair `i < j` and count the ones with `books[i] > books[j]`. It is correct and needs no sorting at all, but it is `O(n²)`: about `2 × 10¹⁰` checks on a full shelf of 200,000 books. It ignores the drift promise.

## Optimal

1. Keep a `long long` counter at `0`.
2. For `i` from `1` to `n − 1`, lift `book = books[i]` and set `j = i − 1`.
3. While `j >= 0` and `books[j] > book`: copy `books[j]` into `j + 1`, step `j` left and add one to the counter.
4. Put `book` into `j + 1`.
5. Return the counter.

## Proof sketch

Before step 2 runs for `i`, `books[0..i−1]` holds the first `i` books in order. The slide passes the lifted book over exactly the books before it that are larger, which are exactly the crossed pairs whose later book is this one, and stops at the first smaller book or at the front. Every crossed pair has exactly one later book, so over all `i` the counter adds each crossed pair once.

For the time: a book that belongs in slot `p` sits at a slot `i` with `|p − i| ≤ k`. If a later book at slot `j` is smaller, its own place is below `p`, so `j − k ≤ place < p ≤ i + k`, which gives `j < i + 2k`. Each book is therefore crossed with fewer than `2k` books after it, the total is under `2nk`, and the slides cost at most that.

## Complexity

**O(n · k)** time: `n` lifts plus fewer than `2nk` slides, at most about 8 million on the largest shelf. **O(1)** extra space, because the shelf is sorted in place. (This sorts the caller's vector; copy it first if the caller needs the original order.)

## Pitfalls

- Counting selection sort's swaps: one long jump is not one neighbour swap, so `[30, 20, 10]` would report 1 instead of 3.
- Adding up how far each book is from its place and halving it: that is only a lower bound, and `[30, 20, 10]` would report 2.
- Testing `books[j]` before `j >= 0`, which reads past the front when the lifted book is the smallest so far.
- Bubble sort with `n − 1` full passes: the count is right, but it never stops early and does about `2 × 10¹⁰` comparisons.

## Follow-ups

- No drift limit: count crossed pairs during a merge sort instead, in `O(n log n)`.
- Return the sorted shelf for a large `k`: a min-heap of `k + 1` books gives `O(n log k)`.
- Which elementary sort for a nearly sorted input, and why: insertion sort, because its work is `n` plus the disorder.

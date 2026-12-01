## Intuition

Boat `j` passes boat `i` exactly when it left later (`i < j`) and is strictly faster (`times[j] < times[i]`), so the answer is the number of out-of-order pairs in `times`. Equal paces are not out of order.

Split the fleet into a left half and a right half. Every out-of-order pair lies inside the left half, inside the right half, or crosses the middle. The first two kinds are the same problem on a smaller fleet. The third kind ignores order inside each half, because every left boat left before every right boat, so the halves can be sorted first. Once both halves are sorted, the merge step of merge sort counts the crossing pairs as a side effect.

## Brute force

Check every pair `i < j` and count those with `times[i] > times[j]`. It is correct, but it is `O(n²)`: about `2 × 10¹⁰` checks for 200,000 boats. Insertion sort that counts its slides is just as slow here, because its work is `n` plus the answer, and with no limit on the disorder the answer can itself be about `2 × 10¹⁰`.

## Optimal

1. Allocate one buffer of size `n`.
2. `sortCount(lo, hi)` handles the half-open range `[lo, hi)`. If it holds at most one boat, return 0.
3. Split at `mid = lo + (hi − lo) / 2` and add up `sortCount(lo, mid)` and `sortCount(mid, hi)` in a `long long`.
4. Merge the two sorted halves into the buffer with `i` in the left half and `j` in the right half. If `times[i] <= times[j]`, take the left boat. Otherwise add `mid − i` and take the right boat.
5. Copy what is left of either half, then copy the buffer back into `times[lo..hi)` and return the count.

## Proof sketch

By induction, `sortCount` returns the number of out-of-order pairs inside its range and leaves that range sorted. The pairs inside each half are counted by the two recursive calls. For a crossing pair (a left boat `a`, a right boat `b` with `a > b`): the merge places `b` before `a`, because every value taken before `b` is at most `b`, and `a` is greater than `b`. At that moment `a` is still waiting in `times[i..mid)`, so it is counted in `mid − i`. Conversely, every boat in `times[i..mid)` is at least `times[i]`, which is strictly greater than `b`, so each boat counted there is a real crossing pair. Ties go left first, so an equal pair is never counted. Each crossing pair is counted exactly once, when its right boat is placed.

## Complexity

**O(n log n)** time: halving gives about `log₂ n` levels (18 at 200,000), and each level merges all `n` boats once. **O(n)** extra space for the shared buffer, plus `O(log n)` stack. The fleet is sorted in place, so copy it first if the caller needs the original order.

## Pitfalls

- An `int` (or any 32-bit) tally: a reversed fleet of 200,000 has 19,999,900,000 passings.
- Taking the right boat on a tie (`<` instead of `<=`), which counts equal paces as passings.
- Adding `mid − i + 1`: slot `mid` belongs to the right half, so every jump is counted one too high.
- Forgetting to copy the buffer back, so the parent merges halves that are not sorted.
- Insertion sort or bubble sort: the count is right but the work grows with the answer.

## Follow-ups

- Count only pairs where the earlier boat is more than twice as slow: count with two pointers over the sorted halves before merging, in `long long`.
- Report a count per boat: merge sort indices and credit each left boat with the right boats placed before it.
- Boats arrive one at a time: a Fenwick tree over compressed paces gives each running total in `O(log n)`.

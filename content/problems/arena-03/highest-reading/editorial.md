## Intuition

The answer depends on every reading but needs only one fact from each: is it bigger than everything before it? So the whole log can be summarised by a single running value, the best reading seen so far.

## Brute force

Sort a copy of the log in ascending order and return its last element. It is short and correct, but sorting does about `n log n` comparisons and copies the array, which is far more work than one maximum needs. A second naive idea, checking each reading against every other reading, is `O(n²)` on a rising log.

## Optimal

Set `best = readings[0]`. Walk the remaining positions `1 .. n−1` and set `best = readings[i]` whenever `readings[i] > best`. Return `best`.

## Proof sketch

Invariant: before step `i`, `best` is the largest of `readings[0..i−1]`. It holds after seeding with `readings[0]`. Step `i` keeps it, because the largest of the first `i + 1` readings is either the old largest or `readings[i]`, and the comparison picks whichever is bigger. After the last step the invariant covers all `n` readings, so `best` is the answer. Seeding from a real reading, not from 0, means `best` is always a value that was actually logged.

## Complexity

Each reading after the first is compared once: **O(n) time**, `n − 1` comparisons in total. Only `best` and the loop index are stored: **O(1) extra space**. No arithmetic is done on the values, so `int` cannot overflow.

## Pitfalls

- Starting `best` at 0 returns 0 for an all-negative log, a value that was never recorded.
- A loop bound of `i < n − 1` skips the last reading, which may be the largest.
- Sorting the input in place to find the maximum changes data the caller still owns.

## Follow-ups

- Second largest distinct reading: keep the largest and the best value strictly below it in the same pass.
- Readings that stream in, with the maximum needed after each: keep the running maximum, O(1) per reading.

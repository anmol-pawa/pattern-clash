## Intuition

Second place depends on two facts about the log: the highest height, and the tallest height strictly below it. Both can be kept as running values while the log is read once, the same way a single maximum is kept, as long as the two values are updated in the right order.

## Brute force

Copy the log, sort it from highest to lowest, and walk down from the front until a height is strictly smaller than the first one; if none is, return `-1`. It is correct, but it does about `n log n` comparisons and copies the array just to learn two numbers. A second naive idea, checking for every height whether exactly one distinct height sits above it, is `O(n²)`, and a log of equal heights makes every check scan the whole array.

## Optimal

Set `best = peaks[0]` and `silver = -1`. For each later height `h`:

- if `h > best`, the old top drops to second place: `silver = best`, then `best = h`;
- else if `h < best` and `h > silver`, then `silver = h`;
- otherwise `h` is a tie with the top or no taller than the current silver, and nothing changes.

Return `silver`.

## Proof sketch

Invariant: after reading `peaks[0..i]`, `best` is their maximum, and `silver` is the largest of them strictly below `best`, or `-1` if every one equals `best`. It holds after the seed. When `h > best`, every earlier height is at most the old `best`, so the old `best` is the largest value strictly below the new top. When `h <= best` the top is unchanged, and `h` can only improve `silver` if it is strictly below the top and above the current `silver`. Heights are never negative, so `-1` can never be confused with a real height, including a real silver height of `0`.

## Complexity

Each height after the first is compared at most three times: **O(n) time**. Only `best`, `silver` and the index are stored: **O(1) extra space**. Nothing is added or multiplied, so `int` is safe.

## Pitfalls

- Letting a height equal to the top become silver (`h > silver` without `h < best`) reports the top twice when it repeats.
- Replacing `best` without first moving the old value into `silver` loses the old top; on a rising log `silver` never changes.
- Seeding `silver` with `peaks[0]` too: when the first height is the highest, `silver` starts at the top and no smaller height can replace it.
- Returning `0` as "none" clashes with a real silver height of `0`.

## Follow-ups

- Third place, or the k-th distinct height for small k: keep k running values in order, shifting each one down when a taller height arrives.
- The silver height after every new entry of a stream: the same two running values answer each query in O(1).
- Heights may now be negative: `-1` stops working as "none"; return a flag with the value, or seed from a value below the range.

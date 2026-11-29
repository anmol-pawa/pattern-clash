## Intuition

For a value `x` at position `i`, the only partner that works is `target - x`. The question for each position is therefore a lookup, not a search: has `target - x` already appeared, and where?

## Brute force

Try every pair of positions `i < j` and return the first pair whose values add up to `target`. It is correct and needs no extra memory, but it performs `n(n−1)/2` additions, about 5 × 10⁹ at the largest size.

## Optimal

Scan once, keeping a hash map from each value seen so far to a position that holds it. At position `i`, compute `need = target - nums[i]`. If `need` is in the map, its position and `i` are the answer, already in increasing order because the stored position is earlier. Otherwise store `nums[i] → i` and move on.

## Proof sketch

Let the answer be positions `p < q`. When the scan reaches `q`, the value `nums[p]` was stored at step `p`, and `need` at step `q` equals `nums[p]`, so the lookup succeeds. No earlier step can succeed, because a success at `q' < q` would be a second valid pair, and the input promises exactly one. Looking up before storing means the map never contains position `i` itself, so an element cannot pair with itself; two equal values at different positions still match because the first one was stored earlier.

## Complexity

One pass of `n` steps, each with one average O(1) lookup and at most one insert: **O(n) time** on average. The map holds at most `n` entries: **O(n) space**. With values up to 10⁹ in size, `target - nums[i]` stays within ±2 × 10⁹, which fits in a 32-bit `int`.

## Pitfalls

- Storing the current value before the lookup lets `target = 2 × nums[i]` match position `i` with itself.
- Sorting first and using two pointers finds the right values but loses the original positions.
- Forgetting the final `return {}` is undefined behaviour, even though valid input never reaches it.

## Follow-ups

- Sorted input with O(1) extra space: two pointers from both ends, O(n) time.
- Return every distinct pair of values: keep scanning after a match and remember which values were already paired.

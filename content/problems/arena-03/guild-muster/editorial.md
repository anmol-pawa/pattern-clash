## Intuition

The parade is the merge step of merge sort with one extra rule: never write the same badge twice. Both rolls ascend, so walking them together with two indices produces every badge in ascending order. In an ascending stream, all copies of a badge arrive back to back, so a badge is a repeat exactly when it equals the last badge already placed. One comparison with `parade.back()` handles repeats on the same roll and badges shared by both rolls alike.

## Brute force

Pour both rolls into a `std::set<int>` and list it. The set keeps each badge once and iterates in ascending order, so the answer is right, but every insert costs `O(log(n + m))` and the set stores every distinct badge again: `O((n + m) log(n + m))` time and `O(n + m)` extra space, and the order the clerks already wrote is wasted. A plainer brute checks each badge with a linear search of the parade so far and sorts at the end; with 200,000 distinct badges that is about 2 × 10¹⁰ comparisons, far too slow.

## Optimal

1. **Open the parade.** Reserve `n + m` slots and set `i = j = 0`.
2. **Repeat check.** `call(badge)` pushes the badge only when the parade is empty or its last entry differs.
3. **Merge the heads.** While both rolls have badges left, call the smaller front; on a tie take East's, and West's copy is skipped on the next step by the repeat check.
4. **Drain the rest.** When one roll runs out, call each remaining badge of the other roll through the same check, then return the parade.

## Proof sketch

Invariant: before each step, the parade holds every distinct badge smaller than `min(east[i], west[j])`, in ascending order, each once, and its last entry (if any) is at most that minimum. The step takes the smaller front badge `x`. Every badge still unread is at least `x`, so nothing smaller is missing; if `x` was already placed it must be the last entry, because entries are ascending and none exceeds `x`; so the check adds `x` exactly when it is new. When one roll is empty the minimum is just the other roll's front, and the same argument covers the drain loops. At the end every badge has been read once, so the parade is complete.

## Complexity

Each step advances `i` or `j` by one and does `O(1)` work, so there are exactly `n + m` steps: **O(n + m) time**. Besides the returned parade, only two indices are kept: **O(1) extra space**.

## Pitfalls

- Skipping only badges shared across the rolls misses a badge called twice on the same roll.
- Forgetting one of the two drain loops loses that roll's tail.
- Copying the tail without the repeat check duplicates a tail that repeats itself or starts with the badge just placed.
- A sentinel such as `last = -1` instead of checking `parade.empty()` breaks when -1 is a real badge; the badges can be negative.

## Follow-ups

- Members on both rolls (intersection): advance the smaller front without placing it, and place a badge only when the fronts are equal, with the same repeat check.
- Checking whether one badge is present is a single linear search on an unordered roll, `O(n)`; on a sorted roll binary search answers it in `O(log n)`.
- With `k` companies, keep the fronts in a min-heap: `O(N log k)` for `N` badges in total.

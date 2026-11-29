## Intuition

With only three colours, the final row is fixed by how many of each there are: the 0s, then the 1s, then the 2s. Sorting works but ignores that structure. The question is whether you can settle every beacon's band as you read it, in one pass, without knowing the counts first.

## Brute force

Count the 0s, 1s and 2s in one pass, then overwrite the row: `count[0]` zeros, `count[1]` ones, `count[2]` twos. It is correct, `O(n)` time and `O(1)` extra space, but it takes two passes and rewrites every beacon. A general sort is simpler to type and costs `O(n log n)`; an insertion sort is `O(n²)` on a reversed row.

## Optimal

Keep three markers: `low = 0`, `mid = 0`, `high = n − 1`. While `mid <= high`, read `beacons[mid]`:

- a 0 swaps with `beacons[low]`, then both `low` and `mid` move forward;
- a 1 stays, and `mid` moves forward;
- a 2 swaps with `beacons[high]`, and only `high` moves back.

## Proof sketch

Invariant: `beacons[0..low−1]` are 0, `beacons[low..mid−1]` are 1, `beacons[high+1..n−1]` are 2, and `beacons[mid..high]` is unread. Each branch keeps it. For a 0, the value at `low` is a 1 (or the same beacon when `low == mid`), so after the swap the 0 joins the front band and the 1 joins the middle band. For a 2, the value that comes in from `high` is unread, so `mid` must not move past it. The loop ends when the unread window is empty, and then the three bands cover the whole row.

## Complexity

Every step either moves `mid` forward or moves `high` back, so the unread window loses one beacon per step: at most `n` steps, **O(n) time** in a single pass. Only three indices are stored: **O(1) extra space**.

## Pitfalls

- Moving `mid` forward after a swap with `high` skips the beacon that came in from the back: `[1, 2, 0]` ends as `[1, 0, 2]`.
- Looping while `mid < high` leaves the last unread beacon unclassified: `[1, 0]` is never fixed.
- Starting `high` at `n` instead of `n − 1` makes the unread window one too wide, so the loop reads past the end of the row.

## Follow-ups

- k colours: count and rewrite in `O(n + k)`; an in-place partition would need about `k` markers and `O(nk)` work, so counting wins.
- Stable grouping of records: the swaps reorder equal colours, so use a counting sort that places each record into an output array from left to right.

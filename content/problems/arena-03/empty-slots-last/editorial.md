## Intuition

The parcels never change relative order; they only slide left to close the gaps. So the final shelf is easy to describe: the parcels in their original order, then as many zeros as there were empty slots. The question is how to build it without a second shelf.

## Brute force

Copy every non-zero tag into a helper array, pad that array with zeros up to the original length, and copy it back. It is correct and already `O(n)` time, but it spends `O(n)` extra memory. A second naive idea, erasing each empty slot and appending a zero, is worse: every erase shifts all later values one place, which is `O(n²)` when many empty slots sit near the front.

## Optimal

Keep a write index `write = 0`. Walk a read index over every slot; when `slots[read] != 0`, copy it to `slots[write]` and advance `write`. After the pass, set every position from `write` to the end to `0`.

## Proof sketch

Invariant: after reading `slots[0..read−1]`, the prefix `slots[0..write−1]` holds exactly the parcels seen so far, in their original order. Copying a parcel to `write` and advancing keeps it. Because `write ≤ read` at all times, a copy only lands on a slot that was already read, so no unread parcel is destroyed. At the end the prefix holds all parcels in order, and the remaining `n − write` positions are exactly the empty slots, which the fill sets to zero.

## Complexity

The read index visits each slot once, and the fill touches each position past `write` once: **O(n) time**, at most `n` writes (one per parcel, one per cleared slot). Only two indices are stored: **O(1) extra space**. Tags are only copied and compared with 0, so nothing can overflow.

## Pitfalls

- Skipping the fill leaves stale tags at the back whenever a parcel follows an empty slot: `[0, 1]` becomes `[1, 1]`.
- Swapping an empty slot at the front with a parcel at the back moves every zero to the end but scrambles the parcels' order.
- `erase` inside the loop is quadratic, and its index bookkeeping is easy to get wrong after each removal.

## Follow-ups

- Fewer writes: swap `slots[read]` with `slots[write]` instead of copying, and skip the swap when the two indices are equal. The fill pass disappears, and a shelf with no empty slots is never written.
- Empty slots first instead: run the same idea from the right end, landing parcels at the back.

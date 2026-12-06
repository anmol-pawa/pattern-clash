## Intuition

A roll that never goes down has a useful shape: all copies of a number sit side by side. So the audit only needs neighbouring pairs, and once it passes, removing repeats only needs to look one kept number back. Both jobs are single left-to-right passes.

## Brute force

Copy the roll, sort the copy, and compare: if they differ, some number went down. Then pour the roll into a `std::set` and copy it back. It is correct, but sorting is `O(n log n)` for a question a single pass answers, and the copy plus the set use `O(n)` memory, which the office forbids. Erasing each reprint from the vector as you meet it keeps memory constant but shifts the rest of the roll every time, `O(n²)` on a long run of one number.

## Optimal

1. **Audit.** For `i` from 1 to `n − 1`: if `tickets[i] < tickets[i − 1]`, clear `tickets` and return. Equal neighbours are reprints and are allowed.
2. **Fold.** Set `write = 1` (the first ticket always stays). For `read` from 1 to `n − 1`: if `tickets[read] != tickets[write − 1]`, copy it to `tickets[write]` and advance `write`.
3. **Trim.** `tickets.resize(write)`.

## Proof sketch

Audit: if every neighbouring pair is in order, then by transitivity every ticket is at least every earlier one, so one drop anywhere shows up as a drop between some pair of neighbours. Fold invariant: after reading `tickets[0..read−1]`, the prefix `tickets[0..write−1]` holds each distinct number of that range once, in order. A number that differs from `tickets[write − 1]` is larger than every kept number (the roll is in order), so it is new; a number equal to it is a reprint. `write ≤ read` always, so each copy overwrites a slot that has already been read, and the trim removes the leftovers.

## Complexity

The audit and the fold each touch every ticket once: **O(n) time**. Only `n`, `read` and `write` are stored, and the roll is reused: **O(1) extra space**. Values are only compared and copied, so `int` is safe.

## Pitfalls

- Using `<=` in the audit voids every roll with a reprint.
- Stopping the audit at `n − 1` misses a drop in the final slot.
- Forgetting `resize`: the caller sees the stale tail, for example `[1, 2, 2]` from `[1, 1, 2]`.
- Erasing each repeat with `vector::erase` is quadratic on a long run of one number.

## Follow-ups

- Keep at most two copies of each number: compare with `tickets[write − 2]` instead.
- A rotated ordered roll (started mid-sequence) counts as valid: count drops around the circle, including the pair (last, first); at most one is allowed.
- The roll is a linked list: the same fold works by unlinking a node whenever its value equals its predecessor's.

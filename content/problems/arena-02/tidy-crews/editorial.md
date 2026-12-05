## Intuition

Both crews follow textbook sorts. The sweep crew is bubble sort: each pass carries the heaviest crate of the untidy front to the front's end, so after round `r` the last `r` slots are settled. The slide crew is insertion sort: after round `r` the first `r + 1` slots are sorted and the rest of the row is untouched.

The supervisor stops both after `p` rounds, so the answer is the state in the middle of each sort. A plain sort cannot produce it: only replaying the exact rounds can. Each round is the same task on a smaller problem, so each crew is one short recursion with one call per round.

## Brute force

Replay both crews with loops. Each of the `p` rounds sweeps the whole row once (the settled tail never swaps, because it is sorted and at least as heavy as the front) and slides crate `round` left by neighbour swaps. That is `O(n · p)`, at most about `9 × 10⁶` steps at `n = 3,000`, which already fits. The interesting part here is not speed but getting the rounds exactly right.

## Optimal

1. Copy `crates` into `sweep` and `slide`.
2. `sweepRounds(end, left)`: if `left == 0`, stop. Otherwise walk `i` from `0` while `i + 1 < end`, swapping when `sweep[i] > sweep[i + 1]`, then call `sweepRounds(end − 1, left − 1)`.
3. `slideRounds(r)`: if `r == 0`, stop. Otherwise call `slideRounds(r − 1)`, lift `crate = slide[r]`, shift every strictly heavier crate one slot right while `j > 0`, and drop the crate at `j`.
4. Call `sweepRounds(n, p)` and `slideRounds(p)` and return `{sweep, slide}`.

## Proof sketch

Sweep crew: during one pass, once the pass reaches the heaviest crate of the front, every later comparison has it on the left and strictly heavier or equal; it moves right on every strict comparison, and equal crates look identical, so the front's last slot ends up holding the front's maximum. That slot never changes again, so shrinking `end` replays exactly the crew's rounds.

Slide crew: by induction, `slideRounds(r − 1)` leaves `slide[0..r−1]` sorted and slots `r..n−1` untouched. Sliding `slide[r]` past exactly the strictly heavier crates keeps the prefix sorted and stops just behind the first crate that is not heavier, which is exactly the crew's rule.

## Complexity

**O(n · p)** time: `p` calls per crew, each doing at most `n` steps. **O(n)** extra space for the two copies, plus `p + 1` stack frames per crew, at most 3,000.

## Pitfalls

- Calling `std::sort`: correct only when `p = n − 1`.
- Sliding crate `r − 1` in round `r`: the slide crew ends one round behind.
- Sweeping right to left: that sinks the lightest crate to the front, which is a different procedure.
- Assuming a sweep round only moves the heaviest crate: lighter crates swap among themselves too.
- Forgetting `j > 0`: the lightest crate so far reads before the start of the row.

## Follow-ups

- Count the sweep crew's swaps: add a counter inside the pass.
- Stop a sweep early after a clean round: return a swapped flag and skip the recursion.
- `n = 200,000` with every round: the finished slide row is just the sorted row, and recursion that deep must become a loop.

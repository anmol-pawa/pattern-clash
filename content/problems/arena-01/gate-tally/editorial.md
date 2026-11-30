## Intuition

Where a gate appears in the log does not matter, only how often. So the log can be compressed into one number per distinct gate, its count, and both answers are then a minimum and a maximum over those counts.

## Brute force

For every pass, scan the whole log again and count how many passes match its gate, then keep the best and worst counts seen (smaller id on ties). It is correct and needs no extra memory, but each of the `n` passes costs a full scan of `n`, which is `n²` comparisons: `10¹⁰` at `n = 100,000`. The same gate is recounted once for every time it appears.

## Optimal

1. Count: one pass over the log does `++count[g]` in an `unordered_map<int, int>`. A map is needed because ids span ±10⁹.
2. Seed `busyCount = 0` and `quietCount = INT_MAX`. Every real count lies between 1 and `n`, so the first entry read replaces both.
3. Walk the map's `(id, c)` pairs once. Take `id` as the busiest when `c > busyCount`, or when `c == busyCount` and `id < busy`. Take it as the quietest when `c < quietCount`, or when `c == quietCount` and `id < quiet`.
4. Return `{busy, quiet}`.

## Proof sketch

After step 1, `count[g]` is exactly the number of passes through gate `g`, and the map holds exactly the gates that appear. In step 3, after reading some set of pairs, `busy` is the id with the largest count among them, ties broken by the smaller id, and likewise for `quiet`. This holds at the start because the seeds lose to every real pair, and each step preserves it, because the comparison keeps whichever of the old best and the new pair ranks higher under (count, then smaller id). After all pairs are read, the set is every gate in the log.

## Complexity

The counting pass does `n` average O(1) updates; the second pass reads `d ≤ n` distinct ids. **O(n) average time.** The map stores up to `n` ids: **O(n) extra space.** Counts never exceed `n = 100,000`, so `int` is safe.

## Pitfalls

- Seeding the quietest count at 0. No gate has 0 passes, so the seed is never replaced and the made-up id 0 is reported.
- Breaking ties by "first found". The log order and the map's iteration order are both unrelated to id size.
- Indexing a vector by id. Negative ids and a range of 2 × 10⁹ rule it out.
- Writing `else if` between the two checks. A gate that becomes the busiest is then never considered for the quietest, which breaks a log with one gate.

## Follow-ups

- Ids limited to `0..1000`: count into a plain array and sweep ids in increasing order, so ties resolve themselves.
- The k busiest gates: same counts, then a size-k min-heap or buckets indexed by count.
- Adversarial ids aimed at the hash function: sort a copy and count runs for a guaranteed O(n log n).

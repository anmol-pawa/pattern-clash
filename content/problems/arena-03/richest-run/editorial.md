## Intuition

Every run ends on some day. If you knew, for each day, the richest run that ends exactly there, the answer would be the largest of those values. And the richest run ending today is easy to get from the one ending yesterday: either carry yesterday's run on by adding today, or drop it and start fresh today. A run whose total is negative only drags today down, so it is dropped.

## Brute force

For each first day `i`, extend the last day `j` from `i` to the end with a running total, and keep the largest total seen. It is correct and short, but it re-adds the same days for every start: about `n²/2` additions, around 5 × 10⁹ at `n = 100,000`. Prefix totals make each pair's sum O(1) but do not cut the number of pairs.

## Optimal

Set `best = ledger[0]` and `run = 0`, both `long long`. For each day, set `run = max(run + day, day)`, then `best = max(best, run)`. Return `best`.

## Proof sketch

Invariant: after reading day `d`, `run` is the largest total of a run that ends exactly at `d`, and `best` is the largest total of any run inside days `0..d`. A run ending at `d` is either day `d` alone or a run ending at `d − 1` extended by day `d`; the richest of the second kind extends the richest run ending at `d − 1`, which `run` already holds. So `max(run + day, day)` is exactly right. Every run ends somewhere, and `best` is compared with each day's `run`, so at the end it holds the richest run overall. Seeding `best` from a real day means it always names a total that some non-empty run reaches.

## Complexity

Each day is read once and does two comparisons: **O(n) time**. Only `run` and `best` are stored: **O(1) extra space**. Totals reach ±10¹⁴, so both are `long long`.

## Pitfalls

- Starting `best` at 0 treats an empty run as allowed and returns 0 for an all-loss ledger.
- Restarting at every losing day, rather than when the run's own total turns negative, splits `[5, −1, 5]` and misses 9.
- 32-bit totals overflow as soon as a run passes about 2.1 × 10⁹.
- Returning `run` at the end reports only runs that finish on the last day.

## Follow-ups

- Report the run's boundaries: remember where the current run started and save it whenever `best` improves.
- A circular ledger: the best wrapping run is the whole total minus the poorest run, found with the same scan for the minimum; fall back to the plain answer when every day is a loss.

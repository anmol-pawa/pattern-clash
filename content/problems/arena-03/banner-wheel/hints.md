## Hint 1

A wheel of `n` banners looks the same after `n` turns. So how many turns actually matter? Work that out before you move anything, and mind the type: `turns` can be 10¹⁸.

## Hint 2

Turning left by `k` takes the first `k` banners and puts them behind the other `n − k`, each block keeping its own order. Copying into a second wheel would be easy but is not allowed. What does reversing a stretch of the array do, and how could three reversals swap two blocks?

## Hint 3

Set `k = turns % n` (computed in `long long`, then stored in an `int`). Write a two-pointer `flip(lo, hi)` that swaps the ends and walks inwards. Call `flip(0, k − 1)`, then `flip(k, n − 1)`, then `flip(0, n − 1)`.

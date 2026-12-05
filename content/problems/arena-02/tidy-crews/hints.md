## Hint 1

Play both crews by hand on `[5, 2, 4, 1, 3]` for two rounds each. Write the row after every round. Is either row sorted after two rounds? Do the two rows match each other?

## Hint 2

Each crew's round is the same job on a smaller problem. The sweep crew's round walks the front `[0, end)` and swaps strictly-heavier-left neighbours; then the front is `[0, end − 1)`. The slide crew's round `r` needs slots `0..r−1` already tidy, so finish round `r − 1` first, then slide crate `r`. Give each crew its own copy of the row.

## Hint 3

`sweepRounds(end, left)` returns when `left == 0`; otherwise one pass over `[0, end)` and a call with `(end − 1, left − 1)`. `slideRounds(r)` returns when `r == 0`; otherwise call `slideRounds(r − 1)`, then lift `slide[r]`, shift strictly heavier crates right while `j > 0`, and drop it at `j`. Start them with `(n, p)` and `(p)`. Both nest `p + 1` calls deep.

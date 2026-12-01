## Hint 1

If `w` recruits stand in each rank, how many ranks are there? That number is a width too. What does that say about the widths that are larger than `√n`?

## Hint 2

Widths come in pairs `(i, n / i)`, and the smaller one of each pair is at most `√n`. Walk `i` from `1` while `i <= n / i` (the overflow-free way to write `i * i <= n`). Each `i` that divides `n` gives you two widths at once, or one when `i == n / i`.

## Hint 3

The `i` values come out increasing and their partners `n / i` come out decreasing. Keep them in two lists, then output the first list followed by the second one read backwards: sorted, with no sort. The squad is stubborn exactly when the two lists hold two widths in total, which leaves out `1`, with its single width.

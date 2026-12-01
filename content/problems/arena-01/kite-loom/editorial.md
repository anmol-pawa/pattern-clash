## Intuition

Every row of the kite is the same recipe with different amounts: some cloth, dyes climbing to a peak, the same dyes falling back, and the same cloth again. The only thing that changes from row to row is the height `h` of the peak, and every count in the row follows from it: `n − h` cloth on each side and `2h − 1` dyes in the middle. So the outer loop picks a row and works out its height, and the inner loops just count up to `h` and back down.

## Brute force

Make a full `(2n − 1) × (2n − 1)` grid of cloth and test every cell. A cell `d` steps from the centre (row steps plus column steps) carries dye `n − d` when `d < n` and stays cloth otherwise. It is correct and runs in `O(n²)`, the size of the answer, but every cell redoes the distance work, and the formula hides the row structure this battle drills.

## Optimal

1. Reserve `2n − 1` rows.
2. For each row `r` from `0` to `2n − 2`, set `h = r + 1` while `r < n`, otherwise `h = 2n − 1 − r`.
3. Start the row with `n − h` dots.
4. Append dyes `1, 2, …, h`, each written as `char('0' + k % 10)`.
5. Append dyes `h − 1, …, 1` the same way, so the peak appears once.
6. Append `n − h` dots and push the row.

## Proof sketch

The heights are right: for `r < n` they run `1..n`, and for `r = n, …, 2n − 2` the formula `2n − 1 − r` runs from `n − 1` down to `1`. A row of height `h` writes `(n − h) + h + (h − 1) + (n − h) = 2n − 1` characters, so every row has the full width. Its dyes read `1..h..1`, the single peak `h` lands at index `n − 1` (the centre column), and cloth fills the rest evenly. That is exactly the row the statement describes.

## Complexity

There are `2n − 1` rows and each writes `2n − 1` characters once, so the time is **O(n²)**. That is also the size of the answer, so no method can do better. Beyond the returned rows the build keeps one row under construction, **O(n)** extra space.

## Pitfalls

- Counting the falling half from `2n` instead of `2n − 1` repeats the widest row and never gets back to height 1.
- Starting the falling loop at `h` writes the peak twice.
- Forgetting the right margin gives short strings that still look like a kite when printed.
- Writing dye `k` as `char('0' + k)` or `to_string(k)` breaks from `n = 10` on: the first writes `:`, the second widens the row.
- Looping the rows up to `2n` adds a height-0 row of pure cloth.

## Follow-ups

- A hollow kite (only the outline is dyed): keep the margins, then write a dye, `2h − 3` dots and another dye; height 1 is a single dye.
- `n` up to `10⁵`: the answer would hold about `4 × 10¹⁰` characters, so answer single cells instead, `n − d` from the distance to the centre, in `O(1)` each.
- Stream the rows to a printer instead of storing them: the same two loops, `O(n)` memory.

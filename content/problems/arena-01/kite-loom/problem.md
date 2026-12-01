# Kite Loom

A weaver stitches kite banners on a square loom of `2n − 1` rows and `2n − 1` columns. The kite is a diamond whose middle row is the widest. Row heights climb `1, 2, …, n` down to the middle row and then fall back to `1`, so the loom has `2n − 1` rows in all.

A row of height `h` holds the dyes `1, 2, …, h` from left to right, then `h − 1, …, 2, 1`, so the peak dye `h` appears once, in the centre column. The rest of the row is bare cloth, written as a dot (`.`) and split evenly between the two sides. Dye numbers past 9 wrap around: dye `k` is written as its last digit, so dye 10 is `0` and dye 13 is `3`.

Return the rows of the loom from top to bottom, each as a string of exactly `2n − 1` characters.

This battle drills nested loops whose bounds depend on the row: for each row, work out its height first, and every other count in that row follows from it.

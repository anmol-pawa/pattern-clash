## Hint 1

Write out the loom for `n = 3` by hand and, next to each row, note three counts: the cloth on the left, the dyes, and the cloth on the right. Which single number about the row decides all three?

## Hint 2

Call it the row's height `h`. For `r` counted from `0`, the height is `r + 1` while `r < n`, then `2n − 1 − r`. A row of height `h` has `n − h` cloth on each side and `2h − 1` dyes between them, and those add up to `2n − 1`.

## Hint 3

Build each row as a string in four pieces: `string(n − h, '.')`, then dyes `1..h` with one loop, then `h − 1..1` with a second loop, then `string(n − h, '.')` again. Write each dye as `char('0' + k % 10)` so dye 10 and beyond stay one character wide.

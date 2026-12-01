## Hint 1

A square tile of side `s` paves a `w` by `h` yard without cuts exactly when `s` divides both `w` and `h`. So the largest tile is the largest number that divides both walls. What is that number called?

## Hint 2

It is the greatest common divisor. Trying every candidate from `min(w, h)` downwards is correct but can take a billion steps. Instead, notice that any number dividing `a` and `b` also divides `a % b`, and the other way round, so `gcd(a, b) = gcd(b, a % b)`. Keep replacing the pair until the second value is `0`.

## Hint 3

Loop `while (b != 0) { r = a % b; a = b; b = r; }` and `a` is the side. The yard holds `w / side` tiles along one wall and `h / side` along the other. Their product can reach about `10¹⁸`, so cast one factor to `long long` before multiplying, not after.

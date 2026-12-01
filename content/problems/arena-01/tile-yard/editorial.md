## Intuition

A square of side `s` fits a wall of length `w` a whole number of times exactly when `s` divides `w`. So a tile paves the yard without cuts exactly when its side divides both walls, and the best tile is the greatest common divisor of the two walls. Once the side is known, the count is just how many tiles fit along each wall, multiplied.

## Brute force

Start at `side = min(w, h)`, since no tile can be wider than the shorter wall, and step down until `side` divides both walls. It always stops, at `1` at the latest. It is correct, but for two coprime walls near `10⁹` it walks all the way down: about a billion divisions for one yard.

## Optimal

1. For each yard, set `a = w`, `b = h`.
2. While `b != 0`: `r = a % b`, then `a = b`, `b = r`.
3. `a` is now the side. The count is `(long long)(w / side) * (h / side)`.

The subtraction form of Euclid, replacing the larger value by the difference, gives the same answer but is slow when one wall is much longer than the other: a `10⁹` by `3` yard subtracts `3` about 333 million times, where one remainder step gets there at once.

## Proof sketch

If `d` divides `a` and `b`, it divides `a % b = a − ⌊a / b⌋ · b`. If `d` divides `b` and `a % b`, it divides `a = ⌊a / b⌋ · b + a % b`. So the pairs `(a, b)` and `(b, a % b)` have the same common divisors and the same greatest one. Each step keeps that invariant, `b` strictly decreases and never goes below `0`, and `gcd(a, 0) = a`. For the count: `w / side` tiles fill one wall and `h / side` the other, with nothing left over because `side` divides both.

## Complexity

After two steps the first value has at most halved: if `b ≤ a / 2` then `a % b < b ≤ a / 2`, otherwise `a % b = a − b < a / 2`. So each yard takes **O(log min(w, h))** steps, and **O(q · log min(w, h))** for all of them. Consecutive Fibonacci numbers are the slowest input; even near `10⁹` they need fewer than 45 steps. Extra space is **O(1)** beyond the output.

## Pitfalls

- Searching divisors only up to `√min(w, h)`: `12` by `18` has side `6`, which is above `√12`.
- Multiplying the two tile counts in `int`: `50,000` by `49,999` needs `2,499,950,000` tiles. `(long long)(a * b)` is still wrong, because the multiplication already overflowed.
- The subtraction form of Euclid: correct, but linear in `max / min` for lopsided yards.
- Reading `widths` and `heights` with two nested loops pairs every width with every height.

## Follow-ups

- Least common multiple: `w / gcd(w, h) · h`, dividing first and multiplying in 64 bits.
- One side for a whole array of walls: fold `g = gcd(g, x)` from `g = 0`, and stop early at `1`.
- Walls up to `10¹⁸`: the same loop in `long long` (or C++17's `std::gcd`); only the tile count needs `__int128` or an overflow check.

## Intuition

The echo is built from the decimal digits of the code, and the exponent is how many digits there are. So every code needs two walks over its digits: the first learns the length, the second adds `digit^length` for each digit. A digit is `0` to `9` and a length is `1` to `10`, so the whole problem only ever needs 110 different powers: compute them once and look them up.

## Brute force

Write the code as text with `to_string`. Its length is the digit count, and each character minus `'0'` is a digit. Raise each digit to the power `d` with a loop of `d` multiplications and add them up in `long long`. It is correct, but it costs `O(d²)` multiplications and `O(d)` characters per code, and it recomputes the same few powers again and again.

## Optimal

1. Build `power[d][k] = k^d` for `d = 0..10` and `k = 0..9` in `long long`, each row from the one before it.
2. For each code `x`, copy it into `v` and count digits with a do-while: divide by 10, count, repeat while `v > 0`.
3. Walk a fresh copy `rest = x` down to `0`, adding `power[digits][rest % 10]` to `echo`.
4. Report `[echo, echo == x]`.

## Proof sketch

The do-while body runs once per digit, including the single digit of `0`, so `digits` is the length of `x`. In the second loop, `rest % 10` is always the last remaining digit and `rest / 10` removes it, so every digit of `x` is visited exactly once. Invariant: `echo` is the sum of `digit^digits` over the digits already removed. When `rest` reaches `0`, that is the full echo, and the door opens exactly when it equals `x`.

## Complexity

The table costs a fixed 100 multiplications. Each code then takes two passes of at most `⌊log₁₀ X⌋ + 1 ≤ 10` steps, each a division and a lookup, so `q` codes take **O(q · log₁₀ X)** time. Extra space is the fixed table: **O(1)** beyond the output.

## Pitfalls

- Hard-coding cubes because the famous example `153` uses them: `1634` needs fourth powers.
- Keeping the powers or the echo in `int`: the echo of `999,999,999` is `3,486,784,401`.
- Counting digits by dividing the only copy of the code, then summing over what is left, which is `0`.
- A plain `while (v > 0)` count gives `0` no digits.
- Casting `pow(digit, d)` to an integer: floating-point rounding can land one below the true power.

## Follow-ups

- Listing every opening code up to `10⁹`: search digit multisets per length instead of every code.
- Codes up to 19 digits: the echo can pass even unsigned 64-bit, so widen to `__int128` or stop once the running echo passes the code.
- Another base `b`: peel with `% b` and `/ b` and size the table by `b`.

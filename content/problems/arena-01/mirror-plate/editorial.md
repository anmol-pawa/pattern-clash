## Intuition

The mirror reads the digits from right to left, and arithmetic hands them out in exactly that order: `v % 10` is the last digit and `v / 10` removes it. So one loop that peels digits off the end can count them, build the mirror and, at the end, compare the mirror with the original.

## Brute force

Convert `x` to text with `to_string`, set the minus sign aside, reverse the digit string, and parse it back with `stoll`. The digit count is the string's length, and the reading is the same both ways when it is non-negative and the reversed string equals the original. It is correct and short, and it runs in `O(d)` for `d ≤ 10` digits, but it allocates `O(d)` characters and uses the text conversion an interviewer will usually forbid.

## Optimal

1. Copy `x` into `long long v`, note whether it is negative, and make `v` non-negative. Keep `magnitude = v`.
2. Loop at least once (`do ... while (v > 0)`): `reversed = reversed * 10 + v % 10`, `v /= 10`, `++digits`.
3. Put the sign back: `mirrored = negative ? -reversed : reversed`. Show it only if it lies in `[INT_MIN, INT_MAX]`, otherwise `0`.
4. The reading is the same both ways when it is non-negative and `reversed == magnitude`.

## Proof sketch

Write `magnitude` as the digits `a₁a₂…a_d`. After `k` loop steps, `v` holds `a₁…a_{d−k}`, `reversed` holds `a_d a_{d−1} … a_{d−k+1}`, and `digits = k`. This holds before the loop (with `k = 0`), and each step moves one digit from the end of `v` to the end of `reversed`. The loop stops when `v` has no digits left, so `k = d` and `reversed` is the full mirror; for `magnitude = 0` the do-while still runs once and gives `d = 1`, `reversed = 0`. A non-negative number reads the same both ways exactly when it equals its digit reversal, and a minus sign rules that out.

## Complexity

The loop runs once per digit, `⌊log₁₀ |x|⌋ + 1 ≤ 10` times, so **O(log₁₀ |x|) time**. It keeps a handful of scalars: **O(1) extra space**. The largest mirror is `8,463,847,412` (from `INT_MIN`), which needs 64 bits, so `reversed` is a `long long`.

## Pitfalls

- `while (v > 0)` instead of a do-while: `0` gets zero digits.
- `abs(x)` or `-x` in `int`: undefined for `INT_MIN`.
- Building the mirror in `int`: a 10-digit mirror overflows before you can test it.
- Comparing only the digits: `-121` is not the same both ways.
- Comparing with `v` after the loop: it is `0` by then; compare with the saved `magnitude`.

## Follow-ups

- Same-both-ways without 64-bit types: reverse only the back half, stopping once `rev ≥ x`, after rejecting negatives and non-zero numbers ending in 0.
- Digit count in constant time: `⌊log₁₀ x⌋ + 1`, with care around exact powers of ten.
- Readings as long text: two pointers from both ends, since no integer type holds 100,000 digits.

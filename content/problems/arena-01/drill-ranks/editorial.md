## Intuition

A width `w` splits the squad evenly exactly when `w` divides `n`, and then `n / w` ranks stand in the formation, so `n / w` is a width as well. Widths therefore come in pairs, and in every pair the smaller member is at most `√n`: if both were larger, their product would exceed `n`. Walking candidates only up to `√n` finds every pair. Stubbornness falls out of the same list: a squad is stubborn when its only widths are `1` and `n`, which means exactly two widths.

## Brute force

Test every `w` from `1` to `n` with `n % w` and keep the ones that divide. The list comes out sorted, and the squad is stubborn when the list has two entries. It is correct, but a squad of `10⁹` costs a billion remainders, and a batch of large primes costs about `10¹¹`.

## Optimal

1. For each squad `n`, keep two lists: `small` and `large`.
2. Walk `i = 1, 2, …` while `i <= n / i`. When `n % i == 0`, push `i` onto `small`, and push `n / i` onto `large` unless it equals `i` (the root of a perfect square).
3. The squad is stubborn when `small.size() + large.size() == 2`.
4. Output the flag, then `small` in order, then `large` read backwards.

## Proof sketch

The walk reaches every width `w ≤ √n` directly as `i`. Every width `w > √n` has the partner `n / w < √n`, which divides `n`, so the walk reaches that partner as `i` and pushes `w` with it. The `i != n / i` test pushes a root `√n` only once. No other width can be pushed twice, because `i < n / i` keeps the two lists apart. Invariant: `small` is increasing because `i` only grows, and `large` is decreasing because `n / i` shrinks as `i` grows. So `small` followed by reversed `large` is the full list in increasing order. Every `n ≥ 2` has the distinct widths `1` and `n`, so exactly two widths means no others: stubborn. `n = 1` has one width, so it is not.

## Complexity

The walk runs about `√n` times, each a division and a remainder, so `q` squads of at most `N` recruits take **O(q · √N)** time, about `3 · 10⁶` steps for the largest batch. Extra space is the two lists, **O(d(N))**, where `d(N)` is the number of widths (at most 1,344 for `N ≤ 10⁹`), beyond the output.

## Pitfalls

- Pushing `i` and `n / i` into one list: the output comes out in pair order, not increasing order.
- Adding the partner even when `i == n / i`: a perfect square lists its root twice.
- Calling a squad stubborn when it has at most two widths: `1` is not stubborn.
- Testing stubbornness with a second trial division up to `n`: correct, but a prime near `10⁹` takes a billion steps.
- Writing the loop as `i * i <= n` in `int`: it overflows for `n` near `2³¹`, and `i <= n / i` never does.

## Follow-ups

- Many stubborn checks on a small range: sieve once, then answer each squad with a lookup.
- Squads up to `10¹⁸`: `long long`, Miller-Rabin for the flag, Pollard's rho to factor.
- Counting widths without listing them: factor `n` and multiply `(exponent + 1)` over its primes.

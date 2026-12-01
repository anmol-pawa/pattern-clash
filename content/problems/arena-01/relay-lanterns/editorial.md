## Intuition

A relay of `n` runners is a relay of `n − 1` runners with one more runner added, so both numbers can be built one runner per call. The two numbers show the two ways a recursion can produce an answer. The lantern total is a running sum: it can ride down through the calls as an argument, growing at each call, and the last call writes it out. This is *parameterised* recursion. The number of orders is a product that depends on the smaller answer: each call asks for the answer with one runner fewer, then multiplies by its own runner count as it returns. This is *functional* recursion.

## Brute force

Count the lanterns one at a time: for each runner `k`, add one lantern `k` times. That is `1 + 2 + … + n` additions, about `n² / 2`. Multiply the orders in a loop, taking the remainder after every step.

## Optimal

1. Set `MOD = 1,000,000,007` and `lanterns = 0`.
2. `carry(runner, total)`: if `runner == 0`, store `total` in `lanterns` and return. Otherwise call `carry(runner − 1, total + runner)`. Start with `carry(n, 0)`.
3. `orders(k)`: if `k == 0`, return `1`. Otherwise return `k × orders(k − 1) mod MOD`, multiplied in 64 bits.
4. Return `{lanterns, orders(n)}`.

Inside a `class Solution` member function, both recursions are `function<…>` lambdas that capture by reference.

## Proof sketch

For the carry: when the call for runner `r` begins, `total` holds the lanterns of runners `r + 1` to `n`. That is true for the first call (`r = n`, total `0`), and each call adds `r` before handing on to `r − 1`, so it stays true. At `r = 0`, `total` holds the lanterns of runners `1` to `n`, which is exactly what is stored.

For the orders, by induction on `k`: `orders(0) = 1`, since there is one way to line up nobody. For `k ≥ 1`, any of the `k` runners can start, and the other `k − 1` can follow in `orders(k − 1)` ways, so there are `k × orders(k − 1)` orders. Taking the remainder after each multiplication gives the same remainder as taking it once at the end, because `(a × b) mod p = ((a mod p) × b) mod p`.

## Complexity

Each recursion makes `n + 1` calls with `O(1)` work, so the time is **O(n)**. Each nests `n + 1` frames before it unwinds, so the extra space is **O(n)** for the stack. At `n = 2,000` that is 2,001 frames, comfortably inside a normal stack.

## Pitfalls

- Stopping the carry at `runner == 1` writes the total out before runner 1 adds their lantern.
- Returning `0` for no runners makes every product `0`.
- Multiplying in `int` or `unsigned` wraps past `2³²` before the remainder is taken, from 13 runners on.
- Writing the modulus as `1e9 + 7` makes it a `double`, and `%` does not accept it.
- One call per runner is fine for 2,000 runners but not for millions: use a loop there.

## Follow-ups

- Lantern total in `O(1)`: `n(n + 1) / 2` in 64 bits.
- `10⁶` runners: turn both recursions into loops that update a variable.
- Many factorial queries: build `fact[0..max]` once and look each one up.

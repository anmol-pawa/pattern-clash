## Intuition

Ring `k` holds ring `k − 1` plus ring `k − 2`, so the count is a recursion that makes two calls, stopping at ring `0` (no tufts) and ring `1` (one tuft). Drawn as a tree, though, the calls repeat themselves: ring `6` asks for ring `4` twice, ring `3` three times and ring `2` five times, and the repeats grow as fast as the counts do. There are only `n + 1` different rings, so remembering each answer the first time it is worked out (a *memo*) makes every later request a lookup. This is the first step from plain recursion to dynamic programming.

## Brute force

Recurse with no memory: `tufts(k) = tufts(k − 1) + tufts(k − 2)`, taking the remainder after each addition. It is correct, but the number of calls is about `2 × F(n + 1)`, which grows like `1.6ⁿ`. Ring `30` takes about 2.7 million calls, and ring `50` about 40 billion.

## Optimal

1. Set `MOD = 1,000,000,007` and make `memo` of size `n + 1`, filled with `-1` (no real count is negative).
2. `tufts(k)`: if `k ≤ 1`, return `k`. If `memo[k]` is filled, return it.
3. Otherwise store `memo[k] = (tufts(k − 1) + tufts(k − 2)) mod MOD` and return it.
4. Return `tufts(n)`.

Inside a `class Solution` member function, the recursion is a `function<int(int)>` lambda that captures by reference.

## Proof sketch

By induction on `k`: rings `0` and `1` return their true counts. For `k ≥ 2`, assume every smaller ring returns its true count modulo `p`. Then `tufts(k)` returns `(F(k − 1) + F(k − 2)) mod p = F(k) mod p`, because taking remainders before adding does not change the remainder of the sum. A memo entry is written only with this value, so a later lookup returns the same answer the recursion would have computed.

## Complexity

Each ring `k ≥ 2` is computed once and makes two calls; every other call returns at once, from a base case or from the memo. So there are about `2n` calls with `O(1)` work each: **O(n)** time. The memo takes `O(n)` space, and the first chain of `k − 1` calls nests about `n` frames before any of them return, so the extra space is **O(n)**. At `n = 3,000` that is about 3,000 frames, comfortably inside a normal stack.

## Pitfalls

- Returning `1` for ring `0` shifts every count one ring ahead.
- Stopping only at `k == 1` lets ring `2` call ring `0`, which falls below zero and never stops.
- Checking the memo but never writing it keeps the recursion exponential.
- Keeping whole counts and reducing only at the end wraps past `2⁶⁴` from ring `94` on.
- Using `0` as the "not yet known" mark confuses it with a real count of `0`.

## Follow-ups

- `O(1)` extra space: a loop that keeps only the last two rings.
- Ring `10⁶`: fill the table bottom-up in a loop, so there is no deep stack.
- Ring `10¹⁸`: raise the matrix `[[1, 1], [1, 0]]` to the power `n` by repeated squaring, in `O(log n)`.

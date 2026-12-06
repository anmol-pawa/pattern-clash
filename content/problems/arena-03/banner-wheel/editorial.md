## Intuition

A left turn by `k` slots is a swap of two blocks: the first `k` banners and the remaining `n − k`. Reversing a block reverses its order; reversing the whole wheel swaps the blocks' places but reverses each block again. So reverse each block first, then the whole wheel, and every banner lands in place with its block's order restored.

Before any of that, fold the crank count. Every `n` turns put each banner back where it began, so only `k = turns mod n` turns matter, and `k` is below `n`.

## Brute force

Copy into a second wheel: slot `i` receives `banners[(i + k) % n]`, then copy back. That is `O(n)` time but `O(n)` extra memory, which the booth does not have. Turning one slot at a time (save the gate banner, shift everyone forward, put it last) keeps the memory constant but costs `n` moves per turn, `O(n·k)`: about 2 × 10¹⁰ moves when `n = 200,000` and `k` is near `n / 2`. Turning `turns` times without the fold never finishes at all.

## Optimal

1. **Fold.** `k = (int)(turns % n)`. The modulo happens in `long long`; the result fits an `int`.
2. **Flip helper.** `flip(lo, hi)` swaps `banners[lo]` and `banners[hi]`, then moves both inwards until they meet.
3. **Three flips.** `flip(0, k − 1)`, `flip(k, n − 1)`, `flip(0, n − 1)`.

## Proof sketch

Write the wheel as `A B`, where `A` is the first `k` banners and `B` the rest; the goal is `B A`. Let `X'` be `X` reversed. After the two block flips the wheel is `A' B'`. Reversing a concatenation reverses the order of the pieces and each piece: `(A' B')' = B'' A'' = B A`. When `k = 0`, the first flip is empty and the other two cancel, leaving the wheel unchanged, which is right.

## Complexity

Each flip swaps at most half the banners it covers, so all three together make at most `n` swaps: **O(n) time**. Only `k` and the two flip indices are stored: **O(1) extra space**. The fold needs `long long` because `turns` reaches 10¹⁸; the banners are only moved, so `int` is safe for them.

## Pitfalls

- Casting `turns` to `int` before the modulo loses its high bits.
- Flipping the whole wheel first turns it to the right, not the left.
- The first block ends at `k − 1`, not `k`.
- Turning one slot at a time is quadratic in the worst case.

## Follow-ups

- Turning right by `k` is turning left by `n − k`, or the same three flips in the order whole, first `k`, rest.
- The cycle-leader method also uses `O(1)` space: follow each banner to its new slot, with `gcd(n, k)` independent cycles, moving every banner exactly once.
- On a linked list, turning is `O(n)` with no copying: close the list into a ring, walk `k` steps and cut.

## Intuition

Both tallies are the same puzzle in disguise: a collection where every value appears exactly twice except one. The glass slip says so directly. The street becomes that puzzle once you add the slot numbers 0..n to the watch's list: every burning lantern then appears twice (once as a slot, once on the list) and the dark lantern appears once. Bitwise XOR is the tool for "everything is paired except one": `x ^ x = 0`, `x ^ 0 = x`, and XOR is commutative and associative, so folding it over the whole collection, in any order, cancels every pair and leaves the lone value.

## Brute force

Sort copies of both lists. On the street, the first index `i` with `on[i] != i` is the dark lantern; if there is no such index, it is `n`. On the slip, matched codes sit at indices `(0,1), (2,3), …` until the stray; the first even index whose neighbour differs holds the stray, and if every checked pair matches, the stray is the last code. This costs `O(n log n + m log m)` time and `O(n + m)` extra space for the copies. A hash map of counts is `O(n + m)` time but still `O(n + m)` memory. Searching the list for each lantern number and counting each pane against the whole slip is correct but quadratic: about 2 × 10¹⁰ steps at 200,000.

## Optimal

1. **Seed with n.** The slots are 0..n but the list only has indices 0..n−1, so start `dark = n`.
2. **Pair the slots.** For each index `i`, `dark ^= i ^ lit[i]`. Each slot number enters once; each burning number enters a second time and cancels.
3. **Fold the panes.** `stray = 0`, then `stray ^= pane` for every pane. Return `{dark, stray}`.

## Proof sketch

XOR is commutative and associative, so any fold equals the XOR of each distinct value taken as many times as it occurs. A value taken an even number of times contributes `0`, and one taken once contributes itself. On the street the fold takes the numbers `0..n` once each as slots, plus each burning lantern once more from the list: every burning number is taken twice and the dark number once, so the result is the dark number. On the slip every partnered code is taken twice and the stray once, so the result is the stray.

## Complexity

Each list is read once with one XOR per element: **O(n + m) time**. Only the two running folds are kept: **O(1) extra space**.

## Pitfalls

- Starting the street fold at 0 instead of `n` leaves slot `n` unpaired; the answer comes out XORed with `n`.
- The sum formula `n(n + 1)/2 − sum(lit)` also works, but in `int` it overflows once `n` passes about 65,000; use `long long` or XOR.
- Starting the pane loop at index 1, or seeding with `panes[0]` and then folding it again, drops or doubles the first pane.
- In the sorted brute force, the default for "every pair matched" must be the last code, not the first.

## Follow-ups

- Two strays: fold to get `a ^ b`, pick one set bit of it, and fold the two halves of the slip split by that bit separately.
- Codes in threes: XOR no longer cancels; count each bit position modulo 3.
- One number written twice and another missing: XOR with every slot number gives `repeat ^ missing`; split by a set bit, or solve with the sum and the sum of squares in `long long`.

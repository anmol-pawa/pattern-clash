## Intuition

A motto reads the same both ways exactly when its first kept character matches its last, its second matches its second-to-last, and so on inward. So put one index at each end. Each call skips decoration from both sides, compares one pair, and leaves the motto between the two indices to the next call. The indices meet in the middle, so the recursion is about half as deep as the number of kept characters. The same two-index walk, with a swap in place of the comparison, reverses an array: swap the two ends and recurse on the inside.

## Brute force

Copy the letters and digits in lower case into a new string. Reverse a second copy with the two-index recursion (swap the ends, recurse on the inside, stop when the indices meet), then compare the two strings. It runs in O(n) time but needs O(n) extra memory for the two copies.

## Optimal

1. Define `keep(c)`, true for a letter or digit, and `fold(c)`, the lower-case form, both through `unsigned char`.
2. `meets(left, right)`: move `left` right while it is below `right` and on a character that is not kept; move `right` left the same way.
3. If `left >= right`, return `true`.
4. If `fold(motto[left]) != fold(motto[right])`, return `false`.
5. Otherwise return `meets(left + 1, right - 1)`.
6. The answer is `meets(0, size − 1)`.

## Proof sketch

Invariant: when `meets(left, right)` begins, every kept character before `left` has matched its mirror among the kept characters after `right`. That holds for the first call, where both sides are empty. The skip loops only pass characters that do not count, so they keep it true. If the indices meet, at most one kept character is left in the middle, and it mirrors itself, so the motto is a tide motto. If the kept characters at `left` and `right` differ, they are mirrors of each other in the kept sequence, so the motto is not one. Otherwise they match, and the call on the inside starts with the invariant true.

## Complexity

`left` only moves right and `right` only moves left, and they stop when they meet, so each character is looked at a constant number of times: **O(n)** time. Each call settles one pair, so the stack holds at most about `n / 2 + 1` frames: **O(n)** extra space. At 6,000 characters that is 3,001 frames, well inside a normal stack.

## Pitfalls

- Comparing characters as typed treats `A` and `a` as different.
- Comparing without skipping decoration demands that the spaces and punctuation mirror each other as well.
- Stopping at `left + 1 >= right` never compares two neighbouring characters in the middle, so `ab` passes.
- Calling `isalnum` or `tolower` on a negative `char` is undefined: cast to `unsigned char`.
- Letting the skip loops run past each other reads outside the range you still have to check.

## Follow-ups

- Mottos of millions of characters: the same two indices in a `while` loop, O(1) extra space.
- One kept character may be deleted: on the first mismatch, try skipping either side once and check the rest.
- Reverse an array in place: the same walk with a swap instead of a comparison.

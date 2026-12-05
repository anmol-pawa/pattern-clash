## Intuition

The answer is the value at slot `k − 1` of the sorted row, but sorting puts every slot in order when only one matters. Pick a pivot weight and split the window into stones lighter than it, equal to it, and heavier. The lighter stones fill the first slots of the sorted row, the equal ones come next, and the heavier ones fill the rest. So the band sizes alone say which band holds slot `k − 1`, and the other two can be dropped. Repeat inside that band. This is quick sort's partition step, following only one side.

## Brute force

Copy the row, sort it and return `row[k − 1]`. It is correct and `O(n log n)`, and in an interview it is the right first answer to state. It does more work than needed because it orders both sides of every pivot.

## Optimal

1. Keep a window `[lo, hi]`, starting as the whole row, and a target slot `t = k − 1`.
2. While the window holds more than one stone, pick a pivot at a random position in the window.
3. Three-way partition with `lt = lo`, `i = lo`, `gt = hi`: a lighter stone is swapped to `lt` (move `lt` and `i` forward); a heavier stone is swapped to `gt` (move `gt` back and leave `i`, since the stone swapped in has not been looked at); an equal stone just moves `i` forward.
4. Now `[lo, lt)` is lighter, `[lt, gt]` is equal and `(gt, hi]` is heavier. If `t < lt`, set `hi = lt − 1`; if `t > gt`, set `lo = gt + 1`; otherwise return the pivot.
5. When one stone is left, it is the answer.

## Proof sketch

Invariant: slot `t` of the sorted row lies in `[lo, hi]`, every stone left of `lo` is at most the answer, and every stone right of `hi` is at least it. After a partition, the stones in `[lo, lt)` are exactly the ones in the window lighter than the pivot, so in the sorted row they fill slots `lo..lt − 1`, the equal band fills `lt..gt`, and the heavier band fills the rest. If `t` falls in the equal band, the answer is the pivot. Otherwise the kept band contains slot `t` and the invariant holds. The window always loses at least the equal band, which holds the pivot, so the loop ends.

## Complexity

**O(n) expected** time. Each round scans its window once. A random pivot lands in the middle half with probability one half, and then the window shrinks to at most three quarters, so the expected scans form a geometric series bounded by a constant times `n`. The worst case is still `O(n²)`, but no input order can force it. **O(1)** extra space: the loop is iterative and works in place.

## Pitfalls

- Always using the first (or last) stone as the pivot: a row already in order, or in reverse, takes `n` rounds, about `2 × 10¹⁰` steps at 200,000.
- A two-way split that leaves equal stones on one side: a quarry of one weight takes `n` rounds even with a random pivot.
- Moving `i` forward after a swap with `gt`, which skips a stone nobody has looked at.
- Treating `k` as a rank among distinct weights: repeated weights are separate stones.
- Mixing up 1-based `k` with the 0-based slot `k − 1`.

## Follow-ups

- Many ranks asked at once: sort once and answer each in `O(1)`, or recurse into both sides only where a rank falls.
- A stream of stones with a fixed `k`: keep a max-heap of the `k` lightest seen, `O(n log k)`.
- A guaranteed `O(n)` worst case: median of medians picks a pivot that always drops a constant fraction. `std::nth_element` is the library version of this whole loop.

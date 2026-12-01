## Hint 1

Write the fleet as two halves, `[5, 3]` and `[4, 1]`. Every passing is either inside the left half, inside the right half, or between a left boat and a right boat. Which of those three kinds would be easy to count if both halves were already sorted?

## Hint 2

Sort each half recursively, counting its own passings, then merge the two sorted halves. Whenever the merge takes a boat from the right half while boats `times[i..mid)` are still waiting in the left half, that right boat is faster than every one of them and left after all of them. On a tie, take the left boat first.

## Hint 3

`sortCount(lo, hi)` returns 0 when `hi − lo <= 1`. Otherwise it splits at `mid`, adds both recursive counts into a `long long`, and merges into a shared buffer: take `times[i]` while `times[i] <= times[j]`; otherwise add `mid − i` and take `times[j]`. Copy the leftovers and the buffer back. There are `log n` levels and each merges all `n` boats, so the total is `O(n log n)`.

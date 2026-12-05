## Hint 1

Pick any stone as a pivot and split the row into three groups: lighter than the pivot, the same weight, and heavier. You do not need either group in order. Just from the group sizes, can you tell which group holds position `k`?

## Hint 2

Only one group can hold the answer, so drop the other two and repeat inside it. That is quickselect: quick sort's partition step, but it follows one side instead of both. Track the window `[lo, hi]` and the target slot `k − 1`. Pick the pivot at random, because a fixed choice such as the first stone takes `n` rounds on a row that is already in order.

## Hint 3

Partition the window with three indices: `lt` (end of the lighter band), `i` (next stone to look at) and `gt` (start of the heavier band). Lighter: swap it to `lt` and move both forward. Heavier: swap it to `gt` and move `gt` back, but not `i`. Equal: move `i`. If the target slot is below `lt`, keep the left band; above `gt`, keep the right band; otherwise the pivot is the answer. The equal band is what stops a quarry of one weight from taking `n` rounds.

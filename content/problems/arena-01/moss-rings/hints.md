## Hint 1

Ring `k` is ring `k − 1` plus ring `k − 2`. Which rings cannot be built that way, and what do they hold?

## Hint 2

Draw the calls for ring `6` as a tree: ring `4` is asked for twice, ring `3` three times, ring `2` five times. Keep a `memo` vector of size `n + 1`, filled with `-1`. Before splitting, return `memo[k]` if it is already filled; after splitting, store the answer in `memo[k]` before you return it.

## Hint 3

Take the remainder after every addition. Both terms are below `1,000,000,007`, so their sum is below `2,000,000,014`, which still fits in a 32-bit `int`. Inside a member function, a `function<int(int)>` lambda that captures by reference can call itself. Ring `3,000` nests about `3,000` frames on its first way down, which is safe.

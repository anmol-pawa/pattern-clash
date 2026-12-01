## Hint 1

All three answers are about the decimal digits of `x`. Which arithmetic operation hands you the last digit of a number, and which one throws it away?

## Hint 2

`v % 10` is the last digit and `v / 10` drops it. Repeating those two steps visits every digit from right to left, which is exactly the order the mirror reads them in. Count as you go, and let the loop body run at least once so that `0` has one digit.

## Hint 3

Copy `x` into a `long long` before taking its absolute value, because `-INT_MIN` does not fit in `int`. Build the mirror as `reversed = reversed * 10 + v % 10` in that `long long`, keep a copy of `|x|` for the comparison, put the sign back, and show `0` whenever the result leaves `[INT_MIN, INT_MAX]`. A negative reading is never the same both ways.

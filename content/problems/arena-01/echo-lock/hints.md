## Hint 1

The echo needs two things from each code: how many digits it has, and what each digit is. Which pair of arithmetic operations hands you the last digit and then throws it away?

## Hint 2

`v % 10` is the last digit and `v / 10` drops it. You need the digit count before you can raise anything, so walk the digits twice: once to count them (let the loop body run at least once, so `0` has one digit), and once more, from a fresh copy of the code, to add up the powers.

## Hint 3

Only ten digits and ten lengths exist, so build a table `power[d][k] = k^d` once, in `long long`: `9^10` is about `3.5 · 10⁹`, already past `INT_MAX`, and the echo of a ten-digit code can pass `3 · 10¹⁰`. Then each digit costs one lookup, and the door opens exactly when the 64-bit echo equals the code.

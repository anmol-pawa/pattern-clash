# Echo Lock

An old vault door is opened by typing a code `x`, a whole number from `0` to `2³¹ − 1`. The door does not compare the code with a stored secret. Instead it listens to the code's echo.

Echo: let `d` be the number of decimal digits of `x` (`0` has one digit). Raise every digit of `x` to the power `d` and add the results. For `153`, `d = 3` and the echo is `1 + 125 + 27 = 153`.

Opens: the door opens when the echo equals the code itself, so `153` opens it and `154`, whose echo is `190`, does not.

You receive a batch of codes. For each one, in order, return `[echo, opens]`, where `opens` is `1` if the door opens and `0` if not. Work on the number with arithmetic; the echo can be far larger than the code.

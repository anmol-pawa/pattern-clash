# Mirror Plate

A signal tower stamps every reading `x`, a signed 32-bit integer, onto a polished plate. Before the plate is filed, the keeper records three facts about the reading:

Digits: how many decimal digits `x` has. The sign does not count, and `0` has one digit.

Mirror: the digits of `x` read from right to left, with the minus sign (if any) kept in front. Leading zeros vanish, so `1200` mirrors to `21` and `-450` mirrors to `-54`. If the mirrored value does not fit in a signed 32-bit integer, the mirror shows `0` instead.

Same: whether `x` reads the same in both directions: `1` if it does, `0` if not. A negative reading never does, because its minus sign has nothing to match on the other end.

Return the three facts as `[digits, mirror, same]`. Do it with arithmetic on the number; turning it into text works, but an interviewer will usually ask you not to.

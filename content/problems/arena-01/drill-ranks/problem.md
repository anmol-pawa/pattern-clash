# Drill Ranks

A drill sergeant lines up a squad of `n` recruits in a full rectangle: every rank holds the same number of recruits and nobody is left over. The width of a formation is how many recruits stand in each rank, so a squad of `12` can stand `1`, `2`, `3`, `4`, `6` or `12` wide.

Widths: every whole number from `1` to `n` that splits the squad evenly, listed from smallest to largest.

Stubborn: a squad is stubborn when it has exactly two widths, a single rank or a single file and nothing else. A squad of `7` is stubborn. A squad of `1` has only one width, so it is not.

You receive a batch of squad sizes. For each one, in order, return one answer: first `1` if the squad is stubborn and `0` if not, then all of its widths, smallest first.

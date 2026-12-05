# Tidy Crews

A warehouse row holds `n` crates, and `crates[i]` is the weight of the crate in slot `i`. Two night crews each get their own copy of the row. Both crews want the crates lightest to heaviest, and both work in rounds, but they work in different ways.

The sweep crew keeps an untidy front, which starts as the whole row. In one round they walk the front from left to right, and at each pair of neighbouring slots they swap the two crates if the left one is strictly heavier. After the round, the last slot of the front holds its heaviest crate and counts as settled, so the next round's front is one slot shorter.

The slide crew starts with only slot `0` counted as tidy. Round `r` (counting from 1) picks up the crate in slot `r` and slides it left past every strictly heavier crate in front of it, stopping just behind the first crate that is not heavier. After round `r`, slots `0` to `r` are tidy.

The shift supervisor stops both crews after exactly `p` rounds each. Return two rows: the sweep crew's row first, then the slide crew's row, each exactly as it stands at that moment.

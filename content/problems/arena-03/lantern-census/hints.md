## Hint 1

Both questions have the same shape: every value shows up twice except one. For the glass that is stated outright. For the street, imagine also writing down every slot number 0 to n next to the watch's list: which number then appears only once?

## Hint 2

Think of an operation where a value combined with itself vanishes, combining with nothing changes nothing, and the order of the steps does not matter. Bitwise XOR has all three properties. What does it leave if you fold it over a list of pairs plus one extra value?

## Hint 3

Glass: `stray = 0`, then `stray ^= pane` for every pane. Street: start `dark = n` (slot n has no index in the list), then for each index `i` do `dark ^= i ^ lit[i]`. Return `{dark, stray}`.

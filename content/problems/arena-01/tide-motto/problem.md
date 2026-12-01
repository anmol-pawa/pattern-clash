# Tide Motto

Harbour gates carry carved mottos. A motto is a tide motto when it reads the same from the sea as from the land: drop every character that is not a letter or a digit, treat upper and lower case as the same letter, and the characters that remain must be the same forwards and backwards. Spaces and punctuation are only decoration.

Given a motto, return `true` if it is a tide motto and `false` otherwise. A motto with no letters or digits at all reads the same both ways, so it is a tide motto.

This battle drills recursion on two indices. Start one index at each end of the motto, let each call settle one pair of characters, and hand the part between them to the next call until the indices meet.

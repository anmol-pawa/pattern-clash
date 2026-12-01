# Tile Yard

A stonemason is paving q rectangular courtyards. Yard `i` measures `widths[i]` by `heights[i]` metres, both whole numbers.

Each yard is paved with identical square tiles whose side is a whole number of metres. The tiles must cover the yard exactly: no gaps, no overlaps, and no tile may be cut. Bigger tiles mean fewer joints, so the mason always picks the largest side that works.

For every yard, report two numbers: the side of the largest tile that paves it exactly, and how many of those tiles the yard needs.

Return one `[side, tiles]` pair per yard, in the order the yards are given. The tile count can be far larger than a 32-bit integer holds.

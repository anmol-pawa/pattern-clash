## Hint 1

There are only three possible values. While you walk the row, which part of it is already settled, and which part have you not looked at yet?

## Hint 2

Keep three markers: `low` (where the next 0 goes), `high` (where the next 2 goes) and `mid` (the beacon you are reading). Everything before `low` is 0, everything between `low` and `mid` is 1, everything after `high` is 2, and the window from `mid` to `high` is unread.

## Hint 3

Read `beacons[mid]`. A 0 swaps with `low` and both move on. A 1 just moves `mid` on. A 2 swaps with `high` and only `high` moves back, because the beacon that came in from the back has not been read yet. Stop when `mid` passes `high`.

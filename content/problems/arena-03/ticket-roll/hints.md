## Hint 1

There are two jobs: decide whether the roll ever goes down, then fold the reprints. For the first job, which pairs of tickets do you actually need to compare?

## Hint 2

Neighbours are enough: if every ticket is at least the one before it, the whole roll never goes down. Once the roll is known to be in order, every copy of a number sits right next to the first copy. So when you meet a number, what is the only kept number it could repeat?

## Hint 3

Audit with one loop over `i = 1..n−1`, clearing `tickets` and returning at the first `tickets[i] < tickets[i − 1]`. Then keep a write index starting at 1, walk a read index from 1, and copy `tickets[read]` to `tickets[write++]` whenever it differs from `tickets[write − 1]`. Finish with `tickets.resize(write)`.

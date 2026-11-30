## Hint 1

Both answers depend only on how many times each gate appears. If you knew every gate's count, how hard would the rest be?

## Hint 2

Count each gate once, in a single pass, and keep the counts somewhere you can look them up by id. Ids can be negative or as large as a billion, so a plain array indexed by id will not do.

## Hint 3

Count into an `unordered_map<int, int>`. Then walk its (id, count) pairs once, keeping the best busiest and quietest so far. Seed the counts so that any real count beats them (0 for the busiest, `INT_MAX` for the quietest), and on equal counts keep the smaller id, because the map iterates in no useful order.

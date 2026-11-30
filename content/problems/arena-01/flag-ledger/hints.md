## Hint 1

The log never changes between questions. What are you recomputing every time a question arrives?

## Hint 2

Count every flag once, in one pass over the log, and keep the counts somewhere you can look them up by flag. Flags can be negative or as large as a billion, so a plain array indexed by flag will not do.

## Hint 3

Count into an `unordered_map<int, int>`, then answer each question with `find`: the count if the flag is there, 0 if it is not. `find` only reads, so a missing flag is not added to the table and a repeated question reads the same count again.

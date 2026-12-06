# Ticket Roll

A ferry office prints boarding tickets onto one long paper roll, and `tickets` lists the numbers on it from the start of the roll to the end. The printer only counts upward: when a ticket jams, it reprints the same number straight away, so a number can repeat in a row, but it should never be followed by a smaller one.

Audit the roll. If any number is smaller than the number right before it, someone has spliced the roll: void it by leaving `tickets` empty. Otherwise shrink `tickets` in place so that each number appears exactly once, still in order.

The office has no room for a second roll: use only a constant amount of extra memory.

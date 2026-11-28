## Hint 1

Fix one position. Its value alone decides exactly which other value would finish the pair. Name that value.

## Hint 2

Checking every earlier value for that partner is a second loop. What structure answers "have I already seen this value, and where?" in constant time?

## Hint 3

Walk left to right with a map from value to position. Look up the partner first, and only then record the current value, so a value never pairs with itself.

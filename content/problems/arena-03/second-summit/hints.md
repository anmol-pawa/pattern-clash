## Hint 1

Only two heights decide the answer: the highest one and the tallest one strictly below it. What is the least you must remember after reading the first few entries?

## Hint 2

Keep two running values, the top so far and the silver so far. A new height can beat the top, sit strictly between the two, or be no help. What should happen to the old top when a new height beats it? And what should a height equal to the top do?

## Hint 3

Start the top at `peaks[0]` and the silver at `-1`. For each later height: if it beats the top, move the old top into silver and take the new height as the top; otherwise, if it is strictly below the top and above silver, it becomes silver. Return silver.

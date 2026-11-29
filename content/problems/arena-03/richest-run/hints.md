## Hint 1

Checking every first day and every last day is correct but slow. Instead, walk the days once and ask, for each day, about the best run that ends exactly on it.

## Hint 2

The best run ending today either is today alone, or is today added to the best run ending yesterday. Which of the two is larger depends only on whether yesterday's run total is negative.

## Hint 3

Keep two 64-bit totals: the best run ending at the current day, and the best run seen anywhere. Seed the second from the first day, not from 0, so an all-loss ledger still reports a real run. Update both on every day.

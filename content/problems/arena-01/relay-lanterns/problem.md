# Relay Lanterns

A night relay has `n` runners, numbered `1` to `n`. Runner `k` carries `k` lanterns, so runner 1 carries one, runner 2 carries two, and so on. Before the race the organiser needs two numbers: how many lanterns the whole relay carries, and how many different orders the `n` runners could start in. The second number grows very fast, so report it modulo `1,000,000,007`.

Return both numbers as a list: the lantern total first, then the number of starting orders modulo `1,000,000,007`.

This battle drills the two shapes of recursion. Build the lantern total by carrying a running total down through the calls as an argument, and build the number of orders by having each call return its own answer, made from the answer for one runner fewer.

## Hint 1

Picture a function that handles one step and then asks a copy of itself to handle the rest of the stair. What should it do when the step number is already past the top?

## Hint 2

Write `climb(step)`: if `step > n`, return. Otherwise call the step, then call `climb(step + 1)`. Starting with `climb(1)` gives `1, 2, …, n`. Inside a member function, a `function<void(int)>` lambda that captures by reference can call itself.

## Hint 3

Every call is still waiting on the stack while the calls above it run, and they finish top first. Anything you record *after* `climb(step + 1)` returns is therefore recorded in the order `n, n − 1, …, 1`. One recursion fills both lists: push to the climb before the inner call and to the descent after it.

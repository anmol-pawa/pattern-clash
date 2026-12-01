## Intuition

A stair of `n` steps is one step followed by a shorter stair, so a function that handles one step can hand the rest to a copy of itself. Every call stays open on the stack until the calls above it finish. That gives each call two moments: before it hands the stair on, when the calls are opening from the bottom up, and after the inner call returns, when they close from the top down. Recording the step at the first moment builds the climb; recording it at the second builds the descent. One recursion fills both lists.

## Brute force

Recurse only for the climb, and build the descent by inserting each step at the front of its list as it is reached. The order comes out right, because each new step goes before every smaller one, but every front insert shifts all the calls already listed: the `k`-th step moves `k − 1` of them, about `n² / 2` moves for the whole stair.

## Optimal

1. Make two empty lists, `up` and `down`, and reserve `n` slots in each.
2. Define `climb(step)`: if `step > n`, return. Otherwise push `step` onto `up`, call `climb(step + 1)`, then push `step` onto `down`.
3. Call `climb(1)` and return `{up, down}`.

Inside a `class Solution` member function, the recursion is a `function<void(int)>` lambda that captures by reference, so it can see both lists and call itself.

## Proof sketch

By induction on the number of steps left: a call `climb(s)` with `s ≤ n` pushes `s, s + 1, …, n` onto `up` and `n, n − 1, …, s` onto `down`. For `s = n + 1` the call returns at once and pushes nothing, which matches both empty ranges. For `s ≤ n` the call pushes `s` onto `up`, then the inner call pushes `s + 1, …, n` onto `up` and `n, …, s + 1` onto `down` by the induction hypothesis, and only then does this call push `s` onto `down`. Taking `s = 1` gives exactly the climb and the descent, each with `n` calls.

## Complexity

There are `n + 1` calls, each doing at most two `O(1)` pushes, so the time is **O(n)**. The calls nest `n + 1` frames deep before the first one returns, so the extra space is **O(n)** for the stack, beyond the two output lists. At `n = 2,000` that is 2,001 frames, comfortably inside a normal stack.

## Pitfalls

- Stopping at `step >= n` (or `step == n`) returns before step `n` is called, and a one-step stair produces two empty lists.
- Starting with `climb(0)` calls a ground floor that is not a step.
- Recording the descent before the inner call just repeats the climb.
- Capturing by value (`[=]`) gives the lambda const copies of the lists, so `push_back` does not compile; it would also copy `climb` before it is assigned.
- One call per step is fine for 2,000 steps but not for millions: deep recursion can overflow the stack, and a loop is the safe choice there.

## Follow-ups

- `10⁶` steps: two loops (or a loop and a reverse) need no stack.
- Counting down with its own recursion: start at `n`, record before the call for `k − 1`, stop at `0`.
- Calling every third step but always the top: step by three and make `n` the last call when the next jump would overshoot.

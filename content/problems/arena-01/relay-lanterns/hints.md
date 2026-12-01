## Hint 1

Both numbers for `n` runners come from the numbers for `n − 1` runners plus one more runner. What should the answer be when there are no runners left to handle?

## Hint 2

For the lanterns, write `carry(runner, total)`: when `runner` is `0`, the total is complete, so store it; otherwise call `carry(runner − 1, total + runner)`. For the orders, write `orders(k)`: no runners can start in exactly one order, and `k` runners can start in `k × orders(k − 1)` orders.

## Hint 3

The orders pass `10⁹` long before 2,000 runners, so take the remainder after every multiplication. Multiply in `long long`: the remainder can be close to `10⁹` and `k` up to 2,000, which does not fit in 32 bits. Inside a member function, `function<…>` lambdas that capture by reference can call themselves.

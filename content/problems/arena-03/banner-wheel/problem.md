# Banner Wheel

At the harbour fair, a wheel carries `n` painted banners in a ring. `banners` lists them as a visitor at the front gate sees them: `banners[0]` hangs at the gate, and the rest follow around the ring.

The operator cranks the wheel `turns` times. Each turn moves every banner one slot towards the front, and the banner at the gate swings round to the last slot. The crank counter is never reset, so `turns` can be enormous.

Rewrite `banners` in place so it lists the banners as the gate sees them after all the turns. The operator's booth has no room for a second wheel: use only a constant amount of extra memory.

# Stair Herald

A watchtower has a spiral stair of `n` steps, numbered `1` at the bottom to `n` at the top. Each evening a herald climbs it and calls out the number of every step as their foot lands on it. At the top they turn around and walk back down, calling every step again as they leave it, so the top step is called first on the way down.

Return two call lists: the calls made on the way up, then the calls made on the way down. Each list holds exactly `n` calls.

This battle drills recursion: think of each step as one call that hands the rest of the stair to the next call. A plain loop also passes the tests, but the Build stage asks you to write the recursive version, where the only difference between the two lists is whether a step is called before or after the inner call.

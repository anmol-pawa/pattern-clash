# Night Regatta

Lantern boats set off from the jetty one at a time, in list order, for a river race so long that nobody ever drops out. Each boat keeps a fixed pace for the whole night: boat `i` needs `times[i]` minutes per kilometre, so a smaller number is a faster boat.

Because the river is so long, a boat that left later and is strictly faster always catches and passes every slower boat that left before it. Two boats with the same pace stay apart forever and never pass.

Return how many passings happen during the night. The fleet can be large and in any order, so the count can be far bigger than two billion.

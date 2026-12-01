# Moss Rings

A gardener grows moss in rings around a stone. Ring `0` is the bare stone, with no tufts. Ring `1` has a single tuft. Every ring after that holds exactly as many tufts as the two rings just inside it put together, so ring `2` has `1`, ring `3` has `2`, ring `4` has `3`, and so on.

Given `n`, return the number of tufts on ring `n`. The counts grow very fast, so report the count modulo `1,000,000,007`.

This battle drills multiple recursion: one call that makes two smaller calls. The plain version is correct but recounts the same inner rings again and again. Keep a memo of every ring you have already worked out, so that each ring is counted only once.

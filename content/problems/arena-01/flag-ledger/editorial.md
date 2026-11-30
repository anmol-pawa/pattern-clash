## Intuition

Every question asks the same thing of the same log: how many times does this value appear? Answering from scratch repeats the same reading of the log q times. Reading the log once and writing every flag's count into a table turns each later question into a single lookup. This is the idea behind an index: pay once to organise the data, and every read after that is cheap.

## Brute force

For every question, walk the whole log and count the matches. It is correct and needs no extra memory, but each of the `q` questions costs a full scan of `n`, so the total is `n · q` comparisons: `10¹⁰` when both are `100,000`.

## Optimal

1. Count: one pass over the log does `++count[f]` in an `unordered_map<int, int>`. A map is needed because flags span ±10⁹.
2. Answer: for each question `q`, `find` it in the map. If it is there, the answer is its count; if not, the answer is 0.
3. Return the answers in the order of the questions.

## Proof sketch

After step 1, `count[f]` equals the number of sightings of `f` for every flag in the log, and the map holds no other keys. Step 2 never changes the map, because `find` only reads. So each question either reads that exact count, or finds no key and answers 0, which is right because a flag missing from the map was never sighted. A repeated question reads the same unchanged entry.

## Complexity

Counting is `n` average O(1) updates and answering is `q` average O(1) lookups: **O(n + q) average time.** The map holds at most `n` distinct flags: **O(n) extra space**, plus the `q` answers the caller asked for. Counts never exceed `n = 100,000`, so `int` is safe.

## Pitfalls

- Keeping a set of seen flags instead of counts. Every seen flag then answers 1.
- Reading with `count[q]`. It gives 0 for a missing flag, but it also inserts that flag, so a batch of misses grows the table by one entry each.
- Erasing a flag once it has been answered. The next question about the same flag answers 0.
- Indexing a vector by flag. Negative flags and a range of 2 × 10⁹ rule it out.

## Follow-ups

- Flags limited to `0..1000`: an array of counters, with no hashing at all.
- Sightings and questions arriving mixed together: keep one live map, increment on a sighting and look up on a question.
- Questions about a range of flags `[lo, hi]`: a hash map cannot answer ranges, so sort the log and use `upper_bound(hi)` minus `lower_bound(lo)`.

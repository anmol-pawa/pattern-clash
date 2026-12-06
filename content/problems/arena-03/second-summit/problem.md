# Second Summit

A hiking club logs every summit its members reach as one integer in `peaks`: the height in metres above base camp. The club hands a silver pin to the second-highest distinct height in the log.

Return that height. Equal heights share a place, so if the highest height appears three times, the silver height is the tallest one strictly below it. If every logged height is the same (a log with one entry included), there is no silver height: return `-1`.

Solve it without sorting: one walk over the log is enough.

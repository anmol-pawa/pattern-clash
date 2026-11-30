# Flag Ledger

A harbour master writes down the flag number of every ship that enters the harbour, in the order they arrive, in the array `sightings`. Later the port office sends a batch of questions, the array `queries`: for each flag number in it, how many ships flew that flag?

Return an array with one answer per question, in the same order as `queries`. A flag that never entered the harbour has the answer 0. The same flag can be asked about more than once, and every copy of the question gets the full count.

Flag numbers can be negative. Both arrays hold at least one value. The log is long and so is the batch of questions, so a plan that reads the whole log again for every question is too slow.

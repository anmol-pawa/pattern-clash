# Drift Shelf

A library shelf holds `n` books, each with a different catalogue number. They belong in increasing order from left to right, but a dusting crew put them back carelessly: every book ended up at most `k` slots from the slot it belongs in.

The only move the librarian trusts is lifting two neighbouring books and swapping them. Return the fewest neighbour swaps that put the whole shelf in order.

The shelf can be long, but the drift is small. This battle drills the three elementary sorts side by side: which one does the least work when the input is already nearly in order, and why does that one's work equal the answer?

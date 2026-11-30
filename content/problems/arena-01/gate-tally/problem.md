# Gate Tally

A walled town counts traffic at its gates. Every time someone passes through, the gate's id number is appended to the array `passes`. At the end of the day the warden wants two ids: the busiest gate (the id that appears most often) and the quietest gate (the id that appears least often, counting only gates that appear at least once).

Return them as `[busiest, quietest]`. When several gates share the top count, report the smallest id among them; the same rule breaks ties for the quietest.

Gate ids can be negative, and the array holds at least one pass. With a single distinct id, that id is both the busiest and the quietest.

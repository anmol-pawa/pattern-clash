class Solution {
public:
    void ticketRoll(vector<int>& tickets) {
        const int n = (int)tickets.size();
        // Audit: a roll never goes down exactly when every adjacent pair is in order. Equal neighbours are reprints.
        for (int i = 1; i < n; ++i) {
            if (tickets[i] < tickets[i - 1]) { tickets.clear(); return; }  // tampered: the roll is voided
        }
        // Invariant: tickets[0..write-1] holds each distinct number of tickets[0..read-1] once, in order, so
        // tickets[write-1] is the newest number kept. write never passes read, so a copy only lands on a read slot.
        int write = 1;
        for (int read = 1; read < n; ++read) {
            if (tickets[read] != tickets[write - 1]) tickets[write++] = tickets[read];
        }
        tickets.resize(write);  // positions from write onward hold stale copies
    }
};

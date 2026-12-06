// Bug: the audit treats an equal neighbour as tampering, so every roll with a reprint is voided.
class Solution {
public:
    void ticketRoll(vector<int>& tickets) {
        const int n = (int)tickets.size();
        for (int i = 1; i < n; ++i) {
            if (tickets[i] <= tickets[i - 1]) { tickets.clear(); return; }
        }
        int write = 1;
        for (int read = 1; read < n; ++read) {
            if (tickets[read] != tickets[write - 1]) tickets[write++] = tickets[read];
        }
        tickets.resize(write);
    }
};

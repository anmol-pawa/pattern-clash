// Bug: the audit stops one pair early, so a number that goes down in the very last slot is never caught.
class Solution {
public:
    void ticketRoll(vector<int>& tickets) {
        const int n = (int)tickets.size();
        for (int i = 1; i < n - 1; ++i) {
            if (tickets[i] < tickets[i - 1]) { tickets.clear(); return; }
        }
        int write = 1;
        for (int read = 1; read < n; ++read) {
            if (tickets[read] != tickets[write - 1]) tickets[write++] = tickets[read];
        }
        tickets.resize(write);
    }
};

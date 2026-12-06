// Bug: the distinct numbers are packed to the front, but the roll is never shortened, so stale copies stay behind.
class Solution {
public:
    void ticketRoll(vector<int>& tickets) {
        const int n = (int)tickets.size();
        for (int i = 1; i < n; ++i) {
            if (tickets[i] < tickets[i - 1]) { tickets.clear(); return; }
        }
        int write = 1;
        for (int read = 1; read < n; ++read) {
            if (tickets[read] != tickets[write - 1]) tickets[write++] = tickets[read];
        }
    }
};

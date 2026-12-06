// Bug (speed): every reprint is erased on the spot, and each erase shifts the whole rest of the roll left.
// A roll of 200,000 copies of one number costs about n²/2 element moves.
class Solution {
public:
    void ticketRoll(vector<int>& tickets) {
        const int n = (int)tickets.size();
        for (int i = 1; i < n; ++i) {
            if (tickets[i] < tickets[i - 1]) { tickets.clear(); return; }
        }
        for (size_t i = 1; i < tickets.size();) {
            if (tickets[i] == tickets[i - 1]) tickets.erase(tickets.begin() + i);
            else ++i;
        }
    }
};

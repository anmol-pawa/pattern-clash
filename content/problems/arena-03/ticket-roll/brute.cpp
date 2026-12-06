class Solution {
public:
    void ticketRoll(vector<int>& tickets) {
        // Audit by comparison with a sorted copy, then dedupe through an ordered set: O(n log n) time, O(n) space.
        vector<int> ordered(tickets.begin(), tickets.end());
        sort(ordered.begin(), ordered.end());
        if (ordered != tickets) {
            tickets.clear();  // some number went down
            return;
        }
        const set<int> distinct(tickets.begin(), tickets.end());
        tickets.assign(distinct.begin(), distinct.end());
    }
};

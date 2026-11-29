class Solution {
public:
    long long richestRun(vector<int>& ledger) {
        // Try every first day i, extend the last day j one step at a time, and keep the best running total seen.
        const int n = (int)ledger.size();
        long long best = ledger[0];
        for (int i = 0; i < n; ++i) {
            long long sum = 0;
            for (int j = i; j < n; ++j) {
                sum += ledger[j];
                best = max(best, sum);
            }
        }
        return best;
    }
};

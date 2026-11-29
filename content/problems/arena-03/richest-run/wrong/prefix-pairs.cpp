// Correct answers, wrong growth: builds prefix totals, then checks every (start, end) pair. Prefix sums make each
// run total O(1), but there are about n^2 / 2 pairs.
class Solution {
public:
    long long richestRun(vector<int>& ledger) {
        const int n = (int)ledger.size();
        vector<long long> prefix(n + 1, 0);
        for (int i = 0; i < n; ++i) prefix[i + 1] = prefix[i] + ledger[i];
        long long best = ledger[0];
        for (int i = 0; i < n; ++i) {
            for (int j = i + 1; j <= n; ++j) best = max(best, prefix[j] - prefix[i]);
        }
        return best;
    }
};

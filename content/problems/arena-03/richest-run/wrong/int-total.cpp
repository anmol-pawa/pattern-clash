// Bug: the right idea with 32-bit totals. Three days of 10^9 already sum past INT_MAX, so long winning runs
// overflow and report garbage. The overflow is deliberate: it is signed-int UB, and with g++ and clang it wraps to a
// wrong total on the 3 × 10^9 edge row and the gain-heavy rows, which is what content:verify checks.
class Solution {
public:
    long long richestRun(vector<int>& ledger) {
        int best = ledger[0], run = 0;
        for (const auto& day : ledger) {
            run = max(run + day, day);
            best = max(best, run);
        }
        return best;
    }
};

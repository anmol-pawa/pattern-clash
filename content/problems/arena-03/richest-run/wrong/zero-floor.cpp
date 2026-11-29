// Bug: starts the best total at 0, as if an empty run were allowed. A ledger where every day is a loss reports 0,
// a total no run of one or more days can reach.
class Solution {
public:
    long long richestRun(vector<int>& ledger) {
        long long best = 0, run = 0;
        for (const auto& day : ledger) {
            run = max(run + day, (long long)day);
            best = max(best, run);
        }
        return best;
    }
};

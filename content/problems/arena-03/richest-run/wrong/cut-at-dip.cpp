// Bug: restarts the run at every losing day instead of only when the run's own total turns negative. A small dip
// between two big gains splits a run that should be kept whole: [5, -1, 5] reports 5 instead of 9.
class Solution {
public:
    long long richestRun(vector<int>& ledger) {
        long long best = ledger[0], run = 0;
        for (const auto& day : ledger) {
            if (day < 0) {
                run = 0;
                best = max(best, (long long)day);
            } else {
                run += day;
                best = max(best, run);
            }
        }
        return best;
    }
};

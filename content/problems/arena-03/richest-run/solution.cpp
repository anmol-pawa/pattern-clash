class Solution {
public:
    long long richestRun(vector<int>& ledger) {
        // Invariant: after reading day d, run is the largest total of a run that ends exactly at day d, and best
        // is the largest total of any run inside days 0..d. Seeding best from a real day keeps an all-loss ledger
        // correct; long long holds totals up to 10^14.
        long long best = ledger[0];
        long long run = 0;
        for (const auto& day : ledger) {
            // A run ending today either carries yesterday's run on or starts fresh today, whichever is larger.
            run = max(run + day, (long long)day);
            best = max(best, run);
        }
        return best;
    }
};

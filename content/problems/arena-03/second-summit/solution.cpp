class Solution {
public:
    int secondSummit(vector<int>& peaks) {
        // Invariant after visiting peaks[0..i]: best is the highest height seen, silver is the highest height seen
        // that is strictly below best, or -1 if none. Heights are never negative, so -1 can only mean "none".
        int best = peaks[0];
        int silver = -1;
        for (int i = 1; i < (int)peaks.size(); ++i) {
            const int h = peaks[i];
            if (h > best) {
                silver = best;  // the old top drops to second place
                best = h;
            } else if (h < best && h > silver) {
                silver = h;  // strictly below the top: a tie with best never counts
            }
        }
        return silver;
    }
};

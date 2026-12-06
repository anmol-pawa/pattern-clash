// Correct answers, wrong growth: for each height, scans the whole log for the heights above it. It may stop early
// once two different taller heights show up, but on a log of equal heights nobody is ever above anybody, so every one
// of the n candidates scans all n entries.
class Solution {
public:
    int secondSummit(vector<int>& peaks) {
        const int n = (int)peaks.size();
        int silver = -1;
        for (int i = 0; i < n; ++i) {
            bool seenTaller = false, twoTaller = false;
            int taller = 0;
            for (int j = 0; j < n && !twoTaller; ++j) {
                if (peaks[j] <= peaks[i]) continue;
                if (!seenTaller) {
                    seenTaller = true;
                    taller = peaks[j];
                } else if (peaks[j] != taller) {
                    twoTaller = true;
                }
            }
            // Exactly one distinct height above peaks[i]: it sits in second place.
            if (seenTaller && !twoTaller && peaks[i] > silver) silver = peaks[i];
        }
        return silver;
    }
};

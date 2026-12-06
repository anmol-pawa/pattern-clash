// Bug: the second branch accepts a height equal to the top, so a repeated highest height takes the silver place too.
class Solution {
public:
    int secondSummit(vector<int>& peaks) {
        int best = peaks[0];
        int silver = -1;
        for (int i = 1; i < (int)peaks.size(); ++i) {
            const int h = peaks[i];
            if (h > best) {
                silver = best;
                best = h;
            } else if (h > silver) {
                silver = h;
            }
        }
        return silver;
    }
};

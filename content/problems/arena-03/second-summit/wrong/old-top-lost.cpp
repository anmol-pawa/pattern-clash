// Bug: a new highest height replaces best, but the old top is thrown away instead of dropping to second place.
// On a rising log silver is never set.
class Solution {
public:
    int secondSummit(vector<int>& peaks) {
        int best = peaks[0];
        int silver = -1;
        for (int i = 1; i < (int)peaks.size(); ++i) {
            const int h = peaks[i];
            if (h > best) {
                best = h;
            } else if (h < best && h > silver) {
                silver = h;
            }
        }
        return silver;
    }
};

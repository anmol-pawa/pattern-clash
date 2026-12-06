// Bug: seeds silver with the first height as well. When peaks[0] is the highest, silver starts at the top and
// nothing strictly below the top can ever beat it.
class Solution {
public:
    int secondSummit(vector<int>& peaks) {
        int best = peaks[0];
        int silver = peaks[0];
        for (int i = 1; i < (int)peaks.size(); ++i) {
            const int h = peaks[i];
            if (h > best) {
                silver = best;
                best = h;
            } else if (h < best && h > silver) {
                silver = h;
            }
        }
        return silver == best ? -1 : silver;
    }
};

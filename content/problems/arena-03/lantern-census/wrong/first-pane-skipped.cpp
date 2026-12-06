// Bug: the glass fold starts at index 1, so the first pane on the slip is never counted.
class Solution {
public:
    vector<int> lanternCensus(const vector<int>& lit, const vector<int>& panes) {
        int dark = static_cast<int>(lit.size());
        for (size_t i = 0; i < lit.size(); ++i) dark ^= static_cast<int>(i) ^ lit[i];
        int stray = 0;
        for (size_t i = 1; i < panes.size(); ++i) stray ^= panes[i];
        return {dark, stray};
    }
};

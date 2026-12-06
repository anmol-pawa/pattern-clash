// Bug: the fold starts at 0 instead of n, so slot n is never paired and every dark answer is off by XOR with n.
class Solution {
public:
    vector<int> lanternCensus(const vector<int>& lit, const vector<int>& panes) {
        int dark = 0;
        for (size_t i = 0; i < lit.size(); ++i) dark ^= static_cast<int>(i) ^ lit[i];
        int stray = 0;
        for (const auto& pane : panes) stray ^= pane;
        return {dark, stray};
    }
};

class Solution {
public:
    vector<int> lanternCensus(const vector<int>& lit, const vector<int>& panes) {
        // XOR cancels pairs: x ^ x == 0, x ^ 0 == x, and the order of the folds does not matter.
        // Street: pair every slot number 0..n with every burning lantern; only the dark number is left unpaired.
        int dark = static_cast<int>(lit.size());  // slot n has no index in lit, so it seeds the fold
        for (size_t i = 0; i < lit.size(); ++i) dark ^= static_cast<int>(i) ^ lit[i];
        // Glass: every partnered code meets its twin and cancels; the stray survives.
        int stray = 0;
        for (const auto& pane : panes) stray ^= pane;
        return {dark, stray};
    }
};

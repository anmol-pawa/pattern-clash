// Bug: after sorting, when every checked pair matches the stray is the LAST code, but this returns the first.
class Solution {
public:
    vector<int> lanternCensus(const vector<int>& lit, const vector<int>& panes) {
        int dark = static_cast<int>(lit.size());
        for (size_t i = 0; i < lit.size(); ++i) dark ^= static_cast<int>(i) ^ lit[i];
        vector<int> glass(panes);
        sort(glass.begin(), glass.end());
        int stray = glass.front();
        for (size_t i = 0; i + 1 < glass.size(); i += 2) {
            if (glass[i] != glass[i + 1]) { stray = glass[i]; break; }
        }
        return {dark, stray};
    }
};

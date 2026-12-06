// Bug (speed): every lantern number is searched for in the whole list, and every pane is counted against the whole
// slip. Correct, but about 2 * 10^10 steps at n = 200,000.
class Solution {
public:
    vector<int> lanternCensus(const vector<int>& lit, const vector<int>& panes) {
        int dark = 0;
        for (int v = 0; v <= static_cast<int>(lit.size()); ++v) {
            if (find(lit.begin(), lit.end(), v) == lit.end()) { dark = v; break; }
        }
        int stray = 0;
        for (const auto& pane : panes) {
            if (count(panes.begin(), panes.end(), pane) == 1) { stray = pane; break; }
        }
        return {dark, stray};
    }
};

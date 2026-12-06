class Solution {
public:
    vector<int> lanternCensus(const vector<int>& lit, const vector<int>& panes) {
        // Sort copies and read the gap: O(n log n + m log m) time, O(n + m) extra space.
        vector<int> on(lit);
        sort(on.begin(), on.end());
        int dark = static_cast<int>(on.size());  // no gap before the end means lantern n is the dark one
        for (size_t i = 0; i < on.size(); ++i) {
            if (on[i] != static_cast<int>(i)) { dark = static_cast<int>(i); break; }
        }
        vector<int> glass(panes);
        sort(glass.begin(), glass.end());
        int stray = glass.back();  // every pair matched, so the stray is the last code
        for (size_t i = 0; i + 1 < glass.size(); i += 2) {
            if (glass[i] != glass[i + 1]) { stray = glass[i]; break; }
        }
        return {dark, stray};
    }
};

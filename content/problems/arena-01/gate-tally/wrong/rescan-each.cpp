// Correct answers, but recounts each id with a full scan of the log: O(n²) on 100,000 passes.
class Solution {
public:
    vector<int> gateTally(vector<int>& passes) {
        const int n = (int)passes.size();
        int busy = 0, busyCount = 0;
        int quiet = 0, quietCount = INT_MAX;
        for (int i = 0; i < n; ++i) {
            const int id = passes[i];
            const int c = (int)count(passes.begin(), passes.end(), id);
            if (c > busyCount || (c == busyCount && id < busy)) { busy = id; busyCount = c; }
            if (c < quietCount || (c == quietCount && id < quiet)) { quiet = id; quietCount = c; }
        }
        return {busy, quiet};
    }
};

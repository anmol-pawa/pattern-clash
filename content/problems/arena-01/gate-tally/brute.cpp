class Solution {
public:
    vector<int> gateTally(vector<int>& passes) {
        // Recount every id from scratch by scanning the whole array: O(n²), but obviously correct.
        const int n = (int)passes.size();
        int busy = passes[0], busyCount = -1;
        int quiet = passes[0], quietCount = n + 1;
        for (int i = 0; i < n; ++i) {
            int c = 0;
            for (int j = 0; j < n; ++j) c += (passes[j] == passes[i]);
            const int id = passes[i];
            if (c > busyCount || (c == busyCount && id < busy)) { busy = id; busyCount = c; }
            if (c < quietCount || (c == quietCount && id < quiet)) { quiet = id; quietCount = c; }
        }
        return {busy, quiet};
    }
};

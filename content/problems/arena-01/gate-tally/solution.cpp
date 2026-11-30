class Solution {
public:
    vector<int> gateTally(vector<int>& passes) {
        // Pass 1: count every id. Average O(1) per update, so the tally costs O(n).
        unordered_map<int, int> count;
        count.reserve(passes.size());
        for (const auto& g : passes) ++count[g];

        // Pass 2 over the distinct ids. Every real count is at least 1, so busyCount = 0 and
        // quietCount = INT_MAX are beaten by the first entry; the ids themselves are never compared to a made-up 0.
        int busy = 0, busyCount = 0;
        int quiet = 0, quietCount = INT_MAX;
        for (const auto& [id, c] : count) {
            // Ties go to the smaller id, whatever order the map happens to iterate in.
            if (c > busyCount || (c == busyCount && id < busy)) { busy = id; busyCount = c; }
            if (c < quietCount || (c == quietCount && id < quiet)) { quiet = id; quietCount = c; }
        }
        return {busy, quiet};
    }
};

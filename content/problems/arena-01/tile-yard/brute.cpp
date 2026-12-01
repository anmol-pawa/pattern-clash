class Solution {
public:
    vector<vector<long long>> tileYard(vector<int>& widths, vector<int>& heights) {
        vector<vector<long long>> plans;
        plans.reserve(widths.size());
        for (size_t i = 0; i < widths.size(); ++i) {
            const int w = widths[i];
            const int h = heights[i];
            // Try every side from the shorter wall down; the first one that divides both walls is the largest.
            // Correct, but O(min(w, h)) per yard: a billion tries for a 10^9 by 10^9 - 1 yard.
            int side = min(w, h);
            while (w % side != 0 || h % side != 0) --side;
            plans.push_back({side, static_cast<long long>(w / side) * (h / side)});
        }
        return plans;
    }
};

// Bug: the tile count is multiplied in int, so a large yard with a small tile overflows (50,000 by 49,999 needs
// 2,499,950,000 tiles, more than INT_MAX).
class Solution {
public:
    vector<vector<long long>> tileYard(vector<int>& widths, vector<int>& heights) {
        vector<vector<long long>> plans;
        plans.reserve(widths.size());
        for (size_t i = 0; i < widths.size(); ++i) {
            int a = widths[i];
            int b = heights[i];
            while (b != 0) {
                const int r = a % b;
                a = b;
                b = r;
            }
            const int side = a;
            const unsigned across = static_cast<unsigned>(widths[i] / side);
            const unsigned down = static_cast<unsigned>(heights[i] / side);
            const int tiles = static_cast<int>(across * down);  // wraps past 2^31 - 1
            plans.push_back({side, tiles});
        }
        return plans;
    }
};

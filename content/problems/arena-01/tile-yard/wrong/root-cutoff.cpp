// Bug: borrows the "divisors come in pairs up to the square root" trick, but only keeps the small half of each pair,
// so a common divisor above sqrt(min(w, h)) is never tried: 12 by 18 gets side 3 instead of 6.
class Solution {
public:
    vector<vector<long long>> tileYard(vector<int>& widths, vector<int>& heights) {
        vector<vector<long long>> plans;
        plans.reserve(widths.size());
        for (size_t i = 0; i < widths.size(); ++i) {
            const int w = widths[i];
            const int h = heights[i];
            int side = 1;
            for (long long d = 1; d * d <= min(w, h); ++d) {
                if (w % d == 0 && h % d == 0) side = static_cast<int>(d);
            }
            plans.push_back({side, static_cast<long long>(w / side) * (h / side)});
        }
        return plans;
    }
};

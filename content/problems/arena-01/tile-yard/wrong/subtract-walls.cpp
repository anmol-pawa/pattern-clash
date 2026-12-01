// Correct but too slow: Euclid by repeated subtraction. A 1,000,000,000 by 3 yard subtracts 3 about 333 million
// times, where the remainder step jumps there at once.
class Solution {
public:
    vector<vector<long long>> tileYard(vector<int>& widths, vector<int>& heights) {
        vector<vector<long long>> plans;
        plans.reserve(widths.size());
        for (size_t i = 0; i < widths.size(); ++i) {
            int a = widths[i];
            int b = heights[i];
            while (a != b) {
                if (a > b) a -= b;
                else b -= a;
            }
            const int side = a;
            plans.push_back({side, static_cast<long long>(widths[i] / side) * (heights[i] / side)});
        }
        return plans;
    }
};

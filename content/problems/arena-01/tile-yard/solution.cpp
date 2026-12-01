class Solution {
public:
    vector<vector<long long>> tileYard(vector<int>& widths, vector<int>& heights) {
        vector<vector<long long>> plans;
        plans.reserve(widths.size());
        for (size_t i = 0; i < widths.size(); ++i) {
            // Euclid: gcd(a, b) = gcd(b, a % b), because every common divisor of a and b also divides a % b, and
            // back. Invariant: gcd(a, b) never changes. a % b < b, and two steps at least halve a, so this ends
            // after O(log min(w, h)) steps with b == 0 and a holding the gcd.
            int a = widths[i];
            int b = heights[i];
            while (b != 0) {
                const int r = a % b;
                a = b;
                b = r;
            }
            const int side = a;
            // (w / side) * (h / side) can reach about 10^18: multiply in 64 bits, never in int.
            const long long tiles = static_cast<long long>(widths[i] / side) * (heights[i] / side);
            plans.push_back({side, tiles});
        }
        return plans;
    }
};

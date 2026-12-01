class Solution {
public:
    vector<vector<long long>> echoLock(vector<int>& codes) {
        vector<vector<long long>> result;
        for (const int x : codes) {
            int digits = 0;
            int v = x;
            do {
                v /= 10;
                ++digits;
            } while (v > 0);
            // Bug: the second pass reuses v, which the counting loop already divided down to 0, so nothing is summed.
            long long echo = 0;
            for (; v > 0; v /= 10) {
                long long term = 1;
                for (int i = 0; i < digits; ++i) term *= v % 10;
                echo += term;
            }
            result.push_back({echo, echo == x ? 1LL : 0LL});
        }
        return result;
    }
};

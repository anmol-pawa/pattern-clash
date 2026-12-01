class Solution {
public:
    vector<vector<long long>> echoLock(vector<int>& codes) {
        // Bug: the powers and the echo live in int. 9^10 and the echo of 999,999,999 (3,486,784,401) do not fit.
        vector<vector<long long>> result;
        for (const int x : codes) {
            int digits = 0;
            int v = x;
            do {
                v /= 10;
                ++digits;
            } while (v > 0);
            unsigned int echo = 0;  // wraps modulo 2^32 instead of holding the true sum
            for (int rest = x; rest > 0; rest /= 10) {
                unsigned int term = 1;
                for (int i = 0; i < digits; ++i) term *= rest % 10;
                echo += term;
            }
            result.push_back({(long long)(int)echo, (int)echo == x ? 1LL : 0LL});
        }
        return result;
    }
};

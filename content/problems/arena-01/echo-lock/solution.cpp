class Solution {
public:
    vector<vector<long long>> echoLock(vector<int>& codes) {
        // power[d][k] = k^d for every digit k and every length d up to 10. 9^10 = 3,486,784,401 does not fit in int,
        // and an echo can reach about 3.1 * 10^10, so the table and the sums are 64-bit. Built once: 110 products.
        long long power[11][10];
        for (int k = 0; k < 10; ++k) {
            power[0][k] = 1;
            for (int d = 1; d <= 10; ++d) power[d][k] = power[d - 1][k] * k;
        }
        vector<vector<long long>> result;
        result.reserve(codes.size());
        for (const int x : codes) {
            // Pass 1 counts the digits. do-while, so 0 still has one digit.
            int digits = 0;
            int v = x;
            do {
                v /= 10;
                ++digits;
            } while (v > 0);
            // Pass 2 peels the digits again from a fresh copy (pass 1 spent v). Invariant: echo holds the sum of
            // digit^digits over every digit already peeled off.
            long long echo = 0;
            for (int rest = x; rest > 0; rest /= 10) echo += power[digits][rest % 10];
            result.push_back({echo, echo == x ? 1LL : 0LL});
        }
        return result;
    }
};

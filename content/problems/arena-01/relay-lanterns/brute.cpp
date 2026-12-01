class Solution {
public:
    vector<long long> relayLanterns(int n) {
        // Count every lantern one at a time: runner k adds k single lanterns, so about n² / 2 additions in all.
        const long long MOD = 1000000007LL;
        long long lanterns = 0;
        for (int runner = 1; runner <= n; ++runner) {
            for (int lit = 0; lit < runner; ++lit) ++lanterns;
        }
        long long orders = 1;
        for (int k = 2; k <= n; ++k) orders = orders * k % MOD;
        return {lanterns, orders};
    }
};

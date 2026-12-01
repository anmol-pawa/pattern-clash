class Solution {
public:
    int mossRings(int n) {
        // Bug: the memo is checked but never written, so every lookup misses and the recursion stays exponential.
        const int MOD = 1000000007;
        vector<int> memo(n + 1, -1);
        function<int(int)> tufts = [&](int k) -> int {
            if (k <= 1) return k;
            if (memo[k] != -1) return memo[k];
            return (tufts(k - 1) + tufts(k - 2)) % MOD;
        };
        return tufts(n);
    }
};

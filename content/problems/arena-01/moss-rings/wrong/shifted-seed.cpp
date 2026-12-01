class Solution {
public:
    int mossRings(int n) {
        // Bug: the base case gives ring 0 one tuft as well, so every ring is one step ahead of the true count.
        const int MOD = 1000000007;
        vector<int> memo(n + 1, -1);
        function<int(int)> tufts = [&](int k) -> int {
            if (k <= 1) return 1;
            if (memo[k] != -1) return memo[k];
            memo[k] = (tufts(k - 1) + tufts(k - 2)) % MOD;
            return memo[k];
        };
        return tufts(n);
    }
};

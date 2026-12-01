class Solution {
public:
    int mossRings(int n) {
        const int MOD = 1000000007;
        vector<int> memo(n + 1, -1);  // -1 = this ring is not worked out yet
        // Multiple recursion with a memo: each ring is worked out once, then every later request reuses it.
        function<int(int)> tufts = [&](int k) -> int {
            if (k <= 1) return k;  // ring 0 is bare, ring 1 has one tuft
            if (memo[k] != -1) return memo[k];  // already worked out: reuse it
            memo[k] = (tufts(k - 1) + tufts(k - 2)) % MOD;  // both terms are below MOD, so the sum fits in int
            return memo[k];
        };
        return tufts(n);  // the first descent nests n frames, then every other call is answered from the memo
    }
};

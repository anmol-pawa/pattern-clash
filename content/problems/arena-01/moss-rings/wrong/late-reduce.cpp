class Solution {
public:
    int mossRings(int n) {
        // Bug: the counts are kept whole and reduced only at the end. They pass 2^64 at ring 94 and wrap.
        const unsigned long long MOD = 1000000007ULL;
        vector<unsigned long long> memo(n + 1, 0);
        vector<bool> known(n + 1, false);
        function<unsigned long long(int)> tufts = [&](int k) -> unsigned long long {
            if (k <= 1) return k;
            if (known[k]) return memo[k];
            memo[k] = tufts(k - 1) + tufts(k - 2);
            known[k] = true;
            return memo[k];
        };
        return static_cast<int>(tufts(n) % MOD);
    }
};

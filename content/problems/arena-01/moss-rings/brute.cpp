class Solution {
public:
    int mossRings(int n) {
        // Plain multiple recursion: every call asks for both inner rings again, so the same rings are recounted
        // over and over and the number of calls grows like 1.6^n.
        const int MOD = 1000000007;
        function<int(int)> tufts = [&](int k) -> int {
            if (k <= 1) return k;
            return (tufts(k - 1) + tufts(k - 2)) % MOD;
        };
        return tufts(n);
    }
};

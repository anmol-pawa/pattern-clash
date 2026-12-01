class Solution {
public:
    int mossRings(int n) {
        // Bug: correct answers, but no memo. Ring k asks for rings k - 1 and k - 2 from scratch every time, so a
        // ring 3,000 garden needs more calls than there are atoms in the universe.
        const int MOD = 1000000007;
        function<int(int)> tufts = [&](int k) -> int {
            if (k <= 1) return k;
            return (tufts(k - 1) + tufts(k - 2)) % MOD;
        };
        return tufts(n);
    }
};

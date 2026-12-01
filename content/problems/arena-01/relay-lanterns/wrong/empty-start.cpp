class Solution {
public:
    vector<long long> relayLanterns(int n) {
        // Bug: the base case says there are no ways to line up zero runners, so every product collapses to 0.
        const long long MOD = 1000000007LL;
        long long lanterns = 0;
        function<void(int, long long)> carry = [&](int runner, long long total) {
            if (runner == 0) { lanterns = total; return; }
            carry(runner - 1, total + runner);
        };
        carry(n, 0);
        function<long long(int)> orders = [&](int k) -> long long {
            if (k == 0) return 0;
            return k * orders(k - 1) % MOD;
        };
        return {lanterns, orders(n)};
    }
};

class Solution {
public:
    vector<long long> relayLanterns(int n) {
        // Bug: the carry stops at runner 1 and writes the total out before runner 1 adds their lantern.
        const long long MOD = 1000000007LL;
        long long lanterns = 0;
        function<void(int, long long)> carry = [&](int runner, long long total) {
            if (runner == 1) { lanterns = total; return; }
            carry(runner - 1, total + runner);
        };
        carry(n, 0);
        function<long long(int)> orders = [&](int k) -> long long {
            if (k == 0) return 1;
            return k * orders(k - 1) % MOD;
        };
        return {lanterns, orders(n)};
    }
};

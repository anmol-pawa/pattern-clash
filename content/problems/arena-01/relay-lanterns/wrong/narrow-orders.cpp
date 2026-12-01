class Solution {
public:
    vector<long long> relayLanterns(int n) {
        // Bug: the orders are multiplied in 32-bit unsigned arithmetic, so k * rest wraps past 2^32 before the modulo.
        const unsigned MOD = 1000000007u;
        long long lanterns = 0;
        function<void(int, long long)> carry = [&](int runner, long long total) {
            if (runner == 0) { lanterns = total; return; }
            carry(runner - 1, total + runner);
        };
        carry(n, 0);
        function<unsigned(unsigned)> orders = [&](unsigned k) -> unsigned {
            if (k == 0) return 1;
            return k * orders(k - 1) % MOD;
        };
        return {lanterns, static_cast<long long>(orders(n))};
    }
};

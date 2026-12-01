class Solution {
public:
    vector<long long> relayLanterns(int n) {
        const long long MOD = 1000000007LL;
        long long lanterns = 0;
        // Parameterised recursion: the running total travels down as an argument, and the last call writes it out.
        function<void(int, long long)> carry = [&](int runner, long long total) {
            if (runner == 0) { lanterns = total; return; }  // every runner has added their lanterns
            carry(runner - 1, total + runner);
        };
        carry(n, 0);
        // Functional recursion: each call returns its own answer, built from the smaller one as the calls return.
        function<long long(int)> orders = [&](int k) -> long long {
            if (k == 0) return 1;  // exactly one way to line up no runners
            return k * orders(k - 1) % MOD;  // k < 2^11 and the rest < 2^30: the product fits in 64 bits
        };
        return {lanterns, orders(n)};
    }
};

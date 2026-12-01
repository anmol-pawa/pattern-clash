class Solution {
public:
    vector<int> mirrorPlate(int x) {
        // Widen before negating: -x overflows int when x is INT_MIN.
        long long v = x;
        const bool negative = v < 0;
        if (negative) v = -v;
        const long long magnitude = v;

        // Peel the last digit off v and push it onto the end of reversed. Invariant: reversed holds the peeled
        // digits in reverse order and digits counts them. do-while, so 0 still yields one digit.
        int digits = 0;
        long long reversed = 0;  // up to 10 digits: 8,463,847,412 for INT_MIN, which needs 64 bits
        do {
            reversed = reversed * 10 + v % 10;
            v /= 10;
            ++digits;
        } while (v > 0);

        const long long mirrored = negative ? -reversed : reversed;
        const bool fits = mirrored >= INT_MIN && mirrored <= INT_MAX;
        // A minus sign has nothing to match at the other end, so only non-negative readings can read the same.
        const bool same = !negative && reversed == magnitude;
        return {digits, fits ? (int)mirrored : 0, same ? 1 : 0};
    }
};

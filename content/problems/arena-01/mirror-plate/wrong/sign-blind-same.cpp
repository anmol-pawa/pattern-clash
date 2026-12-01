// Bug: compares only the digits, so a negative reading such as -121 is reported as reading the same both ways.
class Solution {
public:
    vector<int> mirrorPlate(int x) {
        long long v = x;
        const bool negative = v < 0;
        if (negative) v = -v;
        const long long magnitude = v;
        int digits = 0;
        long long reversed = 0;
        do {
            reversed = reversed * 10 + v % 10;
            v /= 10;
            ++digits;
        } while (v > 0);
        const long long mirrored = negative ? -reversed : reversed;
        const bool fits = mirrored >= INT_MIN && mirrored <= INT_MAX;
        return {digits, fits ? (int)mirrored : 0, reversed == magnitude ? 1 : 0};
    }
};

// Bug: a while loop never runs for x = 0, so 0 is reported with zero digits.
class Solution {
public:
    vector<int> mirrorPlate(int x) {
        long long v = x;
        const bool negative = v < 0;
        if (negative) v = -v;
        const long long magnitude = v;
        int digits = 0;
        long long reversed = 0;
        while (v > 0) {
            reversed = reversed * 10 + v % 10;
            v /= 10;
            ++digits;
        }
        const long long mirrored = negative ? -reversed : reversed;
        const bool fits = mirrored >= INT_MIN && mirrored <= INT_MAX;
        return {digits, fits ? (int)mirrored : 0, (!negative && reversed == magnitude) ? 1 : 0};
    }
};

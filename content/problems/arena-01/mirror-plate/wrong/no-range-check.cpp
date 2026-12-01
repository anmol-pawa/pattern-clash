// Bug: never checks whether the mirror fits in 32 bits, so a 10-digit mirror is cut down to a meaningless int.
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
        return {digits, static_cast<int>(mirrored), (!negative && reversed == magnitude) ? 1 : 0};
    }
};

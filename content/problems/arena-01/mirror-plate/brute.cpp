class Solution {
public:
    vector<int> mirrorPlate(int x) {
        // Work on the decimal text: obviously correct, but it allocates O(d) characters for d digits.
        const string s = to_string(x);
        const bool negative = s[0] == '-';
        const string d = negative ? s.substr(1) : s;
        const string r(d.rbegin(), d.rend());
        long long value = stoll(r);  // leading zeros of the mirror drop here
        if (negative) value = -value;
        const int mirrored = (value >= INT_MIN && value <= INT_MAX) ? (int)value : 0;
        return {(int)d.size(), mirrored, (!negative && r == d) ? 1 : 0};
    }
};

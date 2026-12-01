class Solution {
public:
    vector<string> kiteLoom(int n) {
        // Bug: the whole dye number is written with to_string, so from dye 10 on a row grows past 2n - 1 characters.
        vector<string> rows;
        for (int r = 0; r < 2 * n - 1; ++r) {
            int h = r < n ? r + 1 : 2 * n - 1 - r;
            string row(n - h, '.');
            for (int k = 1; k <= h; ++k) row += to_string(k);
            for (int k = h - 1; k >= 1; --k) row += to_string(k);
            row += string(n - h, '.');
            rows.push_back(row);
        }
        return rows;
    }
};

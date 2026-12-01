class Solution {
public:
    vector<string> kiteLoom(int n) {
        // Bug: the falling half counts from 2n instead of 2n - 1, so the widest row repeats and the last row has height 2.
        vector<string> rows;
        for (int r = 0; r < 2 * n - 1; ++r) {
            int h = r < n ? r + 1 : 2 * n - r;
            string row(n - h, '.');
            for (int k = 1; k <= h; ++k) row += char('0' + k % 10);
            for (int k = h - 1; k >= 1; --k) row += char('0' + k % 10);
            row += string(n - h, '.');
            rows.push_back(row);
        }
        return rows;
    }
};

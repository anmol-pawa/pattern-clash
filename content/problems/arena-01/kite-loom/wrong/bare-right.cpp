class Solution {
public:
    vector<string> kiteLoom(int n) {
        // Bug: the right margin is never added, so every row but the middle one is short on the right.
        vector<string> rows;
        for (int r = 0; r < 2 * n - 1; ++r) {
            int h = r < n ? r + 1 : 2 * n - 1 - r;
            string row(n - h, '.');
            for (int k = 1; k <= h; ++k) row += char('0' + k % 10);
            for (int k = h - 1; k >= 1; --k) row += char('0' + k % 10);
            // right margin forgotten
            rows.push_back(row);
        }
        return rows;
    }
};

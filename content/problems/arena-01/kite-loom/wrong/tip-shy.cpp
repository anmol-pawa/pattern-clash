class Solution {
public:
    vector<string> kiteLoom(int n) {
        // Bug: the climb stops one short of the peak (k < h), so every row loses its centre dye and is one character short.
        vector<string> rows;
        for (int r = 0; r < 2 * n - 1; ++r) {
            int h = r < n ? r + 1 : 2 * n - 1 - r;
            string row(n - h, '.');
            for (int k = 1; k < h; ++k) row += char('0' + k % 10);
            for (int k = h - 1; k >= 1; --k) row += char('0' + k % 10);
            row += string(n - h, '.');
            rows.push_back(row);
        }
        return rows;
    }
};

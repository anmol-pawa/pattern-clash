class Solution {
public:
    vector<string> kiteLoom(int n) {
        vector<string> rows;
        rows.reserve(2 * n - 1);
        for (int r = 0; r < 2 * n - 1; ++r) {
            // Height climbs 1..n down to the middle row (r = n - 1), then falls back to 1.
            int h = r < n ? r + 1 : 2 * n - 1 - r;
            // Invariant: margin + (h dyes up) + (h - 1 dyes down) + margin = (n - h) + (2h - 1) + (n - h) = 2n - 1.
            string row(n - h, '.');
            for (int k = 1; k <= h; ++k) row += char('0' + k % 10);       // up to the peak
            for (int k = h - 1; k >= 1; --k) row += char('0' + k % 10);   // back down, peak written once
            row += string(n - h, '.');
            rows.push_back(row);
        }
        return rows;
    }
};

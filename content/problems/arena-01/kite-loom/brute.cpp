class Solution {
public:
    vector<string> kiteLoom(int n) {
        // A full grid of bare cloth, then one test per cell: a cell d steps (row steps + column steps) from the centre
        // carries dye n - d when d < n. Same O(n^2) as the row build, but every cell repeats the distance work.
        int w = 2 * n - 1;
        vector<string> grid(w, string(w, '.'));
        for (int r = 0; r < w; ++r) {
            for (int c = 0; c < w; ++c) {
                int d = abs(r - (n - 1)) + abs(c - (n - 1));
                if (d < n) grid[r][c] = char('0' + (n - d) % 10);
            }
        }
        return grid;
    }
};

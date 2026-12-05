class Solution {
public:
    vector<vector<int>> tidyCrews(vector<int>& crates, int p) {
        int n = crates.size();
        vector<int> sweep = crates;
        vector<int> slide = crates;
        // Bug: sweeps right to left, so the lightest crate sinks to the front and the untidy part shrinks from the
        // left. That still sorts in the end, but after p rounds the row is not the one the sweep crew leaves.
        function<void(int, int)> sweepRounds = [&](int start, int left) {
            if (left == 0) return;
            for (int i = n - 1; i > start; --i)
                if (sweep[i - 1] > sweep[i]) swap(sweep[i - 1], sweep[i]);
            sweepRounds(start + 1, left - 1);
        };
        function<void(int)> slideRounds = [&](int r) {
            if (r == 0) return;
            slideRounds(r - 1);
            int crate = slide[r];
            int j = r;
            while (j > 0 && slide[j - 1] > crate) {
                slide[j] = slide[j - 1];
                --j;
            }
            slide[j] = crate;
        };
        sweepRounds(0, p);
        slideRounds(p);
        return {sweep, slide};
    }
};

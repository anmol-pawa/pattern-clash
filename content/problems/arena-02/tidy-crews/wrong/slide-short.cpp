class Solution {
public:
    vector<vector<int>> tidyCrews(vector<int>& crates, int p) {
        int n = crates.size();
        vector<int> sweep = crates;
        vector<int> slide = crates;
        function<void(int, int)> sweepRounds = [&](int end, int left) {
            if (left == 0) return;
            for (int i = 0; i + 1 < end; ++i)
                if (sweep[i] > sweep[i + 1]) swap(sweep[i], sweep[i + 1]);
            sweepRounds(end - 1, left - 1);
        };
        // Bug: round r slides the crate in slot r - 1 instead of slot r. Round 1 then slides slot 0, which
        // has nothing in front of it, so the slide crew is always one round behind.
        function<void(int)> slideRounds = [&](int r) {
            if (r == 0) return;
            slideRounds(r - 1);
            int crate = slide[r - 1];
            int j = r - 1;
            while (j > 0 && slide[j - 1] > crate) {
                slide[j] = slide[j - 1];
                --j;
            }
            slide[j] = crate;
        };
        sweepRounds(n, p);
        slideRounds(p);
        return {sweep, slide};
    }
};

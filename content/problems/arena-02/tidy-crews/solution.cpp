class Solution {
public:
    vector<vector<int>> tidyCrews(vector<int>& crates, int p) {
        int n = crates.size();
        vector<int> sweep = crates;  // each crew works on its own copy of the row
        vector<int> slide = crates;
        // Sweep crew: one call is one round over the untidy front sweep[0..end), then the front shrinks by one.
        function<void(int, int)> sweepRounds = [&](int end, int left) {
            if (left == 0) return;  // the supervisor's p rounds are done
            for (int i = 0; i + 1 < end; ++i)
                if (sweep[i] > sweep[i + 1]) swap(sweep[i], sweep[i + 1]);  // the heaviest so far rides right
            sweepRounds(end - 1, left - 1);  // invariant: sweep[end - 1] now holds the front's heaviest crate
        };
        // Slide crew: finish rounds 1..r-1 first by recursion, then slide crate r into the tidy front.
        function<void(int)> slideRounds = [&](int r) {
            if (r == 0) return;  // no rounds: slot 0 alone is tidy
            slideRounds(r - 1);  // invariant: slide[0..r-1] is sorted after this call
            int crate = slide[r];
            int j = r;
            while (j > 0 && slide[j - 1] > crate) {  // strictly heavier crates shift one slot right
                slide[j] = slide[j - 1];
                --j;
            }
            slide[j] = crate;
        };
        sweepRounds(n, p);  // depth p + 1, at most 3,000 frames
        slideRounds(p);     // depth p + 1, at most 3,000 frames
        return {sweep, slide};
    }
};

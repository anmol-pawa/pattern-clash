class Solution {
public:
    vector<vector<int>> tidyCrews(vector<int>& crates, int p) {
        // Replay both crews literally with loops, one neighbour swap at a time.
        int n = crates.size();
        vector<int> sweep = crates;
        vector<int> slide = crates;
        for (int round = 1; round <= p; ++round) {
            // Sweep the whole row: the settled tail is already in order and heavier than the front, so it never swaps.
            for (int i = 0; i + 1 < n; ++i)
                if (sweep[i] > sweep[i + 1]) swap(sweep[i], sweep[i + 1]);
            // Slide crate `round` left by neighbour swaps while the crate in front is strictly heavier.
            for (int j = round; j > 0 && slide[j - 1] > slide[j]; --j) swap(slide[j - 1], slide[j]);
        }
        return {sweep, slide};
    }
};

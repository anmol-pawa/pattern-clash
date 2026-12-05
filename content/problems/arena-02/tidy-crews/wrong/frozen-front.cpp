class Solution {
public:
    vector<vector<int>> tidyCrews(vector<int>& crates, int p) {
        int n = crates.size();
        // Bug: assumes a sweep round only carries the heaviest crate to the back and leaves every other crate where
        // it was. It pulls out the p heaviest and parks them, sorted, behind the untouched front. In a real sweep the
        // lighter crates also swap among themselves whenever a heavier one stands just in front of them.
        vector<int> order(n);
        for (int i = 0; i < n; ++i) order[i] = i;
        stable_sort(order.begin(), order.end(), [&](int a, int b) { return crates[a] < crates[b]; });
        vector<bool> moved(n, false);
        for (int k = 0; k < p; ++k) moved[order[n - 1 - k]] = true;  // the p heaviest positions
        vector<int> sweep;
        for (int i = 0; i < n; ++i)
            if (!moved[i]) sweep.push_back(crates[i]);
        for (int k = p - 1; k >= 0; --k) sweep.push_back(crates[order[n - 1 - k]]);
        vector<int> slide = crates;
        for (int r = 1; r <= p; ++r) {
            int crate = slide[r];
            int j = r;
            while (j > 0 && slide[j - 1] > crate) {
                slide[j] = slide[j - 1];
                --j;
            }
            slide[j] = crate;
        }
        return {sweep, slide};
    }
};

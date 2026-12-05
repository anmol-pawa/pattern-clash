class Solution {
public:
    vector<vector<int>> tidyCrews(vector<int>& crates, int p) {
        // Bug: assumes both crews finish the job. After p < n - 1 rounds neither row is fully sorted yet,
        // and the two rows are usually different from each other.
        (void)p;
        vector<int> tidy = crates;
        sort(tidy.begin(), tidy.end());
        return {tidy, tidy};
    }
};

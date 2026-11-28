class Solution {
public:
    vector<int> pairToTarget(vector<int>& nums, int target) {
        // Every pair (i, j) with i < j, in order; the first hit is the unique answer.
        const int n = (int)nums.size();
        for (int i = 0; i < n; ++i) {
            for (int j = i + 1; j < n; ++j) {
                if ((long long)nums[i] + nums[j] == target) return {i, j};
            }
        }
        return {};
    }
};

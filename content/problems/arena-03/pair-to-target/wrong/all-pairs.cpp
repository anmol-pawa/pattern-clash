// Correct answers, wrong growth: checks every pair, about n^2 / 2 sums when the pair sits at the end.
class Solution {
public:
    vector<int> pairToTarget(vector<int>& nums, int target) {
        const int n = (int)nums.size();
        for (int j = 1; j < n; ++j) {
            for (int i = 0; i < j; ++i) {
                if ((long long)nums[i] + nums[j] == target) return {i, j};
            }
        }
        return {};
    }
};

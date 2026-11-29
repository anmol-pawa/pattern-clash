// Bug: sorts the values and runs two pointers, then reports positions in the sorted copy, not the original array.
class Solution {
public:
    vector<int> pairToTarget(vector<int>& nums, int target) {
        vector<int> v = nums;
        sort(v.begin(), v.end());
        int lo = 0, hi = (int)v.size() - 1;
        while (lo < hi) {
            long long sum = (long long)v[lo] + v[hi];
            if (sum == target) return {lo, hi};
            if (sum < target) ++lo; else --hi;
        }
        return {};
    }
};

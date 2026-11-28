class Solution {
public:
    vector<int> pairToTarget(vector<int>& nums, int target) {
        // Invariant: seen maps every value at positions < i to a position holding it.
        unordered_map<int, int> seen;
        seen.reserve(nums.size() * 2);
        for (int i = 0; i < (int)nums.size(); ++i) {
            // |target - nums[i]| <= 2e9 < INT_MAX, so the difference fits in an int.
            int need = target - nums[i];
            auto it = seen.find(need);
            if (it != seen.end()) return {it->second, i};
            seen[nums[i]] = i;
        }
        return {};
    }
};

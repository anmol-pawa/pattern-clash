// Bug: remembers nums[i] before looking up its partner, so a lone value equal to target / 2 pairs with itself.
class Solution {
public:
    vector<int> pairToTarget(vector<int>& nums, int target) {
        unordered_map<int, int> seen;
        for (int i = 0; i < (int)nums.size(); ++i) {
            seen[nums[i]] = i;
            int need = target - nums[i];
            auto it = seen.find(need);
            if (it != seen.end()) return {min(it->second, i), max(it->second, i)};
        }
        return {};
    }
};

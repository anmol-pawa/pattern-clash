class Solution {
public:
    vector<vector<int>> drillRanks(vector<int>& squads) {
        // Bug: each partner n / i is written right after i, so 12 lists 1, 12, 2, 6, 3, 4 instead of increasing order.
        vector<vector<int>> plans;
        for (const int n : squads) {
            vector<int> widths;
            for (int i = 1; i <= n / i; ++i) {
                if (n % i != 0) continue;
                widths.push_back(i);
                if (i != n / i) widths.push_back(n / i);
            }
            vector<int> plan = {widths.size() == 2 ? 1 : 0};
            plan.insert(plan.end(), widths.begin(), widths.end());
            plans.push_back(plan);
        }
        return plans;
    }
};

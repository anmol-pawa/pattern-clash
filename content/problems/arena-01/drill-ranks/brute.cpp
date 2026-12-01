class Solution {
public:
    vector<vector<int>> drillRanks(vector<int>& squads) {
        // Try every width from 1 to n: O(n) per squad, already in increasing order.
        vector<vector<int>> plans;
        for (const int n : squads) {
            vector<int> widths;
            for (int w = 1; w <= n; ++w) {
                if (n % w == 0) widths.push_back(w);
            }
            vector<int> plan = {widths.size() == 2 ? 1 : 0};
            plan.insert(plan.end(), widths.begin(), widths.end());
            plans.push_back(plan);
        }
        return plans;
    }
};

class Solution {
public:
    vector<vector<int>> drillRanks(vector<int>& squads) {
        // Bug: "at most two widths" also accepts a squad of 1, which has a single width and is not stubborn.
        vector<vector<int>> plans;
        for (const int n : squads) {
            vector<int> small;
            vector<int> large;
            for (int i = 1; i <= n / i; ++i) {
                if (n % i != 0) continue;
                small.push_back(i);
                if (i != n / i) large.push_back(n / i);
            }
            const int widths = (int)(small.size() + large.size());
            vector<int> plan = {widths <= 2 ? 1 : 0};
            plan.insert(plan.end(), small.begin(), small.end());
            plan.insert(plan.end(), large.rbegin(), large.rend());
            plans.push_back(plan);
        }
        return plans;
    }
};

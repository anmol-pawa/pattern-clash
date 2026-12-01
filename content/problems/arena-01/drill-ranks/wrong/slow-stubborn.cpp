class Solution {
public:
    vector<vector<int>> drillRanks(vector<int>& squads) {
        // The widths are found in O(sqrt n), but the stubborn test trial-divides every candidate below n, so a large
        // prime costs about n steps.
        vector<vector<int>> plans;
        for (const int n : squads) {
            vector<int> small;
            vector<int> large;
            for (int i = 1; i <= n / i; ++i) {
                if (n % i != 0) continue;
                small.push_back(i);
                if (i != n / i) large.push_back(n / i);
            }
            bool stubborn = n >= 2;
            for (int d = 2; d < n; ++d) {
                if (n % d == 0) {
                    stubborn = false;
                    break;
                }
            }
            vector<int> plan = {stubborn ? 1 : 0};
            plan.insert(plan.end(), small.begin(), small.end());
            plan.insert(plan.end(), large.rbegin(), large.rend());
            plans.push_back(plan);
        }
        return plans;
    }
};

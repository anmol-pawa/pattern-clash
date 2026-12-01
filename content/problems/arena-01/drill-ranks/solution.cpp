class Solution {
public:
    vector<vector<int>> drillRanks(vector<int>& squads) {
        vector<vector<int>> plans;
        plans.reserve(squads.size());
        for (const int n : squads) {
            // Widths come in pairs (w, n / w) with w <= sqrt(n) <= n / w, so walking w up to sqrt(n) finds every one.
            // i <= n / i is the overflow-free form of i * i <= n. Invariant: small holds the widths found so far in
            // increasing order, large their partners in decreasing order.
            vector<int> small;
            vector<int> large;
            for (int i = 1; i <= n / i; ++i) {
                if (n % i != 0) continue;
                small.push_back(i);
                if (i != n / i) large.push_back(n / i);  // a perfect square's root pairs with itself: list it once
            }
            // Exactly two widths (1 and n) means stubborn; 1 has only one width, so it is not stubborn.
            const int widths = (int)(small.size() + large.size());
            vector<int> plan;
            plan.reserve(widths + 1);
            plan.push_back(widths == 2 ? 1 : 0);
            plan.insert(plan.end(), small.begin(), small.end());
            plan.insert(plan.end(), large.rbegin(), large.rend());
            plans.push_back(plan);
        }
        return plans;
    }
};

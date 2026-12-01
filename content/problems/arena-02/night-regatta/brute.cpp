class Solution {
public:
    long long nightRegatta(vector<int>& times) {
        // Boat j passes boat i exactly when it left later (i < j) and is strictly faster (times[j] < times[i]).
        // Check every pair: O(n^2).
        long long passes = 0;
        int n = times.size();
        for (int i = 0; i < n; ++i)
            for (int j = i + 1; j < n; ++j)
                if (times[i] > times[j]) ++passes;
        return passes;
    }
};

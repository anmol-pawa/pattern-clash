// Correct answers, wrong growth: tests each reading against every other one. On a rising log every candidate scans
// up to its own position before losing, about n^2 / 2 comparisons.
class Solution {
public:
    int highestReading(vector<int>& readings) {
        const int n = (int)readings.size();
        for (int i = 0; i < n; ++i) {
            bool beaten = false;
            for (int j = 0; j < n && !beaten; ++j) {
                if (readings[j] > readings[i]) beaten = true;
            }
            if (!beaten) return readings[i];
        }
        return readings[0];
    }
};

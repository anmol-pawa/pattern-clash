class Solution {
public:
    int highestReading(vector<int>& readings) {
        // Invariant: best is the largest of readings[0..i-1]. Seeding it from a real reading (not 0) keeps an
        // all-negative log correct.
        int best = readings[0];
        for (int i = 1; i < (int)readings.size(); ++i) {
            if (readings[i] > best) best = readings[i];
        }
        return best;
    }
};

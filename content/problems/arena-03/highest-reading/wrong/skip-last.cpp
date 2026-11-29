// Bug: the loop stops one position early, so a highest reading at the very end is never compared.
class Solution {
public:
    int highestReading(vector<int>& readings) {
        int best = readings[0];
        for (int i = 1; i + 1 < (int)readings.size(); ++i) {
            if (readings[i] > best) best = readings[i];
        }
        return best;
    }
};

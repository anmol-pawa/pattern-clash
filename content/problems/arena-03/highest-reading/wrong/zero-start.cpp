// Bug: starts the running best at 0, so a log where every reading is negative reports 0, a value never recorded.
class Solution {
public:
    int highestReading(vector<int>& readings) {
        int best = 0;
        for (const auto& r : readings) {
            if (r > best) best = r;
        }
        return best;
    }
};

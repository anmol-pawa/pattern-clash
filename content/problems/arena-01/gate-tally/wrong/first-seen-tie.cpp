// Bug: breaks ties by whichever id appeared first in the log, not by the smaller id.
class Solution {
public:
    vector<int> gateTally(vector<int>& passes) {
        unordered_map<int, int> count;
        for (const auto& g : passes) ++count[g];
        int busy = passes[0], quiet = passes[0];
        for (const auto& g : passes) {
            if (count[g] > count[busy]) busy = g;
            if (count[g] < count[quiet]) quiet = g;
        }
        return {busy, quiet};
    }
};

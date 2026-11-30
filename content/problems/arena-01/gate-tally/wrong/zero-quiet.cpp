// Bug: seeds the quietest count at 0, which no real gate can undercut, so the quietest id is always the seed 0.
class Solution {
public:
    vector<int> gateTally(vector<int>& passes) {
        unordered_map<int, int> count;
        for (const auto& g : passes) ++count[g];
        int busy = 0, busyCount = 0;
        int quiet = 0, quietCount = 0;
        for (const auto& [id, c] : count) {
            if (c > busyCount || (c == busyCount && id < busy)) { busy = id; busyCount = c; }
            if (c < quietCount || (c == quietCount && id < quiet)) { quiet = id; quietCount = c; }
        }
        return {busy, quiet};
    }
};

// Bug: after the merge loop only East's leftover badges are called, so West's tail never marches.
class Solution {
public:
    vector<int> guildMuster(const vector<int>& east, const vector<int>& west) {
        vector<int> parade;
        size_t i = 0, j = 0;
        auto call = [&](int badge) {
            if (parade.empty() || parade.back() != badge) parade.push_back(badge);
        };
        while (i < east.size() && j < west.size()) {
            if (east[i] <= west[j]) call(east[i++]);
            else call(west[j++]);
        }
        while (i < east.size()) call(east[i++]);
        return parade;
    }
};

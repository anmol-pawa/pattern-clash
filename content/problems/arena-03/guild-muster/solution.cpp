class Solution {
public:
    vector<int> guildMuster(const vector<int>& east, const vector<int>& west) {
        vector<int> parade;
        parade.reserve(east.size() + west.size());
        size_t i = 0, j = 0;
        // Badges arrive in ascending order, so a repeat can only match the last badge called.
        auto call = [&](int badge) {
            if (parade.empty() || parade.back() != badge) parade.push_back(badge);
        };
        // Invariant: parade holds every distinct badge below min(east[i], west[j]), ascending, once each.
        while (i < east.size() && j < west.size()) {
            if (east[i] <= west[j]) call(east[i++]);
            else call(west[j++]);
        }
        // One roll ran out; the other's rest is still ascending and may still repeat its own last badge.
        while (i < east.size()) call(east[i++]);
        while (j < west.size()) call(west[j++]);
        return parade;
    }
};

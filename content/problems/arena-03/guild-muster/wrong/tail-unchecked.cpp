// Bug: the leftover badges are copied without the repeat check, so a tail that repeats itself,
// or starts with the badge just called, puts a badge in the parade twice.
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
        while (i < east.size()) parade.push_back(east[i++]);
        while (j < west.size()) parade.push_back(west[j++]);
        return parade;
    }
};

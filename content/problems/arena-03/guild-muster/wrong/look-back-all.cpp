// Bug (speed): every badge is checked by a linear search of the whole parade so far, then the parade is sorted.
// With 200,000 distinct badges that is about 2 * 10^10 comparisons.
class Solution {
public:
    vector<int> guildMuster(const vector<int>& east, const vector<int>& west) {
        vector<int> parade;
        auto add = [&](int badge) {
            if (find(parade.begin(), parade.end(), badge) == parade.end()) parade.push_back(badge);
        };
        for (const auto& badge : east) add(badge);
        for (const auto& badge : west) add(badge);
        sort(parade.begin(), parade.end());
        return parade;
    }
};

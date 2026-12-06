// Bug: a badge on both rolls is merged once, but a badge called twice on the same roll is copied twice.
class Solution {
public:
    vector<int> guildMuster(const vector<int>& east, const vector<int>& west) {
        vector<int> parade;
        size_t i = 0, j = 0;
        while (i < east.size() && j < west.size()) {
            if (east[i] < west[j]) parade.push_back(east[i++]);
            else if (west[j] < east[i]) parade.push_back(west[j++]);
            else {
                parade.push_back(east[i]);
                ++i;
                ++j;
            }
        }
        while (i < east.size()) parade.push_back(east[i++]);
        while (j < west.size()) parade.push_back(west[j++]);
        return parade;
    }
};

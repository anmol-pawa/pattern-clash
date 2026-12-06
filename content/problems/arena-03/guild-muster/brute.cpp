class Solution {
public:
    vector<int> guildMuster(const vector<int>& east, const vector<int>& west) {
        // Ignore the order on the rolls: a balanced-tree set keeps each badge once and lists them ascending.
        // O((n + m) log(n + m)) time, O(n + m) extra space.
        set<int> seen(east.begin(), east.end());
        seen.insert(west.begin(), west.end());
        return vector<int>(seen.begin(), seen.end());
    }
};

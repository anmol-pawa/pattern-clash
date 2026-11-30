// Bug: drops a flag from the table once it has been answered "to save memory", so a repeated question answers 0.
class Solution {
public:
    vector<int> flagLedger(vector<int>& sightings, vector<int>& queries) {
        unordered_map<int, int> count;
        for (const auto& f : sightings) ++count[f];
        vector<int> answers;
        for (const auto& q : queries) {
            const auto it = count.find(q);
            if (it == count.end()) {
                answers.push_back(0);
            } else {
                answers.push_back(it->second);
                count.erase(it);
            }
        }
        return answers;
    }
};

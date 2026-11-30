// Bug: remembers which flags were seen, not how many times, so every seen flag answers 1.
class Solution {
public:
    vector<int> flagLedger(vector<int>& sightings, vector<int>& queries) {
        unordered_set<int> seen(sightings.begin(), sightings.end());
        vector<int> answers;
        for (const auto& q : queries) answers.push_back(seen.count(q) ? 1 : 0);
        return answers;
    }
};

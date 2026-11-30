// Correct answers, but recounts the whole log for every question: O(n · q) on 100,000 of each.
class Solution {
public:
    vector<int> flagLedger(vector<int>& sightings, vector<int>& queries) {
        vector<int> answers;
        for (const auto& q : queries) answers.push_back((int)count(sightings.begin(), sightings.end(), q));
        return answers;
    }
};

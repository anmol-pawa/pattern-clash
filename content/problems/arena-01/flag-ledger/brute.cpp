class Solution {
public:
    vector<int> flagLedger(vector<int>& sightings, vector<int>& queries) {
        // Answer every question by counting matches across the whole log: O(n · q), but obviously correct.
        vector<int> answers;
        answers.reserve(queries.size());
        for (const auto& q : queries) {
            int c = 0;
            for (const auto& f : sightings) c += (f == q);
            answers.push_back(c);
        }
        return answers;
    }
};

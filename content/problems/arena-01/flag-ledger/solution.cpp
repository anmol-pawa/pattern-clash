class Solution {
public:
    vector<int> flagLedger(vector<int>& sightings, vector<int>& queries) {
        // Build the table once: flag -> sightings. Average O(1) per update, O(n) in total.
        unordered_map<int, int> count;
        count.reserve(sightings.size());
        for (const auto& f : sightings) ++count[f];

        // Each question is now one lookup. find() never inserts, so unseen flags answer 0
        // and asking the same flag again reads the same, unchanged count.
        vector<int> answers;
        answers.reserve(queries.size());
        for (const auto& q : queries) {
            const auto it = count.find(q);
            answers.push_back(it == count.end() ? 0 : it->second);
        }
        return answers;
    }
};

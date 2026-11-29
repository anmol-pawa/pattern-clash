class Solution {
public:
    int highestReading(vector<int>& readings) {
        // Sort a copy ascending; the largest value ends up last. The input array is left untouched.
        vector<int> sorted = readings;
        sort(sorted.begin(), sorted.end());
        return sorted.back();
    }
};

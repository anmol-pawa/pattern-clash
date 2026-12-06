class Solution {
public:
    int secondSummit(vector<int>& peaks) {
        // Sort a copy from highest to lowest, then walk down past every copy of the top height: O(n log n).
        vector<int> order(peaks.begin(), peaks.end());
        sort(order.begin(), order.end(), greater<int>());
        for (const auto& h : order) {
            if (h < order[0]) return h;  // the first height strictly below the top
        }
        return -1;  // every height equals the top
    }
};

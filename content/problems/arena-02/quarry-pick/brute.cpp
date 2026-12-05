class Solution {
public:
    int quarryPick(vector<int>& stones, int k) {
        // Line up the whole quarry from lightest to heaviest and read slot k - 1: O(n log n).
        vector<int> row(stones.begin(), stones.end());
        sort(row.begin(), row.end());
        return row[k - 1];  // k counts from 1
    }
};

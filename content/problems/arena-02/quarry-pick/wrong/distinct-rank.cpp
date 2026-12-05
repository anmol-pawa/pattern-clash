class Solution {
public:
    int quarryPick(vector<int>& stones, int k) {
        // Bug: counts each weight once, as if repeats were one stone. The k-th lightest stone counts repeats.
        vector<int> row(stones.begin(), stones.end());
        sort(row.begin(), row.end());
        row.erase(unique(row.begin(), row.end()), row.end());
        return row[min(k, (int)row.size()) - 1];  // the clamp keeps the read inside the shorter row
    }
};

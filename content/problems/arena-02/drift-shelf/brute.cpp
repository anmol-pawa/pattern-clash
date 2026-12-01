class Solution {
public:
    long long driftShelf(vector<int>& books, int k) {
        // Every neighbour swap fixes exactly one out-of-order pair, so the fewest swaps is the number of pairs
        // i < j with books[i] > books[j]. Check every pair: O(n^2), and it ignores the drift promise entirely.
        long long swaps = 0;
        int n = books.size();
        for (int i = 0; i < n; ++i)
            for (int j = i + 1; j < n; ++j)
                if (books[i] > books[j]) ++swaps;
        return swaps;
    }
};

class Solution {
public:
    long long driftShelf(vector<int>& books, int k) {
        // Bug: counts selection sort's swaps. Selection sort may swap two books that are far apart, and a long
        // jump is not one neighbour swap, so [3, 2, 1] reports 1 instead of 3.
        long long swaps = 0;
        int n = books.size();
        for (int i = 0; i < n; ++i) {
            int lo = i;
            for (int j = i + 1; j < n && j <= i + 2 * k; ++j)
                if (books[j] < books[lo]) lo = j;
            if (lo != i) {
                swap(books[i], books[lo]);
                ++swaps;
            }
        }
        return swaps;
    }
};

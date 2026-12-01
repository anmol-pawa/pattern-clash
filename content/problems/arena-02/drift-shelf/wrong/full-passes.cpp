class Solution {
public:
    long long driftShelf(vector<int>& books, int k) {
        // Bug: correct count, but bubble sort always makes n - 1 full passes, even after the shelf is in order.
        // On a 200,000-book shelf that is about 2 * 10^10 comparisons, although only a few passes ever swap.
        long long swaps = 0;
        int n = books.size();
        for (int pass = 0; pass < n - 1; ++pass) {
            for (int j = 0; j + 1 < n - pass; ++j) {
                if (books[j] > books[j + 1]) {
                    swap(books[j], books[j + 1]);
                    ++swaps;
                }
            }
        }
        return swaps;
    }
};

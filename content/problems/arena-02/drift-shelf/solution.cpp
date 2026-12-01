class Solution {
public:
    long long driftShelf(vector<int>& books, int k) {
        // Insertion sort that counts its shifts. Each shift is one neighbour swap that fixes exactly one
        // out-of-order pair, so the total is the fewest swaps. A book drifts at most k slots, so it is out of
        // order with at most 2k others: O(n * k) shifts in all. (k is the promise that makes this fast; the
        // loop itself never reads it.)
        long long swaps = 0;
        for (int i = 1; i < (int)books.size(); ++i) {
            int book = books[i];
            int j = i - 1;
            // Invariant: books[0..i-1] is sorted; slide every larger book one slot right.
            while (j >= 0 && books[j] > book) {
                books[j + 1] = books[j];
                --j;
                ++swaps;
            }
            books[j + 1] = book;
        }
        return swaps;
    }
};

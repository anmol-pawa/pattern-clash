class Solution {
public:
    long long driftShelf(vector<int>& books, int k) {
        // Bug: adds up how far each book is from its place and halves it, on the idea that each swap moves two
        // books one slot each. That is only a lower bound: [3, 2, 1] drifts 2 + 0 + 2 = 4, so this says 2, but
        // the middle book must step aside twice and the true answer is 3.
        int n = books.size();
        vector<int> sorted(books.begin(), books.end());
        sort(sorted.begin(), sorted.end());
        long long drift = 0;
        for (int i = 0; i < n; ++i) {
            int place = lower_bound(sorted.begin(), sorted.end(), books[i]) - sorted.begin();
            drift += abs(place - i);
        }
        return drift / 2;
    }
};

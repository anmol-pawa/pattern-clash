class Solution {
public:
    int quarryPick(vector<int>& stones, int k) {
        // Bug: correct, and the pivot is random, but the split has only two sides. Stones equal to the pivot all stay
        // on the heavy side, so on a quarry of one weight every round still peels off a single stone: about n^2 / 2.
        mt19937 rng(20261205);
        int lo = 0, hi = (int)stones.size() - 1;
        int target = k - 1;
        while (lo < hi) {
            swap(stones[lo], stones[lo + (int)(rng() % (unsigned)(hi - lo + 1))]);
            int pivot = stones[lo];
            int store = lo;
            for (int i = lo + 1; i <= hi; ++i)
                if (stones[i] < pivot) swap(stones[++store], stones[i]);
            swap(stones[lo], stones[store]);
            if (target == store) return pivot;
            if (target < store) hi = store - 1;
            else lo = store + 1;
        }
        return stones[lo];
    }
};

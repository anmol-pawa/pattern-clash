class Solution {
public:
    int quarryPick(vector<int>& stones, int k) {
        // Bug: correct, but the pivot is always the first stone of the window. On a row that is already in order
        // (or all one weight) every round peels off a single stone, so the scans add up to about n^2 / 2.
        int lo = 0, hi = (int)stones.size() - 1;
        int target = k - 1;
        while (lo < hi) {
            int pivot = stones[lo];
            int store = lo;  // stones[lo + 1..store] are lighter than the pivot
            for (int i = lo + 1; i <= hi; ++i)
                if (stones[i] < pivot) swap(stones[++store], stones[i]);
            swap(stones[lo], stones[store]);  // the pivot lands in its sorted slot
            if (target == store) return pivot;
            if (target < store) hi = store - 1;
            else lo = store + 1;
        }
        return stones[lo];
    }
};

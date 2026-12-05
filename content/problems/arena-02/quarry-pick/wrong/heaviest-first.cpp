class Solution {
public:
    int quarryPick(vector<int>& stones, int k) {
        // Bug: the bands are flipped (heavier stones go left), so this returns the k-th heaviest stone.
        mt19937 rng(20261205);
        int lo = 0, hi = (int)stones.size() - 1;
        int target = k - 1;
        while (lo < hi) {
            int pivot = stones[lo + (int)(rng() % (unsigned)(hi - lo + 1))];
            int lt = lo, i = lo, gt = hi;
            while (i <= gt) {
                if (stones[i] > pivot) swap(stones[lt++], stones[i++]);
                else if (stones[i] < pivot) swap(stones[i], stones[gt--]);
                else ++i;
            }
            if (target < lt) hi = lt - 1;
            else if (target > gt) lo = gt + 1;
            else return pivot;
        }
        return stones[lo];
    }
};

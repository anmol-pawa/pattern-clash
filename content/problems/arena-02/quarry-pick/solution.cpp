class Solution {
public:
    int quarryPick(vector<int>& stones, int k) {
        mt19937 rng(20261205);  // fixed seed: the same run every time
        int lo = 0, hi = (int)stones.size() - 1;
        int target = k - 1;  // the slot the answer would hold in a sorted row
        // Invariant: the answer is in stones[lo..hi]; everything left of lo is <= it, everything right of hi is >= it.
        while (lo < hi) {
            int pivot = stones[lo + (int)(rng() % (unsigned)(hi - lo + 1))];  // random: no input order can force n rounds
            // Three bands: [lo, lt) lighter, [lt, i) equal, (gt, hi] heavier; [i, gt] not looked at yet.
            int lt = lo, i = lo, gt = hi;
            while (i <= gt) {
                if (stones[i] < pivot) swap(stones[lt++], stones[i++]);
                else if (stones[i] > pivot) swap(stones[i], stones[gt--]);  // i stays: the stone swapped in is unseen
                else ++i;
            }
            if (target < lt) hi = lt - 1;  // the answer is lighter than the pivot: keep the left band
            else if (target > gt) lo = gt + 1;  // heavier: keep the right band
            else return pivot;  // the target slot sits inside the equal band
        }
        return stones[lo];  // one stone left in the window: it is the answer
    }
};

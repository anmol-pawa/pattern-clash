// Bug: swaps an empty slot at the front with a parcel from the back. Every zero does reach the back, but parcels
// pulled from the far end jump ahead of earlier ones, so the original order is lost.
class Solution {
public:
    void emptySlotsLast(vector<int>& slots) {
        int lo = 0;
        int hi = (int)slots.size() - 1;
        while (lo < hi) {
            if (slots[lo] != 0) {
                ++lo;
            } else if (slots[hi] == 0) {
                --hi;
            } else {
                swap(slots[lo], slots[hi]);
                ++lo;
                --hi;
            }
        }
    }
};

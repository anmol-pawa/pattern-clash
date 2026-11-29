// Bug: compacts the parcels to the front but never clears the tail, so the last positions keep stale parcel values
// instead of becoming empty slots.
class Solution {
public:
    void emptySlotsLast(vector<int>& slots) {
        int write = 0;
        for (int read = 0; read < (int)slots.size(); ++read) {
            if (slots[read] != 0) slots[write++] = slots[read];
        }
    }
};

class Solution {
public:
    void emptySlotsLast(vector<int>& slots) {
        // Invariant: slots[0..write-1] holds, in their original order, every parcel (non-zero) among slots[0..read-1].
        // write never passes read, so the copy only overwrites a slot that has already been read.
        int write = 0;
        for (int read = 0; read < (int)slots.size(); ++read) {
            if (slots[read] != 0) slots[write++] = slots[read];
        }
        // Everything from write onward still holds stale values; those positions are the empty slots.
        while (write < (int)slots.size()) slots[write++] = 0;
    }
};

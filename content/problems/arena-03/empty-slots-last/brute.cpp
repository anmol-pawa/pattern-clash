class Solution {
public:
    void emptySlotsLast(vector<int>& slots) {
        // Collect the parcels in order into a helper array, pad it with zeros to the original length, copy it back.
        vector<int> kept;
        for (const auto& v : slots) {
            if (v != 0) kept.push_back(v);
        }
        kept.resize(slots.size(), 0);
        slots = kept;
    }
};

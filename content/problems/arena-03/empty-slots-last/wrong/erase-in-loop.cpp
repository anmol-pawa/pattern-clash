// Correct answers, wrong growth: erasing an empty slot shifts every later value one place left. With many empty
// slots near the front that is on the order of n^2 element moves (about n^2 / 2 on the half-empty perf shelf).
class Solution {
public:
    void emptySlotsLast(vector<int>& slots) {
        const int n = (int)slots.size();
        int i = 0;
        for (int seen = 0; seen < n; ++seen) {
            if (slots[i] == 0) {
                slots.erase(slots.begin() + i);
                slots.push_back(0);
            } else {
                ++i;
            }
        }
    }
};

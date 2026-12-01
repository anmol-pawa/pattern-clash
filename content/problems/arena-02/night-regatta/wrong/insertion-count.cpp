class Solution {
public:
    long long nightRegatta(vector<int>& times) {
        // Bug: correct count, but insertion sort's work is n plus the answer. With no drift promise the answer
        // reaches about 2 * 10^10 on 200,000 boats, and every passing costs one slide.
        long long passes = 0;
        for (int i = 1; i < (int)times.size(); ++i) {
            int boat = times[i];
            int j = i - 1;
            while (j >= 0 && times[j] > boat) {
                times[j + 1] = times[j];
                --j;
                ++passes;
            }
            times[j + 1] = boat;
        }
        return passes;
    }
};

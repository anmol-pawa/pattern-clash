class Solution {
public:
    long long nightRegatta(vector<int>& times) {
        // Bug: on a tie the merge takes the right-half boat first (< instead of <=), so a boat with the same pace
        // is counted as passing every equal boat still waiting on the left. Equal paces never pass.
        int n = times.size();
        vector<int> buffer(n);
        function<long long(int, int)> sortCount = [&](int lo, int hi) -> long long {
            if (hi - lo <= 1) return 0;
            int mid = lo + (hi - lo) / 2;
            long long passes = sortCount(lo, mid) + sortCount(mid, hi);
            int i = lo, j = mid, out = lo;
            while (i < mid && j < hi) {
                if (times[i] < times[j]) {
                    buffer[out++] = times[i++];
                } else {
                    passes += mid - i;
                    buffer[out++] = times[j++];
                }
            }
            while (i < mid) buffer[out++] = times[i++];
            while (j < hi) buffer[out++] = times[j++];
            copy(buffer.begin() + lo, buffer.begin() + hi, times.begin() + lo);
            return passes;
        };
        return sortCount(0, n);
    }
};

class Solution {
public:
    long long nightRegatta(vector<int>& times) {
        // Bug: adds mid - i + 1 when a right-half boat jumps ahead, as if slot mid itself still held a waiting
        // left-half boat. Every jump counts one passing too many.
        int n = times.size();
        vector<int> buffer(n);
        function<long long(int, int)> sortCount = [&](int lo, int hi) -> long long {
            if (hi - lo <= 1) return 0;
            int mid = lo + (hi - lo) / 2;
            long long passes = sortCount(lo, mid) + sortCount(mid, hi);
            int i = lo, j = mid, out = lo;
            while (i < mid && j < hi) {
                if (times[i] <= times[j]) {
                    buffer[out++] = times[i++];
                } else {
                    passes += mid - i + 1;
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

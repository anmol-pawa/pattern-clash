class Solution {
public:
    long long nightRegatta(vector<int>& times) {
        // Bug: the merge logic is right, but the tally is a 32-bit unsigned. Reversed fleets of about 92,700 boats
        // or more have over 2^32 passings, so the count wraps around and the answer comes out far too small.
        int n = times.size();
        vector<int> buffer(n);
        function<unsigned(int, int)> sortCount = [&](int lo, int hi) -> unsigned {
            if (hi - lo <= 1) return 0;
            int mid = lo + (hi - lo) / 2;
            unsigned passes = sortCount(lo, mid) + sortCount(mid, hi);
            int i = lo, j = mid, out = lo;
            while (i < mid && j < hi) {
                if (times[i] <= times[j]) {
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

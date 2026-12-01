class Solution {
public:
    long long nightRegatta(vector<int>& times) {
        int n = times.size();
        vector<int> buffer(n);  // one scratch array, reused by every merge
        // Merge sort that counts while it merges. When a boat from the right half is placed before boats still
        // waiting in the left half, it is faster than every one of them and left after them: that many passings.
        function<long long(int, int)> sortCount = [&](int lo, int hi) -> long long {
            if (hi - lo <= 1) return 0;  // zero or one boat: nobody to pass, already in order
            int mid = lo + (hi - lo) / 2;
            long long passes = sortCount(lo, mid) + sortCount(mid, hi);  // passings inside each half
            // Invariant: times[lo..mid) and times[mid..hi) are each sorted; merge them into buffer[lo..hi).
            int i = lo, j = mid, out = lo;
            while (i < mid && j < hi) {
                if (times[i] <= times[j]) {
                    buffer[out++] = times[i++];  // ties go left first: equal paces never pass
                } else {
                    passes += mid - i;  // times[j] passes every boat in times[i..mid)
                    buffer[out++] = times[j++];
                }
            }
            while (i < mid) buffer[out++] = times[i++];
            while (j < hi) buffer[out++] = times[j++];
            copy(buffer.begin() + lo, buffer.begin() + hi, times.begin() + lo);
            return passes;
        };
        return sortCount(0, n);  // depth is about log2(n), 18 levels at n = 200,000
    }
};

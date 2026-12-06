class Solution {
public:
    void bannerWheel(vector<int>& banners, long long turns) {
        const int n = (int)banners.size();
        // Every n turns bring each banner home, so only turns mod n matter. Fold in long long: turns reaches 10^18.
        const int k = (int)(turns % n);
        // flip(lo, hi) reverses banners[lo..hi] in place: two pointers walking inwards, one swap per pair.
        auto flip = [&](int lo, int hi) {
            while (lo < hi) swap(banners[lo++], banners[hi--]);
        };
        // Left-rotating by k moves the first k banners behind the rest. Reversing each block, then the whole wheel,
        // puts the blocks in swapped places with their own order restored.
        flip(0, k - 1);
        flip(k, n - 1);
        flip(0, n - 1);
    }
};

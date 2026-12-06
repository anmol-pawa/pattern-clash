// Bug: the front block is flipped through index k instead of k - 1, so banner k is pulled into the wrong block.
class Solution {
public:
    void bannerWheel(vector<int>& banners, long long turns) {
        const int n = (int)banners.size();
        const int k = (int)(turns % n);
        auto flip = [&](int lo, int hi) {
            while (lo < hi) swap(banners[lo++], banners[hi--]);
        };
        flip(0, k);
        flip(k, n - 1);
        flip(0, n - 1);
    }
};

// Bug: the whole wheel is flipped first and the blocks after, which turns the wheel k slots to the RIGHT.
class Solution {
public:
    void bannerWheel(vector<int>& banners, long long turns) {
        const int n = (int)banners.size();
        const int k = (int)(turns % n);
        auto flip = [&](int lo, int hi) {
            while (lo < hi) swap(banners[lo++], banners[hi--]);
        };
        flip(0, n - 1);
        flip(0, k - 1);
        flip(k, n - 1);
    }
};

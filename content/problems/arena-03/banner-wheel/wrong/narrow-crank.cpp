// Bug: the crank count is squeezed into an int before folding. Counts above 2^31 - 1 lose their high bits, and the
// "+ n" patch only hides the negative remainders that this produces.
class Solution {
public:
    void bannerWheel(vector<int>& banners, long long turns) {
        const int n = (int)banners.size();
        const int t = (int)turns;
        const int k = (t % n + n) % n;
        auto flip = [&](int lo, int hi) {
            while (lo < hi) swap(banners[lo++], banners[hi--]);
        };
        flip(0, k - 1);
        flip(k, n - 1);
        flip(0, n - 1);
    }
};

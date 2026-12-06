// Bug (speed): the wheel is turned one slot at a time, k times, and each turn moves every banner.
// With n = 200,000 and k near n / 2 that is about 2 * 10^10 moves.
class Solution {
public:
    void bannerWheel(vector<int>& banners, long long turns) {
        const int n = (int)banners.size();
        const int k = (int)(turns % n);
        for (int step = 0; step < k; ++step) {
            const int front = banners[0];
            for (int i = 1; i < n; ++i) banners[i - 1] = banners[i];
            banners[n - 1] = front;
        }
    }
};

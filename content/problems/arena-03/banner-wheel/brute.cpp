class Solution {
public:
    void bannerWheel(vector<int>& banners, long long turns) {
        // Read each banner from where it stood before the turns, into a second wheel: O(n) time, O(n) extra space.
        const int n = (int)banners.size();
        const int k = (int)(turns % n);
        vector<int> turned(n);
        for (int i = 0; i < n; ++i) turned[i] = banners[(i + k) % n];
        banners = turned;
    }
};

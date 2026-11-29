class Solution {
public:
    void bandBeacons(vector<int>& beacons) {
        // Count each colour in one pass, then rewrite the row band by band in a second pass.
        int count[3] = {0, 0, 0};
        for (const auto& b : beacons) ++count[b];
        int at = 0;
        for (int c = 0; c < 3; ++c) {
            for (int k = 0; k < count[c]; ++k) beacons[at++] = c;
        }
    }
};

// Correct answers, wrong growth: insertion sort shifts each beacon left past every larger one. On a row that starts
// with all the 2s and ends with all the 0s, that is on the order of n^2 / 3 moves.
class Solution {
public:
    void bandBeacons(vector<int>& beacons) {
        for (int i = 1; i < (int)beacons.size(); ++i) {
            const int cur = beacons[i];
            int j = i - 1;
            while (j >= 0 && beacons[j] > cur) {
                beacons[j + 1] = beacons[j];
                --j;
            }
            beacons[j + 1] = cur;
        }
    }
};

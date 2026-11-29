// Bug: the loop runs while mid < high, so when the unread window shrinks to one beacon that beacon is never
// classified: [1, 0] is left as it is.
class Solution {
public:
    void bandBeacons(vector<int>& beacons) {
        int low = 0, mid = 0, high = (int)beacons.size() - 1;
        while (mid < high) {
            if (beacons[mid] == 0) {
                swap(beacons[low++], beacons[mid++]);
            } else if (beacons[mid] == 1) {
                ++mid;
            } else {
                swap(beacons[mid], beacons[high--]);
            }
        }
    }
};

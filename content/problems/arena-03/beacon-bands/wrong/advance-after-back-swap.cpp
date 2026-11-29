// Bug: after swapping a 2 to the back, mid also moves forward. The value that came in from the back was never read,
// so a 0 that arrives this way is left stranded among the 1s: [1, 2, 0] ends as [1, 0, 2].
class Solution {
public:
    void bandBeacons(vector<int>& beacons) {
        int low = 0, mid = 0, high = (int)beacons.size() - 1;
        while (mid <= high) {
            if (beacons[mid] == 0) {
                swap(beacons[low++], beacons[mid++]);
            } else if (beacons[mid] == 1) {
                ++mid;
            } else {
                swap(beacons[mid++], beacons[high--]);
            }
        }
    }
};

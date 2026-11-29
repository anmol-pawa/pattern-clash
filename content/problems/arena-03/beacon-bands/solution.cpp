class Solution {
public:
    void bandBeacons(vector<int>& beacons) {
        // Invariant: beacons[0..low-1] are 0, beacons[low..mid-1] are 1, beacons[high+1..n-1] are 2,
        // and beacons[mid..high] is the part not read yet.
        int low = 0, mid = 0, high = (int)beacons.size() - 1;
        while (mid <= high) {
            if (beacons[mid] == 0) {
                // The value at low is a 1 (or mid == low), so both markers can move past the swap.
                swap(beacons[low++], beacons[mid++]);
            } else if (beacons[mid] == 1) {
                ++mid;
            } else {
                // The value swapped in from high has not been read, so mid stays where it is.
                swap(beacons[mid], beacons[high--]);
            }
        }
    }
};

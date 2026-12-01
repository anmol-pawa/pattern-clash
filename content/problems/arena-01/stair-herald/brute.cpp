class Solution {
public:
    vector<vector<int>> stairHerald(int n) {
        // Only the climb is recursive; the descent is built by inserting each step at the front of its list, which
        // shifts every call already there: O(n²) in total.
        vector<int> up;
        vector<int> down;
        function<void(int)> climb = [&](int step) {
            if (step > n) return;
            up.push_back(step);
            down.insert(down.begin(), step);
            climb(step + 1);
        };
        climb(1);
        return {up, down};
    }
};

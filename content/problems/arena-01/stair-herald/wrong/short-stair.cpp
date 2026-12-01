class Solution {
public:
    vector<vector<int>> stairHerald(int n) {
        // Bug: the base case stops on the top step instead of past it, so step n is never called.
        vector<int> up;
        vector<int> down;
        function<void(int)> climb = [&](int step) {
            if (step >= n) return;
            up.push_back(step);
            climb(step + 1);
            down.push_back(step);
        };
        climb(1);
        return {up, down};
    }
};

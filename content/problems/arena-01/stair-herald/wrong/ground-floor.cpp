class Solution {
public:
    vector<vector<int>> stairHerald(int n) {
        // Bug: the first call starts at 0, so the herald calls a ground floor that is not a step.
        vector<int> up;
        vector<int> down;
        function<void(int)> climb = [&](int step) {
            if (step > n) return;
            up.push_back(step);
            climb(step + 1);
            down.push_back(step);
        };
        climb(0);
        return {up, down};
    }
};

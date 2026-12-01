class Solution {
public:
    vector<vector<int>> stairHerald(int n) {
        // Bug: both calls are made before the inner call, so the descent repeats the climb in ascending order.
        vector<int> up;
        vector<int> down;
        function<void(int)> climb = [&](int step) {
            if (step > n) return;
            up.push_back(step);
            down.push_back(step);
            climb(step + 1);
        };
        climb(1);
        return {up, down};
    }
};

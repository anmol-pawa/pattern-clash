class Solution {
public:
    vector<vector<int>> stairHerald(int n) {
        vector<int> up;
        vector<int> down;
        up.reserve(n);
        down.reserve(n);
        // One call per step. Work done before the inner call happens on the way up (ascending); work done after it
        // happens as the calls return, top step first (descending). Depth is n + 1 frames, at most 2,001.
        function<void(int)> climb = [&](int step) {
            if (step > n) return;  // past the top step: nothing left to call
            up.push_back(step);     // before the call: steps 1..step are already called
            climb(step + 1);
            down.push_back(step);   // after the call: every step above this one is already called
        };
        climb(1);
        return {up, down};
    }
};

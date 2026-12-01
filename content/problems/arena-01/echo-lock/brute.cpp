class Solution {
public:
    vector<vector<long long>> echoLock(vector<int>& codes) {
        // Work on the decimal text and raise each digit by repeated multiplication: O(d^2) per code, O(d) extra text.
        vector<vector<long long>> result;
        for (const int x : codes) {
            const string s = to_string(x);
            const int d = (int)s.size();
            long long echo = 0;
            for (const char c : s) {
                long long term = 1;
                for (int i = 0; i < d; ++i) term *= c - '0';
                echo += term;
            }
            result.push_back({echo, echo == x ? 1LL : 0LL});
        }
        return result;
    }
};

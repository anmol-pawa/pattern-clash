class Solution {
public:
    vector<vector<long long>> echoLock(vector<int>& codes) {
        // Bug: every digit is cubed, as in the famous 153 = 1 + 125 + 27, whatever the length of the code.
        vector<vector<long long>> result;
        for (const int x : codes) {
            long long echo = 0;
            for (int rest = x; rest > 0; rest /= 10) {
                const long long k = rest % 10;
                echo += k * k * k;
            }
            result.push_back({echo, echo == x ? 1LL : 0LL});
        }
        return result;
    }
};

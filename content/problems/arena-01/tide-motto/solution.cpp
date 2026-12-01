class Solution {
public:
    bool tideMotto(string motto) {
        auto keep = [](char c) { return isalnum(static_cast<unsigned char>(c)) != 0; };
        auto fold = [](char c) { return static_cast<char>(tolower(static_cast<unsigned char>(c))); };
        // Two indices walk in from both ends; each call settles one pair and hands the inside to the next call.
        function<bool(int, int)> meets = [&](int left, int right) -> bool {
            while (left < right && !keep(motto[left])) ++left;  // skip marks the reading ignores
            while (left < right && !keep(motto[right])) --right;
            if (left >= right) return true;  // the indices met: every pair outside them matched
            if (fold(motto[left]) != fold(motto[right])) return false;  // one mismatched pair settles it
            return meets(left + 1, right - 1);
        };
        return meets(0, static_cast<int>(motto.size()) - 1);
    }
};

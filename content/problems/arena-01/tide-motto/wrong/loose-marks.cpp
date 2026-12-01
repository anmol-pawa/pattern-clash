class Solution {
public:
    bool tideMotto(string motto) {
        // Bug: nothing is skipped, so spaces and punctuation must mirror each other too.
        auto fold = [](char c) { return static_cast<char>(tolower(static_cast<unsigned char>(c))); };
        function<bool(int, int)> meets = [&](int left, int right) -> bool {
            if (left >= right) return true;
            if (fold(motto[left]) != fold(motto[right])) return false;
            return meets(left + 1, right - 1);
        };
        return meets(0, static_cast<int>(motto.size()) - 1);
    }
};

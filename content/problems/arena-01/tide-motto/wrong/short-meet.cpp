class Solution {
public:
    bool tideMotto(string motto) {
        // Bug: the walk stops one step early, so two neighbouring kept characters in the middle are never compared.
        auto keep = [](char c) { return isalnum(static_cast<unsigned char>(c)) != 0; };
        auto fold = [](char c) { return static_cast<char>(tolower(static_cast<unsigned char>(c))); };
        function<bool(int, int)> meets = [&](int left, int right) -> bool {
            while (left < right && !keep(motto[left])) ++left;
            while (left < right && !keep(motto[right])) --right;
            if (left + 1 >= right) return true;
            if (fold(motto[left]) != fold(motto[right])) return false;
            return meets(left + 1, right - 1);
        };
        return meets(0, static_cast<int>(motto.size()) - 1);
    }
};

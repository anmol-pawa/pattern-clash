class Solution {
public:
    bool tideMotto(string motto) {
        // Bug: letters are compared as typed, so an upper-case letter never matches its lower-case twin.
        auto keep = [](char c) { return isalnum(static_cast<unsigned char>(c)) != 0; };
        function<bool(int, int)> meets = [&](int left, int right) -> bool {
            while (left < right && !keep(motto[left])) ++left;
            while (left < right && !keep(motto[right])) --right;
            if (left >= right) return true;
            if (motto[left] != motto[right]) return false;
            return meets(left + 1, right - 1);
        };
        return meets(0, static_cast<int>(motto.size()) - 1);
    }
};

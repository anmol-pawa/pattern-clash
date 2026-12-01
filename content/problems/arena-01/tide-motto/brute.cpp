class Solution {
public:
    bool tideMotto(string motto) {
        // Copy the letters and digits in lower case, reverse the copy with a recursive swap, and compare the two.
        string clean;
        for (char c : motto) {
            if (isalnum(static_cast<unsigned char>(c))) clean += static_cast<char>(tolower(static_cast<unsigned char>(c)));
        }
        string backwards = clean;
        function<void(int, int)> flip = [&](int left, int right) {
            if (left >= right) return;  // the indices met: everything outside them is swapped
            swap(backwards[left], backwards[right]);
            flip(left + 1, right - 1);
        };
        flip(0, static_cast<int>(backwards.size()) - 1);
        return clean == backwards;
    }
};

## Hint 1

Compare the motto from both ends at once. If the outermost kept characters match, what is left to check? When can you stop without comparing anything?

## Hint 2

Write `meets(left, right)`: move `left` forward past any character that is not a letter or digit, and move `right` back the same way, without letting the two cross. If `left >= right`, every pair has matched. If the two characters differ after folding to lower case, return `false`. Otherwise return `meets(left + 1, right - 1)`.

## Hint 3

Use `isalnum` and `tolower`, casting the `char` to `unsigned char` first. Stop at `left >= right`, not one step earlier: two neighbouring characters in the middle still have to be compared. Inside a member function, a `function<bool(int, int)>` lambda that captures by reference can call itself.

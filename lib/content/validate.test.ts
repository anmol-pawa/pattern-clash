import { describe, expect, it } from "vitest";
import { checkInput, inputLines, intArrayIn, intIn } from "./validate";

const LEN = { min: 1, max: 3 };
const VAL = { lo: -5, hi: 5 };

describe("validate helpers", () => {
  it("parses well-formed literals", () => {
    expect(inputLines("[1]\n2", 2)).toEqual(["[1]", "2"]);
    expect(intIn("-5", -5, 5, "x")).toBe(-5);
    expect(intArrayIn("[1,-2, 3]", LEN, VAL, "a")).toEqual([1, -2, 3]);
  });

  it("rejects a wrong line count, non-integers, out-of-range values and lengths", () => {
    expect(() => inputLines("[1]", 2)).toThrow(/expected 2/);
    expect(() => intIn("1.5", -5, 5, "x")).toThrow(/not a canonical integer/);
    expect(() => intIn("07", -5, 9, "x")).toThrow(/not a canonical integer/);
    expect(() => intIn("-0", -5, 5, "x")).toThrow(/not a canonical integer/);
    expect(() => intIn("6", -5, 5, "x")).toThrow(/outside/);
    expect(() => intArrayIn("1,2", LEN, VAL, "a")).toThrow(/not an array/);
    expect(() => intArrayIn("[]", LEN, VAL, "a")).toThrow(/0 values/);
    expect(() => intArrayIn("[1,2,3,4]", LEN, VAL, "a")).toThrow(/4 values/);
    expect(() => intArrayIn("[1,9]", LEN, VAL, "a")).toThrow(/a\[1\] = 9/);
  });

  it("checkInput reports the message or null", () => {
    expect(checkInput(() => undefined)).toBeNull();
    expect(checkInput(() => intIn("x", 0, 1, "n"))).toMatch(/n is not a canonical integer/);
  });
});

/**
 * Small, pure helpers for a package's `validate(input)` (GDD §6). Harness input is one LeetCode-style literal per
 * parameter, one per line. Each helper returns the parsed value or throws a short message; `checkInput` turns a throw
 * into the `string | null` that `PackageGenerator.validate` returns.
 */

/** The input's lines, one per parameter; fails unless there are exactly `count`. */
export function inputLines(input: string, count: number): string[] {
  const lines = input.replace(/\r\n/g, "\n").split("\n");
  if (lines.length !== count) throw new Error(`expected ${count} input line(s), got ${lines.length}`);
  return lines;
}

/** A canonical decimal integer (no leading zeros, no `-0`: C++ would read `07` as octal) within [lo, hi]. */
export function intIn(text: string, lo: number, hi: number, name: string): number {
  const t = text.trim();
  if (!/^(0|-?[1-9]\d*)$/.test(t)) throw new Error(`${name} is not a canonical integer: ${t.slice(0, 40)}`);
  const v = Number(t);
  if (!Number.isSafeInteger(v) || v < lo || v > hi) throw new Error(`${name} = ${t} is outside [${lo}, ${hi}]`);
  return v;
}

/** An integer array literal (`[1,-2,3]`) whose length is within `len` and every value within `value`. */
export function intArrayIn(
  text: string,
  len: { min: number; max: number },
  value: { lo: number; hi: number },
  name: string,
): number[] {
  const t = text.trim();
  if (!t.startsWith("[") || !t.endsWith("]")) throw new Error(`${name} is not an array literal`);
  const inner = t.slice(1, -1).trim();
  const parts = inner === "" ? [] : inner.split(",");
  if (parts.length < len.min || parts.length > len.max) {
    throw new Error(`${name} has ${parts.length} values, outside [${len.min}, ${len.max}]`);
  }
  return parts.map((p, i) => intIn(p, value.lo, value.hi, `${name}[${i}]`));
}

/** Runs a throwing check and reports its message, or null when the input holds. */
export function checkInput(check: () => void): string | null {
  try {
    check();
    return null;
  } catch (e: unknown) {
    return e instanceof Error ? e.message : String(e);
  }
}

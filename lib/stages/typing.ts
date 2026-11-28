/**
 * Desktop Build (GDD §4): the player types each component from memory. A typed component is checked against the
 * reference token by token, so comments, whitespace and line breaks never matter, but every identifier, literal and
 * operator does.
 */

export interface Token {
  text: string;
  /** 1-based line in the typed text, for feedback. */
  line: number;
}

/**
 * Longest operators first, so `->` is never read as `-` then `>`. `>>` is deliberately absent: it reads as two `>`,
 * so `vector<vector<int>>` and `vector<vector<int> >` compare equal.
 */
const OPERATORS = [
  "<<=", ">>=", "...", "->*",
  "::", "->", "++", "--", "<<", "<=", ">=", "==", "!=", "&&", "||", "+=", "-=", "*=", "/=", "%=", "&=", "|=", "^=",
];
const IDENT = /[A-Za-z_]\w*/y;
const NUMBER = /(?:0[xX][\da-fA-F']+|\d[\d']*(?:\.\d*)?(?:[eE][+-]?\d+)?|\.\d+(?:[eE][+-]?\d+)?)[uUlLfF]*/y;
const QUOTED = /(["'])(?:\\.|(?!\1)[^\\\n])*\1/y;

function matchAt(re: RegExp, src: string, i: number): string | null {
  re.lastIndex = i;
  const m = re.exec(src);
  return m ? m[0] : null;
}

/** Split C++ source into tokens, dropping comments and whitespace. */
export function tokenize(src: string): Token[] {
  const out: Token[] = [];
  let line = 1;
  let i = 0;
  while (i < src.length) {
    const c = src[i];
    if (c === "\n") {
      line += 1;
      i += 1;
    } else if (/\s/.test(c)) {
      i += 1;
    } else if (src.startsWith("//", i)) {
      const end = src.indexOf("\n", i);
      i = end < 0 ? src.length : end;
    } else if (src.startsWith("/*", i)) {
      const end = src.indexOf("*/", i + 2);
      const stop = end < 0 ? src.length : end + 2;
      line += (src.slice(i, stop).match(/\n/g) ?? []).length;
      i = stop;
    } else {
      const text = matchAt(IDENT, src, i) ?? matchAt(NUMBER, src, i) ?? matchAt(QUOTED, src, i) ?? OPERATORS.find((op) => src.startsWith(op, i)) ?? c;
      out.push({ text, line });
      i += text.length;
    }
  }
  return out;
}

export type TypedCheck =
  | { ok: true }
  /** `at` is the first differing token of the typed text (null when the typed text ended too early). */
  | { ok: false; at: Token | null; reason: "differs" | "short" | "long" };

/** Compare typed code with a component's reference lines. Feedback names the player's token, never the reference's. */
export function checkTyped(typed: string, reference: readonly string[]): TypedCheck {
  const got = tokenize(typed);
  const want = tokenize(reference.join("\n"));
  const n = Math.min(got.length, want.length);
  for (let k = 0; k < n; k++) {
    if (got[k].text !== want[k].text) return { ok: false, at: got[k], reason: "differs" };
  }
  if (got.length < want.length) return { ok: false, at: null, reason: "short" };
  if (got.length > want.length) return { ok: false, at: got[n], reason: "long" };
  return { ok: true };
}

/** One sentence of feedback for a failed check. */
export function describeCheck(check: TypedCheck): string {
  if (check.ok) return "Matches the reference.";
  if (check.reason === "short") return "Something is missing: the component stops before it is complete.";
  const at = check.at;
  if (!at) return "This does not match the reference.";
  return check.reason === "long"
    ? `Extra code from line ${at.line} (\`${at.text}\`) onwards: this component ends earlier.`
    : `First difference on line ${at.line}, at \`${at.text}\`.`;
}

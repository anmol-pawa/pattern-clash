/** Battle-stage types (GDD §4). `StageProblem` is what `lib/content/load.ts` builds from a package (GDD §6). */
import type { CardDef, HiddenGroup, Lane, Phase, Threat } from "@/lib/battle/types";
import type { FunctionSpec } from "@/lib/judge/harness/driver";

export interface Choice {
  prompt: string;
  options: readonly string[];
  answer: number;
}

export interface Sample {
  input: string;
  output: string;
  note?: string;
}

export interface ComponentCard {
  id: string;
  title: string;
  /** The component's lines in their correct order. */
  lines: readonly string[];
  /** Edge-guard components must be placed cleanly for the edge hidden group to pass. */
  edge: boolean;
  why: Choice;
  mistake: string;
}

export interface Followup extends Choice {
  note: string;
}

export interface StageProblem {
  slug: string;
  title: string;
  /** problem.md paragraphs; `code` spans are marked with backticks. */
  statement: readonly string[];
  constraints: readonly string[];
  samples: readonly Sample[];
  /** The LeetCode-style signature the judge harness wraps (lib/judge/harness/driver.ts). */
  driver: FunctionSpec;
  /** Card id of the pattern that cracks this problem. */
  pattern: string;
  deck: readonly CardDef[];
  threats: readonly Threat[];
  brute: Choice & { note: string };
  components: readonly ComponentCard[];
  complexity: { time: Choice; space: Choice; derivation: Choice };
  explanation: string;
  followups: readonly Followup[];
}

export type StageName = "scout" | "brute" | "build" | "prove" | "overtime" | "results";
export type BuildStep = "place" | "why" | "review" | "judging";
/** Mobile places shuffled lines (Parsons); desktop types each component from memory. */
export type BuildMode = "parsons" | "type";
export type ProveStep = "complexity" | "explain";

export interface ComponentProgress {
  placed: number;
  mistakes: number;
  why: number | null;
  /** Type mode: the player revealed the reference instead of typing it. */
  peeked: boolean;
  /** Type mode: the player kept their own version after it failed the token check. */
  kept: boolean;
}

/** What the real judge reported for the assembled code (type mode only). */
export interface JudgeSummary {
  verdict: string;
  samples: readonly boolean[];
  hidden: Readonly<Record<HiddenGroup, boolean>>;
  /** One line for the player: the first failure, or the compile error. */
  note: string;
}

export interface StageState {
  stage: StageName;
  scout: { picks: string[]; correctAtTick: number | null; timedOut: boolean };
  brute: number | null;
  build: {
    mode: BuildMode;
    index: number;
    step: BuildStep;
    /** Type mode: the text typed for each component. */
    typed: readonly string[];
    /** Type mode: feedback from the last failed check of the current component. */
    checkNote: string | null;
    /** Display order of each component's lines (indices into `lines`), shuffled from the battle seed. */
    order: readonly (readonly number[])[];
    progress: readonly ComponentProgress[];
  };
  prove: {
    step: ProveStep;
    time: number | null;
    space: number | null;
    derivation: number | null;
    text: string;
    confidence: number | null;
    revealed: boolean;
    rubric: readonly boolean[];
  };
  followups: readonly number[];
  phase: Phase;
  judge: JudgeSummary | null;
}

export type StageAction =
  /** `lane` is set when the card was dragged onto the arena (the half it was dropped on); a tap leaves it out. */
  | { type: "pickCard"; cardId: string; handIndex: number; tick: number; lane?: Lane }
  | { type: "scoutTimeout" }
  | { type: "answerBrute"; option: number }
  | { type: "setBuildMode"; mode: BuildMode }
  | { type: "placeLine"; line: number }
  | { type: "typeComponent"; text: string }
  | { type: "checkTyped" }
  | { type: "peekComponent" }
  | { type: "keepMine" }
  | { type: "judged"; result: JudgeSummary }
  | { type: "answerWhy"; option: number }
  | { type: "nextComponent" }
  | { type: "answerComplexity"; field: "time" | "space" | "derivation"; option: number }
  | { type: "toExplain" }
  | { type: "setExplanation"; text: string }
  | { type: "setConfidence"; level: number }
  | { type: "revealModel" }
  | { type: "toggleRubric"; index: number }
  | { type: "submitProve" }
  | { type: "answerFollowup"; option: number }
  | { type: "phaseChanged"; phase: Phase };

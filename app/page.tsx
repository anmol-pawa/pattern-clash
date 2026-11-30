import type { CSSProperties } from "react";
import Link from "next/link";
import index from "@/content/a2z-index.json";
import { packageRefs } from "@/lib/content/problems";
import { openArenas } from "@/lib/curriculum/arena";
import { summarize, type IndexRow } from "@/lib/curriculum/summary";
import styles from "./page.module.css";

const rows = index as IndexRow[];
const summary = summarize(rows);
/** Every arena with a shipped battle; the trophy road (ROADMAP P2.3) replaces this flat list. */
const arenas = openArenas(rows, packageRefs());
const headingId = (arena: number): string => `arena-${arena}-title`;
const playHref = arenas.length > 0 ? `#${headingId(arenas[0].arena)}` : "#";
/** The two lanes of the backdrop field, as fractions of the screen width. */
const LANE_X = ["28%", "72%"] as const;

export default function TitleScreen() {
  return (
    <main className={styles.screen}>
      <div className={styles.field} aria-hidden="true">
        {LANE_X.map((x) => (
          <span key={x} className={styles.path} style={{ "--x": x } as CSSProperties} />
        ))}
        <span className={styles.river}>
          {LANE_X.map((x) => (
            <span key={x} className={styles.bridge} style={{ "--x": x } as CSSProperties} />
          ))}
        </span>
      </div>

      <header className={styles.hero}>
        <svg className={styles.emblem} viewBox="0 0 200 200" aria-hidden="true">
          {/* An original castle keep with a gold crown: the arena's two towers meet at the crown. */}
          <ellipse cx="100" cy="178" rx="70" ry="12" fill="#000" opacity="0.3" />
          <rect x="34" y="150" width="132" height="26" rx="8" fill="#7d8393" stroke="#4c5160" strokeWidth="4" />
          <rect x="52" y="78" width="96" height="76" fill="#b8bdc9" stroke="#4c5160" strokeWidth="4" />
          <rect x="46" y="66" width="108" height="18" fill="#3d8bfd" stroke="#22569e" strokeWidth="4" />
          <rect x="46" y="44" width="18" height="22" fill="#b8bdc9" stroke="#4c5160" strokeWidth="4" />
          <rect x="91" y="44" width="18" height="22" fill="#b8bdc9" stroke="#4c5160" strokeWidth="4" />
          <rect x="136" y="44" width="18" height="22" fill="#b8bdc9" stroke="#4c5160" strokeWidth="4" />
          <rect x="84" y="114" width="32" height="40" rx="16" fill="#4c5160" />
          <rect x="62" y="96" width="16" height="9" fill="#7d8393" />
          <rect x="122" y="128" width="16" height="9" fill="#7d8393" />
          <polygon points="62,40 62,12 80,26 100,4 120,26 138,12 138,40" fill="#ffd84d" stroke="#b8860b" strokeWidth="4" strokeLinejoin="round" />
          <circle cx="100" cy="28" r="5" fill="#e5484d" />
        </svg>
        <h1 className={styles.title}>
          Pattern <span>Clash</span>
        </h1>
        <p className={styles.tagline}>Read the lane. Name the pattern. Build the answer in C++.</p>
      </header>

      <a className={styles.play} href={playHref}>
        Play
      </a>

      <dl className={styles.stats}>
        <div>
          <dt>Arenas</dt>
          <dd>{summary.arenas}</dd>
        </div>
        <div>
          <dt>Battles</dt>
          <dd>{summary.problems}</dd>
        </div>
        <div>
          <dt>Lessons</dt>
          <dd>{summary.lessons}</dd>
        </div>
      </dl>

      {arenas.map((arena) => (
        <section key={arena.arena} className={styles.arena} aria-labelledby={headingId(arena.arena)}>
          <div className={styles.arenaHead}>
            <h2 id={headingId(arena.arena)}>
              Arena {arena.arena} <span>{arena.name}</span>
            </h2>
            <p>
              {arena.battles.length} of {arena.problems} battles open
            </p>
          </div>
          <ol className={styles.battles}>
            {arena.battles.map((b, i) => (
              <li key={b.slug}>
                <Link className={styles.battle} href={`/battle/${b.slug}`}>
                  <span className={styles.order} aria-hidden="true">
                    {i + 1}
                  </span>
                  <span className={styles.battleTitle}>{b.title}</span>
                  <span className={styles.tier} data-tier={b.difficulty}>
                    {b.difficulty}
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        </section>
      ))}
      {arenas.length > 0 && <p className={styles.soon}>More arenas open as their battles ship.</p>}
    </main>
  );
}

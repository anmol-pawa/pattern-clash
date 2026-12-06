import { expect, test } from "@playwright/test";
import { problemOrThrow } from "../lib/content/testing";

/** Arena 1 battles in sheet order (rows 30, 31). */
const ARENA_1 = ["kite-loom", "mirror-plate", "tile-yard", "echo-lock", "drill-ranks", "stair-herald", "relay-lanterns", "tide-motto", "moss-rings", "flag-ledger", "gate-tally"];
/** Arena 2 battles in sheet order (rows 32-37). */
const ARENA_2 = ["drift-shelf", "night-regatta", "tidy-crews", "quarry-pick"];
/** Arena 3 battles in sheet order (rows 39-48, 50, 53, 54, 56). */
const ARENA_3 = ["highest-reading", "second-summit", "ticket-roll", "banner-wheel", "empty-slots-last", "guild-muster", "lantern-census", "pair-to-target", "beacon-bands", "richest-run"];
const OPEN: readonly (readonly [number, readonly string[]])[] = [
  [1, ARENA_1],
  [2, ARENA_2],
  [3, ARENA_3],
];

// Vercel Analytics / Speed Insights scripts only exist on Vercel; locally they 404.
const IGNORED = /_vercel\/(insights|speed-insights)|Failed to load resource/;

test("title screen renders, fits the viewport and logs no errors", async ({ page }, info) => {
  const errors: string[] = [];
  page.on("console", (msg) => {
    if (msg.type() === "error" && !IGNORED.test(msg.text())) errors.push(msg.text());
  });
  page.on("pageerror", (err) => errors.push(err.message));

  await page.goto("/");
  await expect(page.getByRole("heading", { name: /pattern clash/i })).toBeVisible();
  for (const [arena, slugs] of OPEN) {
    const list = page.getByRole("region", { name: new RegExp(`^arena ${arena} `, "i") }).getByRole("link");
    await expect(list).toHaveCount(slugs.length);
    for (const [i, slug] of slugs.entries()) {
      await expect(list.nth(i)).toHaveAttribute("href", `/battle/${slug}`);
      const box = await list.nth(i).boundingBox();
      expect(box?.height ?? 0).toBeGreaterThanOrEqual(44);
    }
  }
  // Play jumps to the first open arena.
  await expect(page.getByRole("link", { name: "Play" })).toHaveAttribute("href", "#arena-1-title");

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);

  const manifest = await page.request.get("/manifest.webmanifest");
  expect(manifest.ok()).toBe(true);

  await page.screenshot({ path: `test-results/title-${info.project.name}.png`, fullPage: true });
  expect(errors).toEqual([]);
});

for (const slug of [...ARENA_1, ...ARENA_3]) {
  test(`the title screen opens ${slug} in Scout`, async ({ page }) => {
    const { title } = problemOrThrow(slug);
    await page.goto("/");
    await page.locator(`a[href="/battle/${slug}"]`).click();
    await expect(page).toHaveURL(new RegExp(`/battle/${slug}$`));
    await expect(page.locator("main[data-stage=scout]")).toBeVisible();
    await expect(page.getByRole("heading", { name: title })).toBeVisible();
  });
}

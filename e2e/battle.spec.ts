import { expect, test, type Page } from "@playwright/test";
import { problemOrThrow } from "../lib/content/testing";

const P = problemOrThrow("pair-to-target");

test.describe.configure({ timeout: 360_000 });

const stage = (page: Page, name: string) => expect(page.locator(`main[data-stage=${name}]`)).toBeVisible();
const pick = (page: Page, legend: string, option: string) =>
  page.getByRole("group", { name: legend }).getByRole("button", { name: option, exact: true }).click();

test("one problem plays end to end: scout, brute, build, prove, explain, overtime, results", async ({ page }, info) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error" && !/_vercel|Failed to load resource/.test(m.text())) errors.push(m.text());
  });
  const shot = (name: string) => page.screenshot({ path: `test-results/battle-${info.project.name}-${name}.png`, fullPage: false });

  await page.goto("/");
  await page.locator(`a[href="/battle/${P.slug}"]`).click();
  await stage(page, "scout");
  await page.waitForSelector("[data-ready=true]");
  await expect(page.getByRole("heading", { name: P.title })).toBeVisible();
  await shot("scout");

  // Scout: play the right pattern card from the hand.
  await page.getByRole("button", { name: /^Hashing, costs/ }).click();
  await stage(page, "brute");
  await pick(page, P.brute.prompt, P.brute.options[P.brute.answer]);

  await stage(page, "build");
  const isTyping = info.project.name === "desktop";
  for (const [i, comp] of P.components.entries()) {
    if (isTyping) {
      // Desktop: type the component into CodeMirror and check it. The first one is typed wrong once on purpose.
      const editor = page.getByLabel(`Type the ${comp.title} component`);
      await editor.click();
      if (i === 0) {
        await page.keyboard.type("map<int, int> seen;");
        await page.getByRole("button", { name: "Check", exact: true }).click();
        await expect(page.getByText("First difference on line 1, at `map`.")).toBeVisible();
        await expect(page.getByRole("button", { name: "Keep mine" })).toBeVisible();
        await shot("build-feedback");
        await editor.click();
        await page.keyboard.press("ControlOrMeta+a");
        await page.keyboard.press("Delete");
      }
      for (const [k, line] of comp.lines.entries()) {
        if (k > 0) await page.keyboard.press("Enter");
        await page.keyboard.type(line.trim());
      }
      if (i === 2) await shot("build");
      await page.getByRole("button", { name: "Check", exact: true }).click();
    } else {
      // Phones: tap each component's lines into order.
      for (const line of comp.lines) {
        await page.getByRole("group", { name: "Lines to place" }).getByRole("button", { name: line.trim(), exact: true }).click();
      }
      if (i === 2) await shot("build");
    }
    await pick(page, comp.why.prompt, comp.why.options[comp.why.answer]);
    await expect(page.getByText(isTyping && i === 0 ? "Not clean" : "Clean build")).toBeVisible();
    await page.getByRole("button", { name: i === P.components.length - 1 ? "Run samples" : "Next component" }).click();
  }
  if (isTyping) {
    // The real judge compiles the typed code in a worker (cold toolchain download included) and runs every group.
    await expect(page.getByText("Judge: Every sample and hidden test passed.")).toBeVisible({ timeout: 240_000 });
  }

  // Prove and explain.
  await stage(page, "prove");
  const { time, space, derivation } = P.complexity;
  await pick(page, time.prompt, time.options[time.answer]);
  await pick(page, space.prompt, space.options[space.answer]);
  await pick(page, derivation.prompt, derivation.options[derivation.answer]);
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByLabel("Explain your approach in under a minute").fill("One pass. Map each seen value to its index and look up target minus the current value before inserting it.");
  await pick(page, "How sure are you?", "Fairly sure");
  await page.getByRole("button", { name: "Show model answer" }).click();
  await page.getByRole("checkbox", { name: "Approach" }).check();
  await page.getByRole("checkbox", { name: "Time and space" }).check();
  await shot("prove");
  await page.getByRole("button", { name: "Submit" }).click();

  // Overtime follow-ups.
  await stage(page, "overtime");
  for (const f of P.followups) await pick(page, f.prompt, f.options[f.answer]);

  await stage(page, "results");
  await expect(page.getByText("MASTERED · 3/3 crowns")).toBeVisible();
  await expect(page.getByText(`${P.followups.length}/${P.followups.length}`)).toBeVisible();
  await shot("results");

  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBeLessThanOrEqual(0);
  expect(errors).toEqual([]);
});

for (const slug of ["kite-loom", "mirror-plate", "tile-yard", "echo-lock", "drill-ranks", "stair-herald", "relay-lanterns", "tide-motto", "moss-rings", "flag-ledger", "gate-tally", "drift-shelf", "night-regatta", "tidy-crews", "quarry-pick", "highest-reading", "second-summit", "ticket-roll", "banner-wheel", "empty-slots-last", "guild-muster", "lantern-census", "beacon-bands", "richest-run"]) {
  test(`the ${slug} package opens in Scout with its statement and a full hand`, async ({ page }, info) => {
    const Q = problemOrThrow(slug);
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => {
      if (m.type() === "error" && !/_vercel|Failed to load resource/.test(m.text())) errors.push(m.text());
    });
    await page.goto(`/battle/${slug}`);
    await stage(page, "scout");
    await page.waitForSelector("[data-ready=true]");
    await expect(page.getByRole("heading", { name: Q.title })).toBeVisible();
    await expect(page.getByText(Q.constraints[0])).toBeVisible();
    await expect(page.getByRole("button", { name: /, costs \d/ })).toHaveCount(4);
    await page.screenshot({ path: `test-results/battle-${info.project.name}-${slug}-scout.png`, fullPage: false });
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBeLessThanOrEqual(0);
    expect(errors).toEqual([]);
  });
}

test("dragging the right card onto the arena plays it, and a card dropped off the arena is not played", async ({ page }, info) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(`/battle/${P.slug}`);
  await stage(page, "scout");
  await page.waitForSelector("[data-ready=true]");
  const card = page.getByRole("button", { name: /^Hashing, costs/ });
  await card.scrollIntoViewIfNeeded();
  const from = await card.boundingBox();
  const arena = await page.locator("[data-arena]").boundingBox();
  if (!from || !arena) throw new Error("card or arena not laid out");
  const start = { x: from.x + from.width / 2, y: from.y + from.height / 2 };

  // Dropped back on the panel: nothing is played.
  await page.mouse.move(start.x, start.y);
  await page.mouse.down();
  await page.mouse.move(start.x + 30, start.y + 30, { steps: 4 });
  await page.mouse.up();
  await stage(page, "scout");

  // Dragged onto the arena: the ghost card follows, and letting go plays it.
  await page.mouse.move(start.x, start.y);
  await page.mouse.down();
  // A point inside the arena that is also inside the viewport.
  const top = Math.max(arena.y, 0);
  const target = { x: arena.x + arena.width * 0.3, y: Math.min(top + 80, arena.y + arena.height - 10) };
  await page.mouse.move(target.x, target.y, { steps: 8 });
  await page.screenshot({ path: `test-results/battle-${info.project.name}-drag.png`, fullPage: false });
  await page.mouse.up();
  await stage(page, "brute");
  // Dropped on the left half: the pattern hit lands on the left tower, as a tap does.
  await expect(page.locator("[data-arena]")).toHaveAttribute("data-hp-left", "50");
  await expect(page.locator("[data-arena]")).toHaveAttribute("data-hp-right", "100");
  expect(errors).toEqual([]);
});

test("dropping the right card on the right lane sends the pattern hit to the right tower", async ({ page }, info) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(`/battle/${P.slug}`);
  await stage(page, "scout");
  await page.waitForSelector("[data-ready=true]");
  const card = page.getByRole("button", { name: /^Hashing, costs/ });
  await card.scrollIntoViewIfNeeded();
  const from = await card.boundingBox();
  const arena = await page.locator("[data-arena]").boundingBox();
  if (!from || !arena) throw new Error("card or arena not laid out");
  await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2);
  await page.mouse.down();
  const top = Math.max(arena.y, 0);
  await page.mouse.move(arena.x + arena.width * 0.75, Math.min(top + 80, arena.y + arena.height - 10), { steps: 8 });
  await page.mouse.up();
  await stage(page, "brute");
  await expect(page.locator("[data-arena]")).toHaveAttribute("data-hp-right", "50");
  await expect(page.locator("[data-arena]")).toHaveAttribute("data-hp-left", "100");
  // Let the champion march up the right lane before the screenshot.
  await page.waitForTimeout(1500);
  await page.locator("[data-arena]").scrollIntoViewIfNeeded();
  await page.screenshot({ path: `test-results/battle-${info.project.name}-right-lane.png`, fullPage: false });
  expect(errors).toEqual([]);
});

test("an unknown battle slug shows the not-found page", async ({ page }) => {
  // With Cache Components the shell may already be streaming (200) when notFound() runs, so check what renders.
  await page.goto("/battle/no-such-problem");
  await expect(page.getByText("This page could not be found.")).toBeVisible();
  await expect(page.locator("main[data-stage]")).toHaveCount(0);
});

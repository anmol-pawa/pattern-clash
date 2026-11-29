import { expect, test } from "@playwright/test";
import { problemOrThrow } from "../lib/content/testing";

/** Arena 3 battles in sheet order (rows 39, 45, 53, 54, 56). */
const ARENA_3 = ["highest-reading", "empty-slots-last", "pair-to-target", "beacon-bands", "richest-run"];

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
  const list = page.getByRole("region", { name: /arena 3/i }).getByRole("link");
  await expect(list).toHaveCount(ARENA_3.length);
  for (const [i, slug] of ARENA_3.entries()) {
    await expect(list.nth(i)).toHaveAttribute("href", `/battle/${slug}`);
    const box = await list.nth(i).boundingBox();
    expect(box?.height ?? 0).toBeGreaterThanOrEqual(44);
  }

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);

  const manifest = await page.request.get("/manifest.webmanifest");
  expect(manifest.ok()).toBe(true);

  await page.screenshot({ path: `test-results/title-${info.project.name}.png`, fullPage: true });
  expect(errors).toEqual([]);
});

for (const slug of ARENA_3) {
  test(`the title screen opens ${slug} in Scout`, async ({ page }) => {
    const { title } = problemOrThrow(slug);
    await page.goto("/");
    await page.locator(`a[href="/battle/${slug}"]`).click();
    await expect(page).toHaveURL(new RegExp(`/battle/${slug}$`));
    await expect(page.locator("main[data-stage=scout]")).toBeVisible();
    await expect(page.getByRole("heading", { name: title })).toBeVisible();
  });
}

import { expect, test } from "@playwright/test";

for (const { width, height, hasTouch } of [
  { width: 1280, height: 800, hasTouch: false },
  { width: 844, height: 390, hasTouch: true },
]) {
  test.describe(`dense board at ${width} × ${height}`, () => {
    test.use({ viewport: { width, height }, hasTouch });

    test("neighboring cells toggle independently and Clear preserves the fixture", async ({ page }) => {
      await page.goto("/?review=dense");
      const area = page.getByRole("region", { name: "Fretboard scroll area" });
      const board = area.getByRole("group", { name: "Fretboard neck" });
      const inspector = page.getByRole("region", { name: "Selected notes" });
      const rows = inspector.locator("tbody").getByRole("row");
      const fixtureLabels = board.locator("[data-note-label], [data-open-string-label]");
      const pressed = board.getByRole("button", { pressed: true });
      const clear = inspector.getByRole("button", { name: "Clear selection" });
      await expect(fixtureLabels).toHaveCount(108);
      await expect(pressed).toHaveCount(0);

      for (const fret of [1, 12, 17]) {
        const upper = board.getByRole("button", { name: new RegExp(`^String 1, fret ${fret}, `) });
        const lower = board.getByRole("button", { name: new RegExp(`^String 2, fret ${fret}, `) });
        if (hasTouch && fret === 17) {
          expect(await area.evaluate(el => el.scrollLeft)).toBe(0);
          await expect(upper).not.toBeInViewport({ ratio: 1 });
          await area.evaluate(el => { el.scrollLeft = el.scrollWidth; });
          expect(await area.evaluate(el => el.scrollLeft)).toBeGreaterThan(0);
          await expect(upper).toBeInViewport({ ratio: 1 });
          await expect(lower).toBeInViewport({ ratio: 1 });
        }

        const activateNearBoundary = async (side: "upper" | "lower") => {
          const box = (await (side === "upper" ? upper : lower).boundingBox())!;
          const x = box.x + box.width / 2;
          const y = side === "upper" ? box.y + box.height - 2 : box.y + 2;
          if (hasTouch) await page.touchscreen.tap(x, y);
          else await page.mouse.click(x, y);
        };
        const marker = board.locator(`[data-note-string-id="1"][data-note-fret="${fret}"] circle`);
        await expect(marker).toHaveAttribute("fill", "#D5C4A1");
        await activateNearBoundary("upper");
        await expect(upper).toHaveAttribute("aria-pressed", "true");
        await expect(marker).toHaveAttribute("fill", "#F5BC62");
        await expect(rows).toHaveCount(1);
        await expect(rows.first().getByRole("cell").nth(0)).toHaveText("1");
        await expect(rows.first().getByRole("cell").nth(1)).toHaveText(String(fret));

        await activateNearBoundary("lower");
        await expect(upper).toHaveAttribute("aria-pressed", "true");
        await expect(lower).toHaveAttribute("aria-pressed", "true");
        await expect(rows).toHaveCount(2);
        await expect(rows.nth(1).getByRole("cell").nth(0)).toHaveText("2");
        await expect(rows.nth(1).getByRole("cell").nth(1)).toHaveText(String(fret));
        if (hasTouch && fret === 17) {
          await page.screenshot({ path: ".local/neck-review/dense-selection-844.png", fullPage: true });
        }

        await activateNearBoundary("upper");
        await expect(upper).toHaveAttribute("aria-pressed", "false");
        await expect(lower).toHaveAttribute("aria-pressed", "true");
        await expect(rows).toHaveCount(1);
        await expect(rows.first().getByRole("cell").nth(0)).toHaveText("2");
        if (hasTouch) await clear.tap();
        else await clear.click();
        await expect(pressed).toHaveCount(0);
        await expect(rows).toHaveCount(0);
        await expect(inspector.getByText("No notes selected.")).toBeVisible();
        await expect(fixtureLabels).toHaveCount(108);
        await expect(board.locator('[data-note-label] circle[fill="#D5C4A1"]')).toHaveCount(102);
      }
    });
  });
}

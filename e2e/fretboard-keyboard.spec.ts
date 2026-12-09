import { expect, test } from "@playwright/test";

test("the fretboard has one Tab stop and arrows move focus independently of selection", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/");
  const board = page.getByRole("group", { name: "Fretboard neck" });
  const cell = (stringId: number, fret: number) => board.getByRole("button", {
    name: new RegExp(`^String ${stringId}, fret ${fret}, `),
  });
  const open = board.getByRole("button", { name: "String 1, fret 0, E4" });
  const clear = page.getByRole("button", { name: "Clear selection" });
  const rows = page.getByRole("region", { name: "Selected notes" }).locator("tbody").getByRole("row");
  const press = (key: string) => page.keyboard.press(key);

  // Place a control after the board to observe Tab exit and reverse entry.
  await page.getByRole("main").evaluate(main => {
    const button = main.ownerDocument.createElement("button");
    button.textContent = "After fretboard";
    main.after(button);
  });
  const after = page.getByRole("button", { name: "After fretboard" });
  await expect(board.getByRole("button")).toHaveCount(108);
  await expect(board.locator('[tabindex="0"]')).toHaveCount(1);
  await press("Tab");
  await expect(open).toBeFocused();
  await press("ArrowLeft");
  await press("ArrowUp");
  await expect(open).toBeFocused();

  await press("Enter");
  await expect(open).toHaveAttribute("aria-pressed", "true");
  await expect(rows).toHaveCount(1);
  await expect(rows.first().getByRole("cell")).toHaveText(["1", "0", "E4"]);
  await press("ArrowRight");
  await expect(cell(1, 1)).toBeFocused();
  await press("ArrowDown");
  await expect(cell(2, 1)).toBeFocused();
  await expect(open).toHaveAttribute("aria-pressed", "true");
  await expect(rows).toHaveCount(1);
  await press("Space");
  await expect(cell(2, 1)).toHaveAttribute("aria-pressed", "true");
  await expect(rows).toHaveCount(2);
  await expect(rows.nth(1).getByRole("cell")).toHaveText(["2", "1", "C4"]);
  await press("Space");
  await expect(cell(2, 1)).toHaveAttribute("aria-pressed", "false");
  await expect(rows).toHaveCount(1);

  for (let index = 0; index < 5; index++) await press("ArrowDown");
  for (let index = 0; index < 17; index++) await press("ArrowRight");
  await expect(cell(6, 17)).toBeFocused();
  await expect(board.locator('[tabindex="0"]')).toHaveCount(1);
  await press("Tab");
  await expect(after).toBeFocused();
  await press("Shift+Tab");
  await expect(cell(6, 17)).toBeFocused();
  await press("Shift+Tab");
  await expect(clear).toBeFocused();
  await press("Tab");
  await expect(cell(6, 17)).toBeFocused();
});

test("keyboard focus reveals the entire last fret cell in landscape", async ({ page }) => {
  await page.setViewportSize({ width: 844, height: 390 });
  await page.goto("/");
  const scroll = page.getByRole("region", { name: "Fretboard scroll area" });
  const last = scroll.getByRole("button", { name: "String 1, fret 17, A5" });
  const bounds = () => last.evaluate(cell => {
    const area = cell.closest('[aria-label="Fretboard scroll area"]')!;
    const areaBounds = area.getBoundingClientRect();
    const cellBounds = cell.getBoundingClientRect();
    const left = areaBounds.left + area.clientLeft;
    const top = areaBounds.top + area.clientTop;
    return {
      scrollLeft: area.scrollLeft,
      leftGap: cellBounds.left - left,
      topGap: cellBounds.top - top,
      rightGap: left + area.clientWidth - cellBounds.right,
      bottomGap: top + area.clientHeight - cellBounds.bottom,
    };
  });

  expect((await bounds()).rightGap).toBeLessThan(0);
  await expect(last).toHaveCSS("stroke", "none");
  await page.keyboard.press("Tab");
  await expect(scroll.getByRole("button", { name: "String 1, fret 0, E4" })).toBeFocused();
  for (let fret = 0; fret < 17; fret++) await page.keyboard.press("ArrowRight");
  await expect(last).toBeFocused();
  await expect(last).not.toHaveCSS("stroke", "none");
  const { scrollLeft, leftGap, topGap, rightGap, bottomGap } = await bounds();
  expect(scrollLeft).toBeGreaterThan(0);
  for (const gap of [leftGap, topGap, rightGap, bottomGap]) expect(gap).toBeGreaterThanOrEqual(0);
  expect(await page.locator("html").evaluate(el => el.scrollWidth)).toBe(844);
  await page.screenshot({ path: ".local/neck-review/keyboard-fret-17-844.png" });
});

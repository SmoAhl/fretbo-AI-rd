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
  await expect(page.getByRole("tab", { name: "Notes", exact: true })).toBeFocused();
  await press("Tab");
  await expect(page.getByRole("combobox", { name: "Note overlay" })).toBeFocused();
  await press("Tab");
  await expect(page.getByRole("combobox", { name: "Note spelling" })).toBeFocused();
  await press("Tab");
  await expect(page.getByRole("checkbox", { name: "Label octave number" })).toBeFocused();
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
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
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

test("portrait arrow keys follow the rotated board on screen", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const board = page.getByRole("group", { name: "Fretboard neck" });
  const cell = (stringId: number, fret: number) => board.getByRole("button", {
    name: new RegExp(`^String ${stringId}, fret ${fret}, `),
  });
  const start = cell(1, 0);
  const press = (key: string) => page.keyboard.press(key);

  await press("Tab");
  await press("Tab");
  await press("Tab");
  await press("Tab");
  await press("Tab");
  await expect(start).toBeFocused();
  await press("Enter");
  await expect(start).toHaveAttribute("aria-pressed", "true");
  for (const key of ["ArrowUp", "ArrowRight"]) {
    await press(key);
    await expect(start).toBeFocused();
  }

  const steps = [
    { key: "ArrowDown", string: 1, fret: 1, axis: "y", sign: 1 },
    { key: "ArrowLeft", string: 2, fret: 1, axis: "x", sign: -1 },
    { key: "ArrowUp", string: 2, fret: 0, axis: "y", sign: -1 },
    { key: "ArrowRight", string: 1, fret: 0, axis: "x", sign: 1 },
  ] as const;
  for (const { key, string, fret, axis, sign } of steps) {
    const before = (await board.locator(":focus").boundingBox())!;
    await press(key);
    const next = cell(string, fret);
    await expect(next).toBeFocused();
    const after = (await next.boundingBox())!;
    const center = (box: typeof after) => ({
      x: box.x + box.width / 2,
      y: box.y + box.height / 2,
    });
    expect(sign * (center(after)[axis] - center(before)[axis])).toBeGreaterThan(0);
    const perpendicular = axis === "x" ? "y" : "x";
    expect(center(after)[perpendicular]).toBeCloseTo(center(before)[perpendicular], 1);
  }

  await press("ArrowDown");
  await press("ArrowLeft");
  const interior = cell(2, 1);
  await expect(interior).toBeFocused();
  await expect(interior).not.toHaveCSS("stroke", "none");
  await expect(interior).toHaveAttribute("aria-pressed", "false");
  await page.screenshot({ path: ".local/neck-review/keyboard-focus-390.png" });

  for (let string = 2; string < 6; string++) await press("ArrowLeft");
  await expect(cell(6, 1)).toBeFocused();
  await press("ArrowLeft");
  await expect(cell(6, 1)).toBeFocused();
  for (let fret = 1; fret < 17; fret++) await press("ArrowDown");
  await expect(cell(6, 17)).toBeFocused();
  await press("ArrowDown");
  await expect(cell(6, 17)).toBeFocused();
  await expect(board.locator('[tabindex="0"]')).toHaveCount(1);
  await expect(board.getByRole("button", { pressed: true })).toHaveCount(1);
  await expect(start).toHaveAttribute("aria-pressed", "true");
});

import { expect, test } from "@playwright/test";

test("equal E4 pitches toggle independently across their full cells", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/");
  const board = page.getByRole("group", { name: "Fretboard neck" });
  const open = board.locator('[data-open-string-id="1"]');
  const fretted = board.locator('[data-note-string-id="2"][data-note-fret="5"]');
  const nut = (await board.locator('rect[fill="#E8DCC2"]').boundingBox())!;
  const highE = (await board.locator('[data-string-id="1"]').boundingBox())!;
  const b = (await board.locator('[data-string-id="2"]').boundingBox())!;
  const leftWire = (await board.locator('[data-fret-wire="4"]').boundingBox())!;
  const clickOpen = () => page.mouse.click(nut.x + nut.width / 2, highE.y);
  const clickFretted = () => page.mouse.click(leftWire.x + 3, b.y + 3);

  await expect(board.locator('[data-active="true"], [data-note-label]')).toHaveCount(0);
  await clickOpen();
  await clickFretted();
  await expect(open).toHaveAttribute("fill", "#D5C4A1");
  await expect(open.locator("+ text")).toHaveText("E4");
  await expect(fretted).toBeVisible();
  await expect(fretted).toHaveText("E4");
  await page.screenshot({ path: ".local/neck-review/selected-e4-pair.png" });

  await clickOpen();
  await expect(open).toHaveAttribute("fill", "#41362E");
  await expect(fretted).toBeVisible();
  await clickOpen();
  await clickFretted();
  await expect(open).toHaveAttribute("fill", "#D5C4A1");
  await expect(fretted).toHaveCount(0);
  await page.reload();
  await expect(board.locator('[data-active="true"], [data-note-label]')).toHaveCount(0);
});

test("the inspector follows cell selection and clears the whole board", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/");

  const board = page.getByRole("group", { name: "Fretboard neck" });
  const inspector = page.getByRole("region", { name: "Selected notes" });
  const empty = inspector.getByText("No notes selected.");
  const clear = inspector.getByRole("button", { name: "Clear selection" });
  const rows = inspector.locator("tbody").getByRole("row");
  const nut = (await board.locator('rect[fill="#E8DCC2"]').boundingBox())!;
  const highE = (await board.locator('[data-string-id="1"]').boundingBox())!;
  const b = (await board.locator('[data-string-id="2"]').boundingBox())!;
  const wire4 = (await board.locator('[data-fret-wire="4"]').boundingBox())!;
  const wire16 = (await board.locator('[data-fret-wire="16"]').boundingBox())!;
  const clickOpen = () => page.mouse.click(nut.x + nut.width / 2, highE.y);

  await expect(empty).toBeVisible();
  await expect(clear).toBeDisabled();
  await clickOpen();
  await page.mouse.click(wire4.x + 3, b.y + 3);
  await expect(rows).toHaveCount(2);
  await expect(rows.nth(0).getByRole("cell")).toHaveText(["1", "0", "E4"]);
  await expect(rows.nth(1).getByRole("cell")).toHaveText(["2", "5", "E4"]);

  await page.mouse.click(wire16.x + 3, highE.y);
  await expect(rows).toHaveCount(3);
  await expect(rows.nth(0).getByRole("cell")).toHaveText(["1", "0", "E4"]);
  await expect(rows.nth(2).getByRole("cell")).toHaveText(["1", "17", "A5"]);
  await page.screenshot({ path: ".local/neck-review/selection-inspector-1280.png" });

  await clickOpen();
  await expect(rows).toHaveCount(2);
  await expect(rows.nth(0).getByRole("cell")).toHaveText(["2", "5", "E4"]);
  await expect(rows.nth(1).getByRole("cell")).toHaveText(["1", "17", "A5"]);

  await clickOpen();
  await expect(rows).toHaveCount(3);
  await expect(board.locator('[data-active="true"], [data-note-label]')).toHaveCount(3);
  await clear.click();
  await expect(empty).toBeVisible();
  await expect(rows).toHaveCount(0);
  await expect(clear).toBeDisabled();
  await expect(board.locator('[data-active="true"], [data-note-label]')).toHaveCount(0);
});

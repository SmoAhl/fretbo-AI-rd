import { expect, test } from "@playwright/test";
import { board } from "../app/workbench-board.js";
import { findPitchClassLocations } from "../domain/fretboard/fretboard.js";
import { scalePitchClasses } from "../domain/music-theory/scales-and-modes/scales.js";

test("open strings show tuning or the scale note in a single marker", async ({ page }) => {
  await page.setViewportSize({ width: 844, height: 390 });
  await page.goto("/");
  const notes = page.getByRole("tab", { name: "Notes", exact: true });
  const scales = page.getByRole("tab", { name: "Scales", exact: true });
  const overlay = page.getByLabel("Note overlay");
  const neck = page.getByRole("group", { name: "Fretboard neck" });
  const openLabels = neck.locator("[data-open-string-id] + text");
  await overlay.selectOption({ label: "B" });
  await scales.click();
  await expect(openLabels).toHaveText(["E", "B", "G", "D", "A", "E"]);
  await expect(neck.locator('[data-open-string-id][data-active="true"]')).toHaveCount(3);

  await notes.click();
  await overlay.selectOption({ label: "G♯" });
  await scales.click();
  await expect(openLabels).toHaveText(["E", "B", "F𝄪", "D", "A", "E"]);
  await expect(neck.locator('[data-open-string-id][data-active="true"]')).toHaveCount(1);
  await page.getByLabel("Label octave number").check();
  await expect(openLabels).toHaveText(["E4", "B3", "F𝄪3", "D3", "A2", "E2"]);
  const openE = neck.getByRole("button", { name: "String 1, fret 0, E4" });
  await openE.click();
  await expect(openE).toHaveAttribute("aria-pressed", "true");
  await expect(neck.locator('[data-open-string-id="1"]')).toHaveAttribute("data-active", "true");
  await expect(openLabels).toHaveText(["E4", "B3", "F𝄪3", "D3", "A2", "E2"]);
  await page.getByRole("button", { name: "Clear selection" }).click();
  await expect(neck.locator('[data-open-string-id="1"]')).toHaveAttribute("data-active", "false");
  await expect(openLabels).toHaveText(["E4", "B3", "F𝄪3", "D3", "A2", "E2"]);
  await page.screenshot({ path: ".local/neck-review/scales-open-strings-844.png" });
});

test("a single Notes pitch updates Scales after a previous visit", async ({ page }) => {
  await page.goto("/");
  const notes = page.getByRole("tab", { name: "Notes", exact: true });
  const scales = page.getByRole("tab", { name: "Scales", exact: true });
  const overlay = page.getByLabel("Note overlay");
  const spelling = page.getByLabel("Note spelling");
  await scales.click();
  await expect(page.getByText("C major (Ionian)", { exact: true })).toBeVisible();
  await notes.click();
  await spelling.selectOption("flats");
  await overlay.selectOption({ label: "E♭" });
  await scales.click();
  await expect(page.getByText("E♭ major (Ionian)", { exact: true })).toBeVisible();
  const marker = page.getByRole("group", { name: "Fretboard neck" })
    .locator('[data-note-string-id="2"][data-note-fret="4"]');
  await expect(marker).toHaveText("E♭");

  await notes.click();
  await spelling.selectOption("sharps");
  await scales.click();
  await expect(page.getByText("D♯ major (Ionian)", { exact: true })).toBeVisible();
  await expect(marker).toHaveText("D♯");

  await notes.click();
  await overlay.selectOption({ label: "No overlay" });
  await scales.click();
  await expect(page.getByText("D♯ major (Ionian)", { exact: true })).toBeVisible();
});

for (const viewport of [{ width: 1920, height: 880 }, { width: 1280, height: 800 }, { width: 844, height: 390 }, { width: 390, height: 844 }]) {
  test(`identical neck bounds across tabs at ${viewport.width}`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto("/");
    const neck = page.getByRole("group", { name: "Fretboard neck" });
    const surface = neck.locator("[data-neck-surface]");
    const bounds = async () => {
      const box = (await surface.boundingBox())!;
      // Portrait controls wrap differently, but the neck retains its size and horizontal position.
      return viewport.width < 768 ? { width: box.width, height: box.height, x: box.x } : box;
    };
    const before = await bounds();
    await page.getByRole("tab", { name: "Scales", exact: true }).click();
    expect(await bounds()).toEqual(before);
    await expect(neck.locator("[data-tuning-label]")).toHaveCount(0);
    await page.screenshot({ path: `.local/neck-review/scales-fixed-size-${viewport.width}.png` });
    await page.getByRole("tab", { name: "Notes", exact: true }).click();
    expect(await bounds()).toEqual(before);
  });
}

for (const viewport of [{ width: 1280, height: 800 }, { width: 844, height: 390 }]) {
  test(`scale workflow at ${viewport.width}`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto("/");
    const neck = page.getByRole("group", { name: "Fretboard neck" });
    const cell = (address: string) => neck.locator(`[data-fretboard-cell="${address}"]`);
    const addresses = () => neck.locator('[data-note-label], [data-open-string-id][data-active="true"]').evaluateAll(elements => elements.map(el =>
      el.hasAttribute("data-open-string-id") ? el.getAttribute("data-open-string-id") + "-0" : el.getAttribute("data-note-string-id") + "-" + el.getAttribute("data-note-fret")).sort());
    const expected = scalePitchClasses(3, "major").flatMap(pc => findPitchClassLocations(board, pc)).map(l => l.stringId + "-" + l.fret).sort();
    const notesCellBounds = (await cell("1-12").boundingBox())!;
    await page.getByLabel("Note spelling").selectOption("flats");
    await page.getByLabel("Note overlay").selectOption("3");
    await cell("2-0").click();
    await page.getByRole("tab", { name: "Notes", exact: true }).focus();
    await page.keyboard.press("ArrowRight");
    await expect(page.getByRole("tab", { name: "Scales", exact: true })).toBeFocused();
    await expect(page.getByText("E♭ major (Ionian)", { exact: true })).toBeVisible();
    const scalesCellBounds = (await cell("1-12").boundingBox())!;
    expect(scalesCellBounds.width).toBeCloseTo(notesCellBounds.width, 1);
    expect(scalesCellBounds.height).toBeCloseTo(notesCellBounds.height, 1);
    await expect.poll(addresses).toEqual([...expected, "2-0"].sort());
    await expect(cell("2-0")).toHaveAttribute("aria-label", "String 2, fret 0, B3");
    await cell("2-4").click();
    await page.keyboard.press("ArrowRight");
    await expect(cell("2-5")).toBeFocused();
    await expect(cell("2-4")).toHaveAttribute("aria-pressed", "true");
    await page.getByRole("tab", { name: "Notes", exact: true }).click();
    await page.getByLabel("Note overlay").selectOption("9");
    await page.getByRole("tab", { name: "Scales", exact: true }).click();
    await expect(page.getByText("A major (Ionian)", { exact: true })).toBeVisible();
    await expect(cell("2-0")).toHaveAttribute("aria-pressed", "true");
    await expect(cell("2-4")).toHaveAttribute("aria-pressed", "true");
    await page.getByRole("tab", { name: "Notes", exact: true }).click();
    await page.getByLabel("Note overlay").selectOption("3");
    await page.getByLabel("Label octave number").check();
    await page.getByRole("tab", { name: "Scales", exact: true }).click();
    await expect(page.getByText("E♭ major (Ionian)", { exact: true })).toBeVisible();
    await expect(cell("2-5")).toHaveAttribute("tabindex", "0");
    await expect(cell("2-4")).toHaveAttribute("aria-pressed", "true");
    await expect(neck.locator("[data-tuning-label]")).toHaveCount(0);
    await expect(neck.locator('[data-note-string-id="2"][data-note-fret="4"]')).toHaveText("E♭4");
    await cell("2-4").focus();
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("ArrowLeft");
    await page.screenshot({ path: `.local/neck-review/scales-${viewport.width}-start.png` });
    await cell("1-17").focus();
    await expect(cell("1-17")).toBeInViewport({ ratio: 1 });
    await page.screenshot({ path: `.local/neck-review/scales-${viewport.width}-end.png` });
    await page.getByRole("button", { name: "Clear selection" }).click();
    await expect.poll(addresses).toEqual(expected);
    await expect(page.locator("tbody tr")).toHaveCount(0);
    await page.getByLabel("Label octave number").uncheck();
    await page.getByRole("tab", { name: "Notes", exact: true }).click();
    await expect(page.getByLabel("Note overlay")).toHaveValue("3");
    await expect(page.getByLabel("Label octave number")).not.toBeChecked();
  });
}

for (const [query, policy, address, short, registered, title] of [
  ["5", "sharps", "1-6", "B♭", "B♭4", "F"],
  ["7", "flats", "1-2", "F♯", "F♯4", "G"],
  ["7", "flats", "2-2", "C♯", "C♯4", "G"],
  ["5", "sharps", "2-2", "D♭", "D♭4", "F"],
  ["", "sharps", "2-2", "C♯", "C♯4", "C"],
  ["all", "flats", "2-2", "D♭", "D♭4", "C"],
  ["3", "sharps", "2-1", "B♯", "B♯3", "D♯"],
]) {
  test(`spelling ${title} ${policy} ${address} ${query}`, async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/");
    const neck = page.getByRole("group", { name: "Fretboard neck" });
    const cell = neck.locator(`[data-fretboard-cell="${address}"]`);
    await page.getByLabel("Note spelling").selectOption(policy!);
    await page.getByLabel("Note overlay").selectOption(query!);
    await cell.click();
    await page.getByRole("tab", { name: "Scales", exact: true }).click();
    await expect(page.getByText(`${title} major (Ionian)`, { exact: true })).toBeVisible();
    const [stringId, fret] = address!.split("-");
    const marker = neck.locator(`[data-note-string-id="${stringId}"][data-note-fret="${fret}"]`);
    await expect(marker).toHaveCount(1);
    await expect(marker).toHaveText(short!);
    await expect(cell).toHaveAttribute("aria-label", `String ${stringId}, fret ${fret}, ${registered}`);
    await expect(cell).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator("tbody td").last()).toHaveText(registered!);
    if (query === "3") {
      const expected = scalePitchClasses(3, "major")
        .flatMap(pc => findPitchClassLocations(board, pc))
        .map(location => location.stringId + "-" + location.fret).sort();
      const actual = await neck.locator('[data-note-label], [data-open-string-id][data-active="true"]')
        .evaluateAll(elements => elements.map(element => element.hasAttribute("data-open-string-id")
          ? element.getAttribute("data-open-string-id") + "-0"
          : element.getAttribute("data-note-string-id") + "-" + element.getAttribute("data-note-fret")).sort());
      expect(actual).toEqual(expected);
    }
    await page.getByLabel("Label octave number").check();
    await expect(marker).toHaveText(registered!);
    await page.getByLabel("Label octave number").uncheck();
    await expect(marker).toHaveText(short!);
  });
}

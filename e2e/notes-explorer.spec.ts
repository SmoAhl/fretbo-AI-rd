import { expect, test, type Locator } from "@playwright/test";
import { board } from "../app/workbench-board.js";
import { findPitchClassLocations } from "../domain/fretboard/fretboard.js";
import type { PitchClass } from "../domain/music-theory/pitch-pitch-classes-and-spelling/pitch-class.js";

const markersIn = (neck: Locator) => neck.locator('[data-note-label], [data-open-string-id][data-active="true"]');

function markedAddresses(markers: Locator) {
  return markers.evaluateAll(elements => elements.map(element => {
    const openStringId = element.getAttribute("data-open-string-id");
    return openStringId === null
      ? `${element.getAttribute("data-note-string-id")}-${element.getAttribute("data-note-fret")}`
      : `${openStringId}-0`;
  }).sort());
}

const matches = (pitchClass: PitchClass) => findPitchClassLocations(board, pitchClass)
  .map(({ stringId, fret }) => `${stringId}-${fret}`).sort();

for (const viewport of [{ width: 1280, height: 800 }, { width: 844, height: 390 }]) {
  test(`one pitch class and independent selection at ${viewport.width}px`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto("/");

    const selector = page.getByRole("combobox", { name: "Note overlay" });
    const neck = page.getByRole("group", { name: "Fretboard neck" });
    const open = neck.getByRole("button", { name: "String 1, fret 0, E4" });
    const first = neck.getByRole("button", { name: "String 1, fret 1, F4" });
    const firstMarker = neck.locator('[data-note-string-id="1"][data-note-fret="1"]');
    const inspector = page.getByRole("region", { name: "Selected notes" });
    const rows = inspector.locator("tbody tr");
    const clear = inspector.getByRole("button", { name: "Clear selection" });
    const markers = markersIn(neck);
    const addresses = () => markedAddresses(markers);

    await expect(selector).toHaveValue("");
    await expect(selector.locator("option")).toHaveText([
      "No overlay", "Show All Notes", "C", "C♯", "D", "D♯", "E", "F", "F♯", "G", "G♯", "A", "A♯", "B",
    ]);
    await expect(markers).toHaveCount(0);
    await page.keyboard.press("Tab");
    await expect(page.getByRole("tab", { name: "Notes", exact: true })).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(selector).toBeFocused();
    await page.keyboard.press("Home");
    for (let step = 0; step < 6; step++) await page.keyboard.press("ArrowDown");
    await expect(selector).toHaveValue("4");
    await expect.poll(addresses).toEqual(matches(4));
    for (const id of [1, 6]) {
      await expect(neck.locator(`[data-open-string-id="${id}"][data-active="true"] + text`)).toHaveText("E");
    }
    await expect(open).toHaveAttribute("aria-pressed", "false");
    await page.keyboard.press("Tab");
    await expect(page.getByRole("combobox", { name: "Note spelling" })).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(page.getByRole("checkbox", { name: "Label octave number" })).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(open).toBeFocused();
    await page.keyboard.press("Enter");
    await expect.poll(addresses).toEqual(matches(4));
    await page.keyboard.press("ArrowRight");
    await expect(first).toBeFocused();
    await expect(first).not.toHaveCSS("stroke", "none");
    await expect(open).toHaveAttribute("aria-pressed", "true");
    await expect(rows).toHaveCount(1);
    await first.click();
    await expect(firstMarker).toHaveText("F");
    await expect(rows.nth(1).getByRole("cell")).toHaveText(["1", "1", "F4"]);
    await expect.poll(addresses).toEqual([...matches(4), "1-1"].sort());
    await page.screenshot({ path: `.local/neck-review/notes-explorer-${viewport.width}.png` });

    await clear.click();
    await expect(rows).toHaveCount(0);
    await expect(firstMarker).toHaveCount(0);
    await expect.poll(addresses).toEqual(matches(4));
    await first.click();
    await open.click();
    await selector.selectOption({ label: "F" });
    await expect(rows).toHaveCount(2);
    await expect(first).toHaveAttribute("aria-pressed", "true");
    await expect(open).toHaveAttribute("aria-pressed", "true");
    await expect.poll(addresses).toEqual([...matches(5), "1-0"].sort());
    await clear.click();
    await expect.poll(addresses).toEqual(matches(5));
    await first.click();
    await selector.selectOption({ label: "No overlay" });
    await expect(first).toHaveAttribute("aria-pressed", "true");
    await expect(rows.first().getByRole("cell")).toHaveText(["1", "1", "F4"]);
    await expect.poll(addresses).toEqual(["1-1"]);
    await clear.click();
    await expect(markers).toHaveCount(0);
    await first.click();
    await expect.poll(addresses).toEqual(["1-1"]);
  });

  test(`Show All Notes preserves independent selection at ${viewport.width}px`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto("/");

    const selector = page.getByRole("combobox", { name: "Note overlay" });
    const area = page.getByRole("region", { name: "Fretboard scroll area" });
    const neck = area.getByRole("group", { name: "Fretboard neck" });
    const last = neck.getByRole("button", { name: "String 1, fret 17, A5" });
    const lastMarker = neck.locator('[data-note-string-id="1"][data-note-fret="17"]');
    const inspector = page.getByRole("region", { name: "Selected notes" });
    const rows = inspector.locator("tbody tr");
    const clear = inspector.getByRole("button", { name: "Clear selection" });
    const addresses = () => markedAddresses(markersIn(neck));
    const allAddresses = board.strings.flatMap(({ id }) =>
      Array.from({ length: board.fretCount + 1 }, (_, fret) => `${id}-${fret}`),
    ).sort();

    await selector.selectOption({ label: "Show All Notes" });
    await expect(neck.locator('[data-open-string-id][data-active="true"]')).toHaveCount(6);
    await expect(neck.locator("[data-note-label]")).toHaveCount(102);
    await expect.poll(addresses).toEqual(allAddresses);
    await expect(last).toHaveAttribute("aria-pressed", "false");
    if (viewport.width === 844) {
      await expect(last).not.toBeInViewport();
      await page.screenshot({ path: ".local/neck-review/show-all-notes-844-start.png" });
    }

    await last.click();
    await expect(last).toBeInViewport({ ratio: 1 });
    await expect(last).toHaveAttribute("aria-pressed", "true");
    await expect(lastMarker).toHaveCount(1);
    await expect(lastMarker).toHaveText("A");
    await expect(rows).toHaveCount(1);
    await expect(rows.first().getByRole("cell")).toHaveText(["1", "17", "A5"]);
    if (viewport.width === 844) await expect.poll(() => area.evaluate(el => el.scrollLeft)).toBeGreaterThan(0);
    await page.screenshot({ path: `.local/neck-review/show-all-notes-${viewport.width}.png` });

    await clear.click();
    await expect(last).toHaveAttribute("aria-pressed", "false");
    await expect(rows).toHaveCount(0);
    await expect.poll(addresses).toEqual(allAddresses);

    await last.click();
    await selector.selectOption({ label: "E" });
    await expect.poll(addresses).toEqual([...matches(4), "1-17"].sort());
    await expect(last).toHaveAttribute("aria-pressed", "true");
    await expect(rows.first().getByRole("cell")).toHaveText(["1", "17", "A5"]);
    await selector.selectOption({ label: "No overlay" });
    await expect.poll(addresses).toEqual(["1-17"]);
    await expect(last).toHaveAttribute("aria-pressed", "true");
  });
}

test("spelling changes labels while preserving overlay addresses and selection", async ({ page }) => {
  await page.setViewportSize({ width: 844, height: 390 });
  await page.goto("/");

  const overlay = page.getByRole("combobox", { name: "Note overlay" });
  const spelling = page.getByRole("combobox", { name: "Note spelling" });
  const neck = page.getByRole("group", { name: "Fretboard neck" });
  const marker = neck.locator('[data-note-string-id="2"][data-note-fret="2"]');
  const selectedNote = page.getByRole("region", { name: "Selected notes" }).locator("tbody td").last();
  const addresses = () => markedAddresses(markersIn(neck));

  async function expectSpelling(short: string, registered: string) {
    await expect(marker).toHaveText(short);
    await expect(selectedNote).toHaveText(registered);
    await expect(neck.getByRole("button", {
      name: `String 2, fret 2, ${registered}`,
      pressed: true,
    })).toBeVisible();
  }

  await expect(spelling).toHaveValue("sharps");
  await overlay.selectOption({ label: "C♯" });
  await neck.getByRole("button", { name: "String 2, fret 2, C♯4" }).click();
  await expectSpelling("C♯", "C♯4");
  const singleAddresses = await addresses();
  expect(singleAddresses).toEqual(matches(1));

  await overlay.focus();
  await page.keyboard.press("Tab");
  await expect(spelling).toBeFocused();
  await page.keyboard.press("ArrowDown");
  await expect(spelling).toHaveValue("flats");
  await expect(overlay).toHaveValue("1");
  await expect(overlay.locator("option:checked")).toHaveText("D♭");
  await expectSpelling("D♭", "D♭4");
  await expect.poll(addresses).toEqual(singleAddresses);
  await page.screenshot({ path: ".local/neck-review/notes-spelling-flats-844.png" });

  await page.keyboard.press("ArrowUp");
  await expect(overlay.locator("option:checked")).toHaveText("C♯");
  await expectSpelling("C♯", "C♯4");
  await expect.poll(addresses).toEqual(singleAddresses);

  await overlay.selectOption({ label: "Show All Notes" });
  await expect(markersIn(neck)).toHaveCount(108);
  const allAddresses = await addresses();
  await spelling.selectOption({ label: "Flats" });
  await expectSpelling("D♭", "D♭4");
  await expect.poll(addresses).toEqual(allAddresses);

  await overlay.selectOption({ label: "No overlay" });
  await expect.poll(addresses).toEqual(["2-2"]);
  await expectSpelling("D♭", "D♭4");
  await spelling.selectOption({ label: "Sharps" });
  await expectSpelling("C♯", "C♯4");
  await expect.poll(addresses).toEqual(["2-2"]);
});

for (const viewport of [{ width: 1280, height: 800 }, { width: 844, height: 390 }]) {
  test(`octave labels preserve selection and board position at ${viewport.width}px`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto("/");

    const overlay = page.getByRole("combobox", { name: "Note overlay" });
    const spelling = page.getByRole("combobox", { name: "Note spelling" });
    const octave = page.getByRole("checkbox", { name: "Label octave number" });
    const area = page.getByRole("region", { name: "Fretboard scroll area" });
    const neck = area.getByRole("group", { name: "Fretboard neck" });
    const last = neck.getByRole("button", { name: "String 1, fret 17, A5" });
    const marker = (id: number, fret: number) => neck.locator(
      `[data-note-string-id="${id}"][data-note-fret="${fret}"]`,
    );
    const nut = neck.locator('[data-open-string-id="1"] + text');
    const inspector = page.getByRole("region", { name: "Selected notes" });
    const rows = inspector.locator("tbody tr");
    const addresses = () => markedAddresses(markersIn(neck));

    await expect(octave).not.toBeChecked();
    await overlay.selectOption({ label: "Show All Notes" });
    await spelling.selectOption({ label: "Flats" });
    await expect(markersIn(neck)).toHaveCount(108);
    const allAddresses = await addresses();
    await last.click();
    await expect(marker(1, 17)).toHaveText("A");
    await expect(nut).toHaveText("E");
    await expect(marker(2, 2)).toHaveText("D♭");

    await spelling.focus();
    await page.keyboard.press("Tab");
    await expect(octave).toBeFocused();
    await page.keyboard.press("Space");
    await expect(octave).toBeChecked();
    await expect(marker(1, 17)).toHaveText("A5");
    await expect(nut).toHaveText("E4");
    await expect(marker(1, 1)).toHaveText("F4");
    await expect(marker(1, 12)).toHaveText("E5");
    await expect(marker(2, 2)).toHaveText("D♭4");
    await expect(last).toHaveAttribute("aria-pressed", "true");
    await expect(rows).toHaveCount(1);
    await expect(rows.first().getByRole("cell")).toHaveText(["1", "17", "A5"]);
    await expect.poll(addresses).toEqual(allAddresses);

    if (viewport.width === 844) {
      await area.evaluate(element => { element.scrollLeft = 0; });
      await expect(nut).toBeInViewport({ ratio: 1 });
      await page.screenshot({ path: ".local/neck-review/notes-octaves-844-start.png" });
    }
    // Return through Clear selection to the existing board tab stop.
    await page.keyboard.press("Tab");
    await expect(inspector.getByRole("button", { name: "Clear selection" })).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(last).toBeFocused();
    await expect(last).toBeInViewport({ ratio: 1 });
    await page.screenshot({ path: `.local/neck-review/notes-octaves-${viewport.width}.png` });
    await page.keyboard.press("Shift+Tab");
    await page.keyboard.press("Shift+Tab");
    await expect(octave).toBeFocused();
    await page.keyboard.press("Space");
    await expect(octave).not.toBeChecked();
    await expect(marker(1, 17)).toHaveText("A");
    await expect(nut).toHaveText("E");
    await expect(last).toHaveAttribute("aria-pressed", "true");
    await expect(rows.first().getByRole("cell")).toHaveText(["1", "17", "A5"]);
    await expect.poll(addresses).toEqual(allAddresses);
    await expect(spelling).toHaveValue("flats");

    await octave.check();
    await overlay.selectOption({ label: "D♭" });
    await expect(marker(2, 2)).toHaveText("D♭4");
    await expect.poll(addresses).toEqual([...matches(1), "1-17"].sort());
    await overlay.selectOption({ label: "No overlay" });
    await expect.poll(addresses).toEqual(["1-17"]);
    await expect(marker(1, 17)).toHaveText("A5");
    await expect(nut).toHaveText("E4");
  });
}

import { expect, test } from "@playwright/test";
import { board } from "../app/workbench-board.js";
import { findPitchClassLocations } from "../domain/fretboard/fretboard.js";
import { scalePitchClasses } from "../domain/music-theory/scales-and-modes/scales.js";

test.describe("blank markers", () => {
  test.use({ hasTouch: true });

  for (const viewport of [{ width: 1280, height: 800 }, { width: 844, height: 390 }]) {
    test(`Blank preserves interaction and inspection at ${viewport.width}`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await page.goto("/");
      const notes = page.getByRole("tab", { name: "Notes", exact: true });
      const scales = page.getByRole("tab", { name: "Scales", exact: true });
      await scales.click();
      await page.getByRole("combobox", { name: "Tonic", exact: true }).selectOption("E♭");
      const labels = page.getByRole("combobox", { name: "Marker labels", exact: true });
      const octaves = page.getByRole("checkbox", { name: "Label octave number" });
      const clear = page.getByRole("button", { name: "Clear selection" });
      const neck = page.getByRole("group", { name: "Fretboard neck" });
      const cell = (address: string) => neck.locator(`[data-fretboard-cell="${address}"]`);
      const active = neck.locator('[data-note-label], [data-open-string-id][data-active="true"]');
      const addresses = () => active.evaluateAll(elements => elements.map(el => el.hasAttribute("data-open-string-id")
        ? el.getAttribute("data-open-string-id") + "-0"
        : el.getAttribute("data-note-string-id") + "-" + el.getAttribute("data-note-fret")).sort());
      const pressed = () => neck.locator('[data-fretboard-cell][aria-pressed="true"]')
        .evaluateAll(elements => elements.map(el => el.getAttribute("data-fretboard-cell")).sort());
      const overlay = await addresses();
      await cell("4-1").tap();
      await cell("2-0").tap();
      const expected = [...overlay, "2-0"].sort();
      const picks = ["2-0", "4-1"];
      for (const mode of ["notes", "degrees", "intervals", "blank"]) {
        await labels.selectOption(mode);
        expect(await addresses()).toEqual(expected);
        expect(await pressed()).toEqual(picks);
      }

      const activeText = neck.locator('[data-note-label] text, [data-open-string-id][data-active="true"] + text');
      await expect(activeText).toHaveText(expected.map(() => ""));
      await expect(neck.locator("[data-tuning-label]")).toHaveCount(0);
      const openLabels = neck.locator("[data-open-string-id] + text");
      await expect(openLabels).toHaveText(board.strings.map(() => ""));
      await expect(cell("4-1")).toHaveAccessibleName("String 4, fret 1, E♭3");
      await expect(cell("2-0")).toHaveAccessibleName("String 2, fret 0, B3");
      await expect(page.locator("tbody tr td:last-child")).toHaveText(["E♭3", "B3"]);

      await labels.focus();
      await page.keyboard.press("Tab");
      await expect(octaves).toBeFocused();
      await page.keyboard.press("Space");
      await expect(openLabels).toHaveText(board.strings.map(() => ""));
      await expect(activeText).toHaveText(expected.map(() => ""));
      await page.keyboard.press("Tab");
      await expect(clear).toBeFocused();
      await page.keyboard.press("Tab");
      await expect(cell("2-0")).toBeFocused();
      await page.keyboard.press("ArrowRight");
      await expect(cell("2-1")).toBeFocused();
      expect(await pressed()).toEqual(picks);
      await page.keyboard.press("Shift+Tab");
      await expect(clear).toBeFocused();

      await cell("4-0").focus();
      await page.keyboard.press("ArrowRight");
      await expect(cell("4-1")).toBeFocused();
      await expect(cell("4-1")).toHaveAttribute("aria-pressed", "true");
      await expect(cell("4-1")).not.toHaveCSS("stroke", "none");
      await page.screenshot({ path: `.local/neck-review/scales-task5-blank-${viewport.width}.png` });
      await notes.click();
      await expect(octaves).toBeChecked();
      await expect(page.getByLabel("Note overlay").locator("option:checked")).toHaveText("E♭");
      await scales.click();
      await expect(labels).toHaveValue("blank");
      expect(await pressed()).toEqual(picks);
      await labels.selectOption("notes");
      await expect(neck.locator('[data-note-string-id="4"][data-note-fret="1"]')).toHaveText("E♭3");
      await expect(neck.locator('[data-open-string-id="1"] + text')).toHaveText("E4");
      await page.screenshot({ path: `.local/neck-review/scales-task5-notes-${viewport.width}.png` });
      if (viewport.width === 844) {
        await cell("1-16").focus();
        await page.keyboard.press("ArrowRight");
        for (const string of board.strings) {
          await expect(cell(`${string.id}-17`)).toBeInViewport({ ratio: 1 });
        }
        await page.screenshot({ path: ".local/neck-review/scales-task5-last-fret-844.png" });
      }

      await labels.selectOption("blank");
      await cell("1-0").tap();
      expect(await pressed()).toEqual(["1-0", ...picks]);
      await expect(neck.locator('[data-open-string-id="1"] + text')).toHaveText("");
      await clear.click();
      expect(await pressed()).toEqual([]);
      expect(await addresses()).toEqual(overlay);
      await expect(openLabels).toHaveText(board.strings.map(() => ""));
      await expect(page.locator("tbody tr")).toHaveCount(0);
      await page.getByRole("combobox", { name: "Tonic", exact: true }).selectOption("C");
      await page.getByRole("combobox", { name: "Collection", exact: true }).selectOption("locrian");
      await expect(neck.locator('[data-open-string-id][data-active="false"]')).toHaveCount(6);
      await expect(openLabels).toHaveText(board.strings.map(() => ""));
    });
  }
});

for (const viewport of [{ width: 1280, height: 800 }, { width: 844, height: 390 }]) {
  test(`degree labels preserve the board and registered notes at ${viewport.width}`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto("/");
    await page.getByRole("tab", { name: "Scales", exact: true }).click();
    const tonic = page.getByRole("combobox", { name: "Tonic", exact: true });
    const collection = page.getByRole("combobox", { name: "Collection", exact: true });
    const labels = page.getByRole("combobox", { name: "Marker labels", exact: true });
    const octaves = page.getByRole("checkbox", { name: "Label octave number" });
    const area = page.getByRole("region", { name: "Fretboard scroll area" });
    const neck = area.getByRole("group", { name: "Fretboard neck" });
    const cell = (address: string) => neck.locator(`[data-fretboard-cell="${address}"]`);
    const marker = (id: number, fret: number) => neck.locator(`[data-note-string-id="${id}"][data-note-fret="${fret}"]`);
    const markers = neck.locator('[data-note-label], [data-open-string-id][data-active="true"]');
    const addresses = (markerText?: string) => markers.evaluateAll((elements, text) => elements
      .filter(el => text === undefined || (el.hasAttribute("data-open-string-id") ? el.nextElementSibling?.textContent : el.textContent) === text)
      .map(el => el.hasAttribute("data-open-string-id")
        ? el.getAttribute("data-open-string-id") + "-0"
        : el.getAttribute("data-note-string-id") + "-" + el.getAttribute("data-note-fret")).sort(), markerText);
    const pressed = () => neck.locator('[data-fretboard-cell][aria-pressed="true"]')
      .evaluateAll(elements => elements.map(el => el.getAttribute("data-fretboard-cell")).sort());

    await expect(labels).toHaveValue("notes");
    await tonic.selectOption("D");
    await collection.selectOption("minor-pentatonic");
    await octaves.check();
    await cell("1-1").click();
    await cell("1-2").click();
    await expect(marker(1, 1)).toHaveText("F4");
    await expect(marker(1, 2)).toHaveText("F♯4");
    const before = await addresses();
    const picks = await pressed();
    const neckBounds = await neck.locator("[data-neck-surface]").boundingBox();
    await collection.focus();
    await page.keyboard.press("Tab");
    await expect(labels).toBeFocused();
    await page.keyboard.press("ArrowDown");
    await expect(labels).toHaveValue("degrees");
    await expect(marker(1, 1)).toHaveText("♭3");
    await expect(marker(2, 6)).toHaveText("♭3");
    await expect(marker(1, 2)).toHaveText("F♯4");
    await expect(cell("1-1")).toHaveAccessibleName("String 1, fret 1, F4");
    await expect(page.locator("tbody tr").first().locator("td").last()).toHaveText("F4");
    expect(await addresses()).toEqual(before);
    expect(await pressed()).toEqual(picks);
    expect(await neck.locator("[data-neck-surface]").boundingBox()).toEqual(neckBounds);
    const allFLocations = findPitchClassLocations(board, 5).map(({ stringId, fret }) => `${stringId}-${fret}`).sort();
    expect(await addresses("♭3")).toEqual(allFLocations);
    await expect(neck.locator('[data-open-string-id="4"] + text')).toHaveText("1");
    for (const string of board.strings) {
      await expect(neck.locator(`[data-open-string-id="${string.id}"] + text`)).toBeInViewport({ ratio: 1 });
    }
    await page.screenshot({ path: `.local/neck-review/scales-task3-degrees-${viewport.width}.png` });

    await octaves.uncheck();
    expect(await addresses("♭3")).toEqual(allFLocations);
    await expect(marker(1, 2)).toHaveText("F♯");
    await expect(cell("1-2")).toHaveAccessibleName("String 1, fret 2, F♯4");
    await expect(page.locator("tbody tr").last().locator("td").last()).toHaveText("F♯4");
    await octaves.check();
    await labels.focus();
    await page.keyboard.press("ArrowDown");
    await expect(labels).toHaveValue("intervals");
    const roles = [[2, "P1"], [5, "m3"], [9, "P5"]] as const;
    for (const [pitch, text] of roles) {
      expect(await addresses(text)).toEqual(findPitchClassLocations(board, pitch)
        .map(({ stringId, fret }) => `${stringId}-${fret}`).sort());
    }
    expect(await addresses()).toEqual(before);
    expect(await pressed()).toEqual(picks);
    await expect(cell("1-1")).toHaveAccessibleName("String 1, fret 1, F4");
    await expect(page.locator("tbody tr").first().locator("td").last()).toHaveText("F4");
    await expect(marker(1, 2)).toHaveText("F♯4");
    await octaves.uncheck();
    for (const [pitch, text] of roles) {
      expect(await addresses(text)).toEqual(findPitchClassLocations(board, pitch)
        .map(({ stringId, fret }) => `${stringId}-${fret}`).sort());
    }
    await expect(neck.locator('[data-open-string-id="1"] + text')).toHaveText("E");
    // Keep the landscape board fully visible while showing a selected and focused tonic.
    await cell("1-2").click();
    await cell("2-3").focus();
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("ArrowUp");
    await page.keyboard.press("Space");
    await expect(cell("2-3")).toBeFocused();
    await expect(cell("2-3")).not.toHaveCSS("stroke", "none");
    await expect(cell("2-3")).toHaveAttribute("aria-pressed", "true");
    await expect(marker(2, 3)).toHaveText("P1");
    await page.screenshot({ path: `.local/neck-review/scales-task4-intervals-${viewport.width}.png` });
    await labels.selectOption("degrees");
    await page.getByRole("button", { name: "Clear selection" }).click();
    await tonic.selectOption("C♭");
    await collection.selectOption("major");
    await octaves.check();
    const openB = cell("2-0");
    await openB.click();
    await expect(neck.locator('[data-open-string-id="2"] + text')).toHaveText("1");
    await expect(openB).toHaveCount(1);
    await expect(openB).toHaveAccessibleName("String 2, fret 0, C♭4");
    await expect(openB).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator("tbody td").last()).toHaveText("C♭4");
    if (viewport.width === 844) {
      await page.screenshot({ path: ".local/neck-review/scales-task3-open-844.png" });
      await cell("2-16").focus();
      await page.keyboard.press("ArrowRight");
      await expect(cell("2-17")).toBeFocused();
      for (const string of board.strings) {
        await expect(cell(`${string.id}-17`)).toBeInViewport({ ratio: 1 });
      }
      await page.screenshot({ path: ".local/neck-review/scales-task3-last-fret-844.png" });
    }
    await labels.selectOption("notes");
    await expect(neck.locator('[data-open-string-id="2"] + text')).toHaveText("C♭4");
    await expect(openB).toHaveAttribute("aria-pressed", "true");
  });
}

test("the scale controls offer every tonic and collection and share the tonic with Notes", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/");
  const notes = page.getByRole("tab", { name: "Notes", exact: true });
  const scales = page.getByRole("tab", { name: "Scales", exact: true });
  const overlay = page.getByLabel("Note overlay");
  const tonic = page.getByRole("combobox", { name: "Tonic", exact: true });
  const collection = page.getByRole("combobox", { name: "Collection", exact: true });
  const neck = page.getByRole("group", { name: "Fretboard neck" });
  const openB = neck.getByRole("button", { name: "String 2, fret 0, B3" });

  await page.getByLabel("Note spelling").selectOption("flats");
  await overlay.selectOption({ label: "E♭" });
  await scales.click();
  await expect(tonic).toHaveValue("E♭");
  await expect(tonic.locator("option")).toHaveText([
    "A♭", "A", "A♯", "B♭", "B", "B♯", "C♭", "C", "C♯", "D♭", "D", "D♯",
    "E♭", "E", "E♯", "F♭", "F", "F♯", "G♭", "G", "G♯",
  ]);
  await expect(collection.locator("option")).toHaveText([
    "Major (Ionian)", "Dorian", "Phrygian", "Lydian", "Mixolydian",
    "Natural minor (Aeolian)", "Locrian", "Major pentatonic", "Minor pentatonic",
  ]);
  await scales.focus();
  await page.keyboard.press("Tab");
  await expect(tonic).toBeFocused();
  await page.keyboard.press("ArrowUp");
  await page.keyboard.press("ArrowUp");
  await expect(tonic).toHaveValue("D");
  await page.keyboard.press("Tab");
  await expect(collection).toBeFocused();
  await page.keyboard.press("ArrowDown");
  await expect(collection).toHaveValue("dorian");
  await openB.click();
  await expect(neck.locator('[data-open-string-id="2"]')).toHaveAttribute("data-active", "true");
  // In D Aeolian, the picked B remains active while B-flat enters the overlay.
  await collection.selectOption("natural-minor");
  await expect(openB).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("tbody td").last()).toHaveText("B3");
  await expect(neck.locator('[data-note-string-id="1"][data-note-fret="6"]')).toHaveText("B♭");
  await notes.click();
  await expect(overlay.locator("option:checked")).toHaveText("D");
  await overlay.selectOption({ label: "A" });
  await scales.click();
  await expect(tonic).toHaveValue("A");
  await expect(collection).toHaveValue("natural-minor");
  await expect(openB).toHaveAttribute("aria-pressed", "true");
  await tonic.selectOption("D");
  await expect(tonic).toHaveValue("D");
  await expect(collection).toHaveValue("natural-minor");
  await expect(openB).toHaveAttribute("aria-pressed", "true");

  await page.getByRole("button", { name: "Clear selection" }).click();
  const expectedFrets = [
    [0, 1, 3, 5, 6, 8, 10, 12, 13, 15, 17],
    [1, 3, 5, 6, 8, 10, 11, 13, 15, 17],
    [0, 2, 3, 5, 7, 9, 10, 12, 14, 15, 17],
    [0, 2, 3, 5, 7, 8, 10, 12, 14, 15, 17],
    [0, 1, 3, 5, 7, 8, 10, 12, 13, 15, 17],
    [0, 1, 3, 5, 6, 8, 10, 12, 13, 15, 17],
  ];
  const addresses = () => neck.locator('[data-note-label], [data-open-string-id][data-active="true"]')
    .evaluateAll(elements => elements.map(element => element.hasAttribute("data-open-string-id")
      ? element.getAttribute("data-open-string-id") + "-0"
      : element.getAttribute("data-note-string-id") + "-" + element.getAttribute("data-note-fret")).sort());
  await expect.poll(addresses).toEqual(expectedFrets.flatMap((frets, index) => frets.map(fret => `${index + 1}-${fret}`)).sort());
  await page.screenshot({ path: ".local/neck-review/scales-task2-1280.png" });

  for (const mode of ["major", "dorian", "phrygian", "lydian", "mixolydian", "natural-minor", "locrian", "major-pentatonic", "minor-pentatonic"] as const) {
    await collection.selectOption(mode);
    const expected = scalePitchClasses(2, mode).flatMap(pitch => findPitchClassLocations(board, pitch))
      .map(({ stringId, fret }) => `${stringId}-${fret}`).sort();
    await expect.poll(addresses).toEqual(expected);
  }
  await notes.click();
  await expect(overlay.locator("option:checked")).toHaveText("D");
});

test("enharmonic tonic spelling is shared and non-single overlays keep the scale", async ({ page }) => {
  await page.setViewportSize({ width: 844, height: 390 });
  await page.goto("/");
  const notes = page.getByRole("tab", { name: "Notes", exact: true });
  const scales = page.getByRole("tab", { name: "Scales", exact: true });
  const overlay = page.getByLabel("Note overlay");
  const tonic = page.getByRole("combobox", { name: "Tonic", exact: true });
  const collection = page.getByRole("combobox", { name: "Collection", exact: true });
  const board = page.getByRole("group", { name: "Fretboard neck" });
  const openB = board.locator('[data-fretboard-cell="2-0"]');
  const openLabel = board.locator('[data-open-string-id="2"] + text');

  await scales.click();
  await tonic.selectOption("C♭");
  await collection.selectOption("dorian");
  await openB.click();
  await notes.click();
  await expect(overlay.locator("option:checked")).toHaveText("C♭");
  await expect(openLabel).toHaveText("C♭");
  await expect(openB).toHaveAccessibleName("String 2, fret 0, C♭4");
  await expect(page.locator("tbody td").last()).toHaveText("C♭4");
  await page.getByLabel("Label octave number").check();
  await expect(openLabel).toHaveText("C♭4");

  for (const mode of ["No overlay", "Show All Notes"]) {
    await overlay.selectOption({ label: mode });
    await scales.click();
    await expect(tonic).toHaveValue("C♭");
    await expect(collection).toHaveValue("dorian");
    await expect(openB).toHaveAttribute("aria-pressed", "true");
    await notes.click();
    await expect(overlay.locator("option:checked")).toHaveText(mode);
  }
});

test("explicit scale changes update spelling and preserve the phone board and picks", async ({ page }) => {
  await page.setViewportSize({ width: 844, height: 390 });
  await page.goto("/");
  await page.getByLabel("Note spelling").selectOption("flats");
  await page.getByRole("tab", { name: "Scales", exact: true }).click();
  const tonic = page.getByRole("combobox", { name: "Tonic", exact: true });
  const collection = page.getByRole("combobox", { name: "Collection", exact: true });
  const neck = page.getByRole("group", { name: "Fretboard neck" });
  const cell = (address: string) => neck.locator(`[data-fretboard-cell="${address}"]`);
  const picked = cell("2-2");
  await tonic.selectOption("G");
  await picked.click();
  await expect(picked).toHaveAccessibleName("String 2, fret 2, C♯4");
  await collection.selectOption("dorian");
  await expect(picked).toHaveAccessibleName("String 2, fret 2, D♭4");
  await expect(picked).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("tbody td").last()).toHaveText("D♭4");

  await collection.selectOption("major");
  await tonic.selectOption("C");
  await expect(picked).toHaveAccessibleName("String 2, fret 2, D♭4");
  await cell("1-2").click();
  await expect(cell("1-2")).toHaveAccessibleName("String 1, fret 2, G♭4");
  await tonic.selectOption("G");
  await expect(cell("1-2")).toHaveAccessibleName("String 1, fret 2, F♯4");
  await tonic.selectOption("C");
  await expect(cell("1-2")).toHaveAccessibleName("String 1, fret 2, G♭4");
  await expect(cell("1-2")).toHaveAttribute("aria-pressed", "true");

  const clear = page.getByRole("button", { name: "Clear selection" });
  await clear.click();
  await page.getByLabel("Label octave number").check();
  await tonic.selectOption("C♭");
  const open = neck.locator('[data-open-string-id="2"] + text');
  await expect(open).toHaveText("C♭4");
  await cell("2-0").click();
  await expect(cell("2-0")).toHaveAccessibleName("String 2, fret 0, C♭4");
  await expect(cell("2-0")).toHaveAttribute("aria-pressed", "true");
  await expect(open).toHaveCount(1);
  await expect(page.locator("tbody tr")).toHaveCount(1);
  await expect(page.locator("tbody td").last()).toHaveText("C♭4");
  await page.screenshot({ path: ".local/neck-review/scales-task2-c-flat-844.png" });

  await clear.click();
  await tonic.selectOption("G♯");
  await expect(neck.locator('[data-open-string-id="3"] + text')).toHaveText("F𝄪3");
  await page.screenshot({ path: ".local/neck-review/scales-task2-g-sharp-844.png" });
  const last = cell("1-17");
  await last.focus();
  await expect(last).toBeInViewport({ ratio: 1 });
  await page.screenshot({ path: ".local/neck-review/scales-task2-last-fret-844.png" });
});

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

import { expect, test } from "@playwright/test";
import { board } from "../app/workbench-board.js";
import { findPitchClassLocations } from "../domain/fretboard/fretboard.js";
import type { PitchClass } from "../domain/music-theory/pitch-pitch-classes-and-spelling/pitch-class.js";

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
    const markers = neck.locator('[data-note-label], [data-open-string-id][data-active="true"]');
    const markedAddresses = () => markers.evaluateAll(elements => elements.map(element => {
      const openStringId = element.getAttribute("data-open-string-id");
      return openStringId === null
        ? `${element.getAttribute("data-note-string-id")}-${element.getAttribute("data-note-fret")}`
        : `${openStringId}-0`;
    }).sort());
    const matches = (pitchClass: PitchClass) => findPitchClassLocations(board, pitchClass)
      .map(({ stringId, fret }) => `${stringId}-${fret}`).sort();

    await expect(selector).toHaveValue("");
    await expect(selector.locator("option")).toHaveText([
      "No overlay", "C", "C♯", "D", "D♯", "E", "F", "F♯", "G", "G♯", "A", "A♯", "B",
    ]);
    await expect(markers).toHaveCount(0);
    await page.keyboard.press("Tab");
    await expect(selector).toBeFocused();
    await page.keyboard.press("Home");
    for (let step = 0; step < 5; step++) await page.keyboard.press("ArrowDown");
    await expect(selector).toHaveValue("4");
    await expect.poll(markedAddresses).toEqual(matches(4));
    for (const id of [1, 6]) {
      await expect(neck.locator(`[data-open-string-id="${id}"][data-active="true"] + text`)).toHaveText("E");
    }
    await expect(open).toHaveAttribute("aria-pressed", "false");
    await page.keyboard.press("Tab");
    await expect(open).toBeFocused();
    await page.keyboard.press("Enter");
    await expect.poll(markedAddresses).toEqual(matches(4));
    await page.keyboard.press("ArrowRight");
    await expect(first).toBeFocused();
    await expect(first).not.toHaveCSS("stroke", "none");
    await expect(open).toHaveAttribute("aria-pressed", "true");
    await expect(rows).toHaveCount(1);
    await first.click();
    await expect(firstMarker).toHaveText("F");
    await expect(rows.nth(1).getByRole("cell")).toHaveText(["1", "1", "F4"]);
    await expect.poll(markedAddresses).toEqual([...matches(4), "1-1"].sort());
    await page.screenshot({ path: `.local/neck-review/notes-explorer-${viewport.width}.png` });

    await clear.click();
    await expect(rows).toHaveCount(0);
    await expect(firstMarker).toHaveCount(0);
    await expect.poll(markedAddresses).toEqual(matches(4));
    await first.click();
    await open.click();
    await selector.selectOption({ label: "F" });
    await expect(rows).toHaveCount(2);
    await expect(first).toHaveAttribute("aria-pressed", "true");
    await expect(open).toHaveAttribute("aria-pressed", "true");
    await expect.poll(markedAddresses).toEqual([...matches(5), "1-0"].sort());
    await clear.click();
    await expect.poll(markedAddresses).toEqual(matches(5));
    await first.click();
    await selector.selectOption({ label: "No overlay" });
    await expect(first).toHaveAttribute("aria-pressed", "true");
    await expect(rows.first().getByRole("cell")).toHaveText(["1", "1", "F4"]);
    await expect.poll(markedAddresses).toEqual(["1-1"]);
    await clear.click();
    await expect(markers).toHaveCount(0);
    await first.click();
    await expect.poll(markedAddresses).toEqual(["1-1"]);
  });
}

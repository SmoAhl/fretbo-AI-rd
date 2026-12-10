import { expect, test } from "vitest";
import { board } from "../app/workbench-board.js";
import { scaleIntervalText, scaleLocations, scaleLabelAtLocation } from "../app/scale-explorer-data.js";
import { parseNoteSpelling, formatRegisteredNote, formatNoteSpelling } from "../domain/music-theory/pitch-pitch-classes-and-spelling/note-text.js";
import { noteInScale } from "../domain/music-theory/scales-and-modes/scale-spelling.js";
import { scaleNoteSpellings, type ScaleType } from "../domain/music-theory/scales-and-modes/scales.js";
import { noteFromRegisteredPitchWithSpelling } from "../domain/music-theory/pitch-pitch-classes-and-spelling/spelling-selection.js";

test("scale interval role text follows the collection pattern across registers", () => {
  expect([38, 41, 43, 45, 48, 50, 53].map(pitch =>
    scaleIntervalText(2, "minor-pentatonic", pitch),
  )).toEqual(["P1", "m3", "P4", "P5", "m7", "P1", "m3"]);
  expect(scaleIntervalText(2, "minor-pentatonic", 54)).toBeUndefined();
  expect(scaleIntervalText(0, "lydian", 54)).toBe("A4");
  expect(scaleIntervalText(0, "locrian", 54)).toBe("d5");
});

// Independent musical expectations: semitones above the tonic, paired with letter offsets.
const scaleCases = [
  ["major", [0, 2, 4, 5, 7, 9, 11], [0, 1, 2, 3, 4, 5, 6]],
  ["dorian", [0, 2, 3, 5, 7, 9, 10], [0, 1, 2, 3, 4, 5, 6]],
  ["phrygian", [0, 1, 3, 5, 7, 8, 10], [0, 1, 2, 3, 4, 5, 6]],
  ["lydian", [0, 2, 4, 6, 7, 9, 11], [0, 1, 2, 3, 4, 5, 6]],
  ["mixolydian", [0, 2, 4, 5, 7, 9, 10], [0, 1, 2, 3, 4, 5, 6]],
  ["natural-minor", [0, 2, 3, 5, 7, 8, 10], [0, 1, 2, 3, 4, 5, 6]],
  ["locrian", [0, 1, 3, 5, 6, 8, 10], [0, 1, 2, 3, 4, 5, 6]],
  ["major-pentatonic", [0, 2, 4, 7, 9], [0, 1, 2, 4, 5]],
  ["minor-pentatonic", [0, 3, 5, 7, 10], [0, 2, 3, 4, 6]],
] as const satisfies readonly (readonly [ScaleType, readonly number[], readonly number[]])[];
const letters = ["C", "D", "E", "F", "G", "A", "B"] as const;
const naturals = [0, 2, 4, 5, 7, 9, 11];
const tonics = letters.flatMap((letter, index) => ([-1, 0, 1] as const)
  .map(accidental => ({ letter, accidental, index })));
const combinations = tonics.flatMap(tonic => scaleCases.map(([mode, steps, offsets]) => ({
  name: formatNoteSpelling(tonic), tonic, mode, steps, offsets,
})));

test.each(combinations)("$name $mode preserves ordered spelling and the complete board mapping", ({ tonic, mode, steps, offsets }) => {
  const start = naturals[tonic.index]! + tonic.accidental;
  const expectedNotes = offsets.map((offset, index) => {
    const position = tonic.index + offset;
    const letterIndex = position % letters.length;
    const naturalPitch = naturals[letterIndex]! + 12 * Math.floor(position / letters.length);
    return { letter: letters[letterIndex], accidental: start + steps[index]! - naturalPitch };
  });
  expect(scaleNoteSpellings(tonic, mode)).toEqual(expectedNotes);

  const expectedLocations = board.strings.flatMap(({ id, openPitch }) =>
    Array.from({ length: board.fretCount + 1 }, (_, fret) => ({ stringId: id, fret, pitch: openPitch + fret }))
      .filter(({ pitch }) => steps.some(step => (pitch - start - step) % 12 === 0)),
  );
  const byAddress = (a: { stringId: number; fret: number }, b: { stringId: number; fret: number }) =>
    a.stringId - b.stringId || a.fret - b.fret;
  const actualLocations = scaleLocations(board, tonic, mode);
  expect(actualLocations.sort(byAddress)).toEqual(expectedLocations.sort(byAddress));
  for (const { pitch } of expectedLocations) {
    const index = steps.findIndex(step => (pitch - start - step) % 12 === 0);
    expect(noteInScale(pitch, tonic, mode, "sharps")).toMatchObject(expectedNotes[index]!);
  }
});

test.each([
  ["F", ["F", "G", "A", "B♭", "C", "D", "E"]],
  ["G", ["G", "A", "B", "C", "D", "E", "F♯"]],
  ["Eb", ["E♭", "F", "G", "A♭", "B♭", "C", "D"]],
  ["D#", ["D♯", "E♯", "F𝄪", "G♯", "A♯", "B♯", "C𝄪"]],
] as const)("major spelling %s", (tonic, expected) => {
  expect(scaleNoteSpellings(parseNoteSpelling(tonic), "major").map(n => formatNoteSpelling(n))).toEqual(expected);
});

test.each([
  ["G", "major", "flats", "C♯4"],
  ["F", "major", "sharps", "D♭4"],
  ["C", "major", "flats", "D♭4"],
  ["C", "major", "sharps", "C♯4"],
  ["G", "dorian", "sharps", "D♭4"],
  ["D", "dorian", "flats", "D♭4"],
] as const)("nonmember %s %s %s", (tonic, mode, fallback, expected) => {
  expect(formatRegisteredNote(noteInScale(49, parseNoteSpelling(tonic), mode, fallback))).toBe(expected);
});

test("registered boundaries, validation and shared-board addresses", () => {
  expect(formatRegisteredNote(noteInScale(51, parseNoteSpelling("D"), "harmonic-minor", "flats"))).toBe("E♭4");
  expect(formatRegisteredNote(noteInScale(47, parseNoteSpelling("Cb"), "major", "sharps"))).toBe("C♭4");
  expect(formatRegisteredNote(noteInScale(48, parseNoteSpelling("C#"), "major", "flats"))).toBe("B♯3");
  expect(() => noteFromRegisteredPitchWithSpelling(48, parseNoteSpelling("D"))).toThrow();
  expect(() => noteInScale(NaN, parseNoteSpelling("C"), "major", "sharps")).toThrow();
  const tonic = parseNoteSpelling("F");
  const locations = scaleLocations(board, tonic, "major");
  expect(new Set(locations.map(l => l.stringId + "-" + l.fret)).size).toBe(locations.length);
  expect(locations.filter(l => l.stringId === 1).map(l => l.fret).sort((a,b) => a-b)).toEqual([0,1,3,5,6,8,10,12,13,15,17]);
  expect(scaleLabelAtLocation(board, { stringId: 1, fret: 6 }, tonic, "major", "sharps").text).toBe("B♭4");
});

import { expect, test } from "vitest";
import { board } from "../app/workbench-board.js";
import { majorScaleLocations, scaleLabelAtLocation } from "../app/scale-explorer-data.js";
import { parseNoteSpelling, formatRegisteredNote, formatNoteSpelling } from "../domain/music-theory/pitch-pitch-classes-and-spelling/note-text.js";
import { noteInScale } from "../domain/music-theory/scales-and-modes/scale-spelling.js";
import { scaleNoteSpellings } from "../domain/music-theory/scales-and-modes/scales.js";
import { noteFromRegisteredPitchWithSpelling } from "../domain/music-theory/pitch-pitch-classes-and-spelling/spelling-selection.js";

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
  const locations = majorScaleLocations(board, tonic);
  expect(new Set(locations.map(l => l.stringId + "-" + l.fret)).size).toBe(locations.length);
  expect(locations.filter(l => l.stringId === 1).map(l => l.fret).sort((a,b) => a-b)).toEqual([0,1,3,5,6,8,10,12,13,15,17]);
  expect(scaleLabelAtLocation(board, { stringId: 1, fret: 6 }, tonic, "sharps").text).toBe("B♭4");
});

import { createFretboard } from "../domain/fretboard/fretboard.js";

export const board = createFretboard([
  { id: 1, position: 1, openPitch: 52 }, // E4
  { id: 2, position: 2, openPitch: 47 }, // B3
  { id: 3, position: 3, openPitch: 43 }, // G3
  { id: 4, position: 4, openPitch: 38 }, // D3
  { id: 5, position: 5, openPitch: 33 }, // A2
  { id: 6, position: 6, openPitch: 28 }, // E2
], 17);

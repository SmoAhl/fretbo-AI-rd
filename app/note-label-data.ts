import { registeredPitchAtLocation, type Fretboard, type FretboardLocation } from "../domain/fretboard/fretboard.js";
import { formatNoteSpelling, formatRegisteredNote } from "../domain/music-theory/pitch-pitch-classes-and-spelling/note-text.js";
import { noteFromRegisteredPitch, type SpellingPolicy } from "../domain/music-theory/pitch-pitch-classes-and-spelling/spelling-selection.js";

export type NoteLabelRequest = FretboardLocation & { spelling?: SpellingPolicy };
export type NoteLabel = FretboardLocation & { text: string };

export function noteLabelAtLocation(
  board: Fretboard,
  { stringId, fret, spelling = "sharps" }: NoteLabelRequest,
  includeOctave = true,
): NoteLabel {
  const location = { stringId, fret };
  const pitch = registeredPitchAtLocation(board, location);
  const note = noteFromRegisteredPitch(pitch, spelling);
  return { ...location, text: includeOctave ? formatRegisteredNote(note) : formatNoteSpelling(note) };
}

export function denseNoteLabels(
  board: Fretboard,
  includeOctave = true,
  spelling: SpellingPolicy = "sharps",
): NoteLabel[] {
  return board.strings.flatMap(({ id }) => Array.from({ length: board.fretCount + 1 }, (_, fret) =>
    noteLabelAtLocation(board, { stringId: id, fret, spelling }, includeOctave),
  ));
}

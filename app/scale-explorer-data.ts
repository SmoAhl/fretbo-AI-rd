import { findPitchClassLocations, registeredPitchAtLocation, type Fretboard, type FretboardLocation } from "../domain/fretboard/fretboard.js";
import { type NoteSpelling, pitchClassFromSpelling } from "../domain/music-theory/pitch-pitch-classes-and-spelling/note-spelling.js";
import { formatNoteSpelling, formatRegisteredNote } from "../domain/music-theory/pitch-pitch-classes-and-spelling/note-text.js";
import { type SpellingPolicy } from "../domain/music-theory/pitch-pitch-classes-and-spelling/spelling-selection.js";
import { scalePitchClasses, type ScaleType } from "../domain/music-theory/scales-and-modes/scales.js";
import { noteInScale } from "../domain/music-theory/scales-and-modes/scale-spelling.js";

export function scaleLocations(board: Fretboard, tonic: NoteSpelling, collection: ScaleType) {
  return scalePitchClasses(pitchClassFromSpelling(tonic), collection)
    .flatMap(pitch => findPitchClassLocations(board, pitch));
}

export function scaleLabelAtLocation(
  board: Fretboard,
  location: FretboardLocation,
  tonic: NoteSpelling,
  collection: ScaleType,
  fallback: SpellingPolicy,
  includeOctave = true,
) {
  const note = noteInScale(registeredPitchAtLocation(board, location), tonic, collection, fallback);
  return { ...location, text: includeOctave ? formatRegisteredNote(note) : formatNoteSpelling(note) };
}

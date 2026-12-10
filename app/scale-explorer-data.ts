import { findPitchClassLocations, registeredPitchAtLocation, type Fretboard, type FretboardLocation } from "../domain/fretboard/fretboard.js";
import { type NoteSpelling, pitchClassFromSpelling } from "../domain/music-theory/pitch-pitch-classes-and-spelling/note-spelling.js";
import { formatNoteSpelling, formatRegisteredNote } from "../domain/music-theory/pitch-pitch-classes-and-spelling/note-text.js";
import { type SpellingPolicy } from "../domain/music-theory/pitch-pitch-classes-and-spelling/spelling-selection.js";
import { scaleIntervalOfPitchClass, scalePitchClasses, type ScaleType } from "../domain/music-theory/scales-and-modes/scales.js";
import { formatIntervalRole } from "../domain/music-theory/intervals-and-transposition/interval-text.js";
import { noteInScale } from "../domain/music-theory/scales-and-modes/scale-spelling.js";
import { collectionDegreeOfPitchClass } from "../domain/music-theory/degrees-keys-and-spelling/degrees.js";
import { formatDegreeFormula } from "../domain/music-theory/degrees-keys-and-spelling/degree-text.js";
import type { PitchClass } from "../domain/music-theory/pitch-pitch-classes-and-spelling/pitch-class.js";
import { pitchClassFromRegisteredPitch, type RegisteredPitch } from "../domain/music-theory/pitch-pitch-classes-and-spelling/registered-pitch.js";

export function scaleLocations(board: Fretboard, tonic: NoteSpelling, collection: ScaleType) {
  return scalePitchClasses(pitchClassFromSpelling(tonic), collection)
    .flatMap(pitch => findPitchClassLocations(board, pitch));
}

export function scaleDegreeText(tonic: PitchClass, collection: ScaleType, pitch: RegisteredPitch) {
  const degree = collectionDegreeOfPitchClass(tonic, collection, pitchClassFromRegisteredPitch(pitch));
  return degree && formatDegreeFormula(degree.formula);
}

export function scaleIntervalText(tonic: PitchClass, collection: ScaleType, pitch: RegisteredPitch) {
  const interval = scaleIntervalOfPitchClass(tonic, collection, pitchClassFromRegisteredPitch(pitch));
  return interval && formatIntervalRole(interval);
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

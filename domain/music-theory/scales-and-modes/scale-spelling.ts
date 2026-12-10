import { type NoteSpelling, pitchClassFromSpelling } from "../pitch-pitch-classes-and-spelling/note-spelling.js";
import { type RegisteredPitch, pitchClassFromRegisteredPitch } from "../pitch-pitch-classes-and-spelling/registered-pitch.js";
import { noteFromRegisteredPitch, noteFromRegisteredPitchWithSpelling, type SpellingPolicy } from "../pitch-pitch-classes-and-spelling/spelling-selection.js";
import { scaleNoteSpellings, type ScaleType } from "./scales.js";

/** Preserve member spelling and apply the collection's accidental direction to nonmembers. */
export function noteInScale(
  pitch: RegisteredPitch,
  tonic: NoteSpelling,
  collection: ScaleType,
  fallback: SpellingPolicy,
) {
  // Validate the fallback even when the pitch is a member.
  const freeNote = noteFromRegisteredPitch(pitch, fallback);
  const spellings = scaleNoteSpellings(tonic, collection);
  const member = spellings.find(spelling => pitchClassFromSpelling(spelling) === pitchClassFromRegisteredPitch(pitch));
  if (member) return noteFromRegisteredPitchWithSpelling(pitch, member);
  const hasSharps = spellings.some(note => note.accidental > 0);
  const hasFlats = spellings.some(note => note.accidental < 0);
  if (hasSharps && hasFlats) return freeNote;
  if (hasSharps) return noteFromRegisteredPitch(pitch, "sharps");
  if (hasFlats) return noteFromRegisteredPitch(pitch, "flats");
  return freeNote;
}

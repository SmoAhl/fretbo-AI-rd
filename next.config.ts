import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Resolve the domain's native ESM specifiers against its TypeScript sources.
  turbopack: {
    resolveAlias: {
      "../domain/music-theory/intervals-and-transposition/interval-text.js": "./domain/music-theory/intervals-and-transposition/interval-text.ts",
      "./spelled-transposition.js": "./domain/music-theory/intervals-and-transposition/spelled-transposition.ts",
      "../domain/music-theory/degrees-keys-and-spelling/degrees.js": "./domain/music-theory/degrees-keys-and-spelling/degrees.ts",
      "../domain/music-theory/degrees-keys-and-spelling/degree-text.js": "./domain/music-theory/degrees-keys-and-spelling/degree-text.ts",
      "../domain/music-theory/pitch-pitch-classes-and-spelling/registered-pitch.js": "./domain/music-theory/pitch-pitch-classes-and-spelling/registered-pitch.ts",
      "../scales-and-modes/minor-modes.js": "./domain/music-theory/scales-and-modes/minor-modes.ts",
      "../scales-and-modes/scales.js": "./domain/music-theory/scales-and-modes/scales.ts",
      "./scale-run-internals.js": "./domain/music-theory/scales-and-modes/scale-run-internals.ts",
      "./degrees.js": "./domain/music-theory/degrees-keys-and-spelling/degrees.ts",
      "../music-theory/pitch-pitch-classes-and-spelling/pitch-class.js": "./domain/music-theory/pitch-pitch-classes-and-spelling/pitch-class.ts",
      "../domain/music-theory/pitch-pitch-classes-and-spelling/note-spelling.js": "./domain/music-theory/pitch-pitch-classes-and-spelling/note-spelling.ts",
      "../domain/music-theory/scales-and-modes/scales.js": "./domain/music-theory/scales-and-modes/scales.ts",
      "../pitch-pitch-classes-and-spelling/note-spelling.js": "./domain/music-theory/pitch-pitch-classes-and-spelling/note-spelling.ts",
      "../pitch-pitch-classes-and-spelling/pitch-class.js": "./domain/music-theory/pitch-pitch-classes-and-spelling/pitch-class.ts",
      "../intervals-and-transposition/spelled-transposition.js": "./domain/music-theory/intervals-and-transposition/spelled-transposition.ts",
      "../pitch-pitch-classes-and-spelling/registered-pitch.js": "./domain/music-theory/pitch-pitch-classes-and-spelling/registered-pitch.ts",
      "../domain/music-theory/scales-and-modes/scale-spelling.js": "./domain/music-theory/scales-and-modes/scale-spelling.ts",
      "../pitch-pitch-classes-and-spelling/spelling-selection.js": "./domain/music-theory/pitch-pitch-classes-and-spelling/spelling-selection.ts",
      "./scales.js": "./domain/music-theory/scales-and-modes/scales.ts",
      "../domain/fretboard/fretboard.js": "./domain/fretboard/fretboard.ts",
      "../domain/music-theory/pitch-pitch-classes-and-spelling/note-text.js": "./domain/music-theory/pitch-pitch-classes-and-spelling/note-text.ts",
      "../domain/music-theory/pitch-pitch-classes-and-spelling/spelling-selection.js": "./domain/music-theory/pitch-pitch-classes-and-spelling/spelling-selection.ts",
      "../music-theory/pitch-pitch-classes-and-spelling/registered-pitch.js": "./domain/music-theory/pitch-pitch-classes-and-spelling/registered-pitch.ts",
      "./registered-pitch.js": "./domain/music-theory/pitch-pitch-classes-and-spelling/registered-pitch.ts",
      "./note-spelling.js": "./domain/music-theory/pitch-pitch-classes-and-spelling/note-spelling.ts",
      "./pitch-class.js": "./domain/music-theory/pitch-pitch-classes-and-spelling/pitch-class.ts",
    },
  },
  agentRules: false,
};

export default nextConfig;

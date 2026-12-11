"use client";

import { scaleIntervalText, scaleDegreeText, scaleLocations, scaleLabelAtLocation } from "./scale-explorer-data";
import type { ScaleType } from "../domain/music-theory/scales-and-modes/scales.js";
import { type NoteSpelling, pitchClassFromSpelling } from "../domain/music-theory/pitch-pitch-classes-and-spelling/note-spelling.js";
import { useState } from "react";
import ExplorerControls, { type ExplorerView, type ScaleMarkerLabels } from "./explorer-controls";
import FretboardView from "./fretboard-view";
import {
  findPitchClassLocations,
  registeredPitchAtLocation,
  type FretboardLocation,
} from "../domain/fretboard/fretboard.js";
import { formatNoteSpelling, formatRegisteredNote } from "../domain/music-theory/pitch-pitch-classes-and-spelling/note-text.js";
import type { PitchClass } from "../domain/music-theory/pitch-pitch-classes-and-spelling/pitch-class.js";
import {
  spellingFromPitchClass,
  noteFromRegisteredPitchWithSpelling,
  type SpellingPolicy,
} from "../domain/music-theory/pitch-pitch-classes-and-spelling/spelling-selection.js";
import { denseNoteLabels, noteLabelAtLocation } from "./note-label-data";
import { sparseNoteFixture } from "./sparse-note-fixture";
import { board } from "./workbench-board";

const pitchClasses: readonly PitchClass[] = [
  0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11,
];

const scaleTonics = (["A", "B", "C", "D", "E", "F", "G"] as const).flatMap(letter =>
  ([-1, 0, 1] as const).map(accidental => {
    const spelling = { letter, accidental };
    return { spelling, label: formatNoteSpelling(spelling) };
  }),
);
const scaleTonicLabels = scaleTonics.map(({ label }) => label);

const addressKey = ({ stringId, fret }: FretboardLocation) =>
  `${stringId}-${fret}`;
const noTonicAddresses: ReadonlySet<string> = new Set();
const registeredLabels = {
  sharps: denseNoteLabels(board),
  flats: denseNoteLabels(board, true, "flats"),
};
const allNoteLabels = {
  sharps: denseNoteLabels(board, false),
  flats: denseNoteLabels(board, false, "flats"),
};
const labelsByAddress = (labels: ReturnType<typeof denseNoteLabels>) =>
  new Map(labels.map((label) => [addressKey(label), label.text]));
const accessibleLabels = {
  sharps: labelsByAddress(registeredLabels.sharps),
  flats: labelsByAddress(registeredLabels.flats),
};
const shortTuningLabels = labelsByAddress(
  board.strings.map(({ id }) => noteLabelAtLocation(board, { stringId: id, fret: 0 }, false)),
);

export default function FretboardWorkbench({
  review,
}: {
  review: string | string[] | undefined;
}) {
  const [view, setView] = useState<ExplorerView>("notes");
  const [tonic, setTonic] = useState<NoteSpelling>({ letter: "C", accidental: 0 });
  const [collection, setCollection] = useState<ScaleType>("major");
  const [markerLabels, setMarkerLabels] = useState<ScaleMarkerLabels>("notes");
  const [overlay, setOverlay] = useState<"single" | "all" | null>(null);
  const [selected, setSelected] = useState<FretboardLocation[]>([]);
  const [spelling, setSpelling] = useState<SpellingPolicy>("sharps");
  const [includeOctave, setIncludeOctave] = useState(false);
  function toggle(location: FretboardLocation) {
    setSelected((current) => {
      const remaining = current.filter(
        (cell) =>
          cell.stringId !== location.stringId || cell.fret !== location.fret,
      );
      return remaining.length === current.length
        ? [...current, location]
        : remaining;
    });
  }
  const reviewMode = review === "dense" || review === "sparse" ? review : undefined;
  const dense = reviewMode === "dense";
  const sparse = reviewMode === "sparse";
  const explorer = reviewMode === undefined;
  const displaySpelling = explorer ? spelling : "sharps";
  const scale = explorer && view === "scales";
  const singlePitch = explorer && overlay === "single";
  const tonicClass = pitchClassFromSpelling(tonic);
  const tonicLocations = scale || singlePitch ? findPitchClassLocations(board, tonicClass) : [];
  const tonicAddresses = new Set(tonicLocations.map(addressKey));

  function changeScaleTonic(value: string) {
    const option = scaleTonics.find(({ label }) => label === value);
    if (option) {
      setTonic(option.spelling);
      setOverlay("single");
    }
  }

  function changeNotesOverlay(value: string) {
    const pitch = pitchClasses.find((option) => String(option) === value);
    if (pitch === undefined) {
      setOverlay(value === "all" ? "all" : null);
    } else {
      if (pitch !== tonicClass) setTonic(spellingFromPitchClass(pitch, spelling));
      setOverlay("single");
    }
  }

  function changeNoteSpelling(next: SpellingPolicy) {
    setSpelling(next);
    if (singlePitch) setTonic(spellingFromPitchClass(tonicClass, next));
  }

  function labelAt(location: FretboardLocation, octaves = true) {
    if (scale) {
      return scaleLabelAtLocation(board, location, tonic, collection, spelling, octaves);
    }
    if (singlePitch && tonicAddresses.has(addressKey(location))) {
      const note = noteFromRegisteredPitchWithSpelling(registeredPitchAtLocation(board, location), tonic);
      return {
        stringId: location.stringId,
        fret: location.fret,
        text: octaves ? formatRegisteredNote(note) : formatNoteSpelling(note),
      };
    }
    return noteLabelAtLocation(board, { ...location, spelling: displaySpelling }, octaves);
  }
  const cellLabels = scale || singlePitch
    ? labelsByAddress(registeredLabels[displaySpelling].map(location => labelAt(location)))
    : accessibleLabels[displaySpelling];
  const selectionLabels = selected.map((location) =>
    labelAt(location),
  );
  const matches =
    scale ? scaleLocations(board, tonic, collection) : tonicLocations;
  const blankMarkers = scale && markerLabels === "blank";
  const roleText = markerLabels === "intervals" ? scaleIntervalText : scaleDegreeText;
  const roleLabels = new Map(
    scale && (markerLabels === "degrees" || markerLabels === "intervals")
      ? matches.map(location => [addressKey(location), roleText(tonicClass, collection, location.pitch)])
      : [],
  );
  const markedLocations = new Map(
    [...matches, ...selected].map((location) => [
      addressKey(location),
      location,
    ]),
  );
  const labels = dense
    ? registeredLabels.sharps
    : sparse
      ? sparseNoteFixture.map((location) =>
          noteLabelAtLocation(board, location),
        )
      : !scale && overlay === "all"
        ? (includeOctave ? registeredLabels : allNoteLabels)[displaySpelling]
        : Array.from(markedLocations, ([key, location]) => {
            const role = roleLabels.get(key);
            return role === undefined
              ? labelAt(location, includeOctave)
              : { stringId: location.stringId, fret: location.fret, text: role };
          });
  const openStringLabels = explorer && !includeOctave
    ? shortTuningLabels
    : scale
      ? accessibleLabels.sharps
      : cellLabels;
  const onSelect = sparse ? undefined : toggle;
  const inspector = (
    <section
      aria-labelledby="selection-heading"
      className={`${dense ? "my-4" : "mt-6 [@media(max-height:450px)]:mt-2 [@media(max-height:450px)]:p-2"} w-[94%] rounded-lg border border-[#D5C4A1] p-4 text-sm lg:w-[72.8%]`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="selection-heading" className="text-base font-semibold">
          Selected notes
        </h2>
        <button
          type="button"
          onClick={() => setSelected([])}
          disabled={selected.length === 0}
          className={`rounded border border-current px-3 py-1.5 enabled:cursor-pointer disabled:opacity-50 ${explorer ? "[@media(max-height:450px)]:py-1" : ""}`}
        >
          Clear selection
        </button>
      </div>
      {selectionLabels.length === 0 ? (
        <p className="mt-2">No notes selected.</p>
      ) : (
        <div
          className={`mt-2 max-h-40 overflow-auto ${explorer ? "[@media(max-height:450px)]:mt-1" : ""}`}
        >
          <table className="w-full text-left tabular-nums">
            <thead>
              <tr>
                <th scope="col" className="py-1 font-medium">
                  String
                </th>
                <th scope="col" className="py-1 font-medium">
                  Fret
                </th>
                <th scope="col" className="py-1 font-medium">
                  Note
                </th>
              </tr>
            </thead>
            <tbody>
              {selectionLabels.map(({ stringId, fret, text }) => (
                <tr
                  key={`${stringId}-${fret}`}
                  className="border-t border-[#D5C4A1]/50"
                >
                  <td className="py-1">{stringId}</td>
                  <td className="py-1">{fret}</td>
                  <td className="py-1">{text}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );

  return (
    <main
      className={`flex min-h-dvh flex-col items-center pb-1 ${explorer ? "pt-4 max-md:h-dvh lg:pt-16 [@media(max-height:450px)]:pt-1" : "pt-16"}`}
    >
      <h1
        className={`w-full max-w-2xl px-6 text-3xl font-semibold ${explorer ? "[@media(max-height:450px)]:text-xl" : ""}`}
      >
        FretboAIrd
      </h1>
      {explorer && (
        <ExplorerControls
          view={view}
          tonicLabel={formatNoteSpelling(tonic)}
          tonicOptions={scaleTonicLabels}
          collection={collection}
          markerLabels={markerLabels}
          overlayValue={overlay === "single" ? tonicClass : overlay ?? ""}
          pitchOptions={pitchClasses.map((pitchClass) => ({
            value: pitchClass,
            label: formatNoteSpelling(pitchClass === tonicClass ? tonic : spellingFromPitchClass(pitchClass, spelling)),
          }))}
          spelling={spelling}
          includeOctave={includeOctave}
          onViewChange={setView}
          onTonicChange={changeScaleTonic}
          onCollectionChange={setCollection}
          onMarkerLabelsChange={setMarkerLabels}
          onOverlayChange={changeNotesOverlay}
          onSpellingChange={changeNoteSpelling}
          onIncludeOctaveChange={setIncludeOctave}
        />
      )}
      <div id="explorer-panel" role={explorer ? "tabpanel" : undefined} aria-labelledby={explorer ? `tab-${view}` : undefined} className="contents">
        {explorer && inspector}
        <FretboardView
          labels={labels}
          reviewMode={reviewMode}
          blankMarkers={blankMarkers}
          tonics={scale ? tonicAddresses : noTonicAddresses}
          cellLabels={cellLabels}
          openStringLabels={openStringLabels}
          selected={selected}
          onSelect={onSelect}
        />
        {dense && inspector}
      </div>
    </main>
  );
}

"use client";

import { scaleIntervalText, scaleDegreeText, scaleLocations, scaleLabelAtLocation } from "./scale-explorer-data";
import type { ScaleType } from "../domain/music-theory/scales-and-modes/scales.js";
import { type NoteSpelling, pitchClassFromSpelling } from "../domain/music-theory/pitch-pitch-classes-and-spelling/note-spelling.js";
import { useState, type KeyboardEvent } from "react";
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
import {
  calculateFretWireBoundaries,
  FINAL_FRET_WIDTH_RATIO,
} from "./fret-wire-layout";
import { denseNoteLabels, noteLabelAtLocation } from "./note-label-data";
import {
  createCellGeometry,
  getStringRows,
  positionNoteLabels,
  type NoteLabelPosition,
} from "./note-label-layout";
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
const scaleCollections = [
  { value: "major", label: "Major (Ionian)", title: "major (Ionian)" },
  { value: "dorian", label: "Dorian" },
  { value: "phrygian", label: "Phrygian" },
  { value: "lydian", label: "Lydian" },
  { value: "mixolydian", label: "Mixolydian" },
  { value: "natural-minor", label: "Natural minor (Aeolian)" },
  { value: "locrian", label: "Locrian" },
  { value: "major-pentatonic", label: "Major pentatonic" },
  { value: "minor-pentatonic", label: "Minor pentatonic" },
] satisfies { value: ScaleType; label: string; title?: string }[];

const fretStart = 52;
const fretSpan = 1180 - fretStart;
const firstFretSpaceWidth =
  (2 * fretSpan) / (board.fretCount * (1 + FINAL_FRET_WIDTH_RATIO));
const fretBoundaries = calculateFretWireBoundaries(
  fretStart,
  firstFretSpaceWidth,
  board.fretCount,
  FINAL_FRET_WIDTH_RATIO,
);
const landmarkFrets = [3, 5, 7, 9, 12, 15, 17] as const;
const landmarkPositions = landmarkFrets.reduce<
  { fret: number; x: number; y: number }[]
>((positions, fret) => {
  const left = fretBoundaries[fret - 1]!;
  const right = fretBoundaries[fret]!;
  const center = (left + right) / 2;

  positions.push({ fret, x: center, y: fret === 12 ? 88 : 120 });
  if (fret === 12) positions.push({ fret, x: center, y: 152 });
  return positions;
}, []);

const strings = [...board.strings].sort((a, b) => a.position - b.position);
const stringRows = getStringRows(strings, 40, 200);
const openStringCenter = (-24 + 20) / 2;
const cells = createCellGeometry(
  stringRows,
  fretBoundaries,
  { left: -24, right: 20 },
  { top: 20, bottom: 220 },
);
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
const shortTuningLabels = new Map(
  strings.map(({ id }) => [
    id,
    noteLabelAtLocation(board, { stringId: id, fret: 0 }, false).text,
  ]),
);
// Convert screen directions to the board's axes before applying the shared movement rules.
const portraitArrowKeys = new Map([
  ["ArrowUp", "ArrowLeft"],
  ["ArrowDown", "ArrowRight"],
  ["ArrowLeft", "ArrowDown"],
  ["ArrowRight", "ArrowUp"],
]);

function Fretboard({
  blankMarkers,
  portrait = false,
  scale = false,
  tonics = new Set<string>(),
  explorer,
  dense,
  notes,
  includeOctave,
  cellLabels,
  selected,
  onSelect,
}: {
  blankMarkers: boolean;
  portrait?: boolean;
  scale?: boolean;
  tonics?: ReadonlySet<string>;
  explorer: boolean;
  dense: boolean;
  notes: NoteLabelPosition[];
  includeOctave: boolean;
  cellLabels: ReadonlyMap<string, string>;
  selected: FretboardLocation[];
  onSelect: ((location: FretboardLocation) => void) | undefined;
}) {
  const [activeCell, setActiveCell] = useState<FretboardLocation>({
    stringId: strings[0]!.id,
    fret: 0,
  });
  const isSelected = (stringId: number, fret: number) =>
    selected.some(
      (location) => location.stringId === stringId && location.fret === fret,
    );

  function handleCellKey(
    event: KeyboardEvent<SVGRectElement>,
    location: FretboardLocation,
  ) {
    const { key } = event;
    if (key === "Enter" || key === " ") {
      event.preventDefault();
      if (!event.repeat) onSelect?.(location);
      return;
    }

    let rowIndex = strings.findIndex(({ id }) => id === location.stringId);
    let { fret } = location;
    switch (portrait ? portraitArrowKeys.get(key) : key) {
      case "ArrowLeft":
        fret = Math.max(0, fret - 1);
        break;
      case "ArrowRight":
        fret = Math.min(board.fretCount, fret + 1);
        break;
      case "ArrowUp":
        rowIndex = Math.max(0, rowIndex - 1);
        break;
      case "ArrowDown":
        rowIndex = Math.min(strings.length - 1, rowIndex + 1);
        break;
      default:
        return;
    }
    event.preventDefault();
    const keyAtDestination = `${strings[rowIndex]!.id}-${fret}`;
    event.currentTarget.ownerSVGElement
      ?.querySelector<SVGRectElement>(
        `[data-fretboard-cell="${keyAtDestination}"]`,
      )
      ?.focus({ preventScroll: true });
  }

  return (
    <svg
      viewBox={portrait ? "0 0 240 1248" : "-24 0 1248 240"}
      role={onSelect ? "group" : "img"}
      aria-label="Fretboard neck"
      className={
        portrait
          ? "mx-auto block h-[936px] w-[180px] overflow-visible"
          : "block h-auto w-full overflow-visible"
      }
    >
      <g transform={portrait ? `translate(240 24) rotate(90)` : undefined}>
        {Array.from({ length: board.fretCount + 1 }, (_, fret) => {
          const x =
            fret === 0
              ? (20 + fretStart) / 2
              : (fretBoundaries[fret - 1]! + fretBoundaries[fret]!) / 2;
          return (
            <text
              key={fret}
              data-fret-number={fret}
              x={x}
              y="2"
              textAnchor="middle"
              dominantBaseline="central"
              fontSize="18"
              fontWeight="700"
              fill="#30231F"
            >
              {fret}
            </text>
          );
        })}
        <rect data-neck-surface x="20" y="20" width="1160" height="200" fill="#4A2C25" />
        <rect x="20" y="20" width="32" height="200" fill="#E8DCC2" />
        {fretBoundaries.map((x, index) => (
          <line
            key={index}
            data-fret-wire={index}
            x1={x}
            x2={x}
            y1="20"
            y2="220"
            stroke="#B8B6B2"
            strokeWidth="1.5"
            vectorEffect="non-scaling-stroke"
          />
        ))}
        {landmarkPositions.map(({ fret, x, y }, index) => (
          <circle
            key={`${fret}-${index}`}
            data-landmark-fret={fret}
            cx={x}
            cy={y}
            r="7"
            fill="#D5C4A1"
          />
        ))}
        {strings.map(({ id, position }) => {
          const y = stringRows.get(id)!;
          const strokeWidth = 1 + (position - 1) * 0.5;
          const openNote = notes.find(
            (note) => note.stringId === id && note.fret === 0,
          );
          const active = openNote !== undefined;
          const tuningText = includeOctave
            ? (scale ? accessibleLabels.sharps : cellLabels).get(`${id}-0`)
            : shortTuningLabels.get(id);
          return (
            <g key={id}>
              <circle
                data-open-string-label
                data-open-string-id={id}
                data-active={active}
                stroke={tonics.has(`${id}-0`) ? "#087F73" : undefined}
                strokeWidth="4"
                cx={openStringCenter}
                cy={y}
                r="15"
                fill={
                  (explorer || dense) && isSelected(id, 0)
                    ? "#F5BC62"
                    : active
                      ? "#D5C4A1"
                      : "#41362E"
                }
              />
              <text
                x={openStringCenter}
                y={y}
                textAnchor="middle"
                dominantBaseline="central"
                fontSize="18"
                fill={active ? "#30231F" : "white"}
              >
                {!blankMarkers && (openNote?.text ?? tuningText)}
              </text>
              <line
                data-string-id={id}
                x1="20"
                x2="1180"
                y1={y}
                y2={y}
                stroke="silver"
                strokeWidth={strokeWidth}
                vectorEffect="non-scaling-stroke"
              />
            </g>
          );
        })}
        {notes
          .filter((note) => note.fret > 0)
          .map(({ stringId, fret, text, x, y }) => (
            <g
              key={`${stringId}-${fret}`}
              data-note-label
              data-note-string-id={stringId}
              data-note-fret={fret}
            >
              <circle
                cx={x}
                cy={y}
                r="15"
                fill={
                  (explorer || dense) && isSelected(stringId, fret)
                    ? "#F5BC62"
                    : "#D5C4A1"
                }
                stroke={tonics.has(`${stringId}-${fret}`) ? "#087F73" : "#33231F"}
                strokeWidth={tonics.has(`${stringId}-${fret}`) ? 4 : 1}
              />
              <text
                x={x}
                y={y}
                textAnchor="middle"
                dominantBaseline="central"
                fontSize="15"
                fontWeight="600"
                fill="#30231F"
              >
                {!blankMarkers && text}
              </text>
            </g>
          ))}
        {onSelect &&
          Array.from(cells, ([stringId, row]) =>
            row.map((cell, fret) => (
              <rect
                key={`${stringId}-${fret}`}
                data-fretboard-cell={`${stringId}-${fret}`}
                x={cell.left}
                y={cell.top}
                width={cell.right - cell.left}
                height={cell.bottom - cell.top}
                role="button"
                aria-label={`String ${stringId}, fret ${fret}, ${cellLabels.get(`${stringId}-${fret}`)}`}
                aria-pressed={isSelected(stringId, fret)}
                tabIndex={
                  activeCell.stringId === stringId && activeCell.fret === fret
                    ? 0
                    : -1
                }
                className="focus-visible:stroke-blue-600 focus-visible:outline-none"
                strokeWidth="2"
                vectorEffect="non-scaling-stroke"
                onFocus={(event) => {
                  setActiveCell({ stringId, fret });
                  event.currentTarget.scrollIntoView({
                    block: "nearest",
                    inline: "nearest",
                  });
                }}
                onKeyDown={(event) => handleCellKey(event, { stringId, fret })}
                fill="transparent"
                onClick={() => onSelect({ stringId, fret })}
              />
            )),
          )}
      </g>
    </svg>
  );
}

export default function FretboardWorkbench({
  review,
}: {
  review: string | string[] | undefined;
}) {
  const [view, setView] = useState<"notes" | "scales">("notes");
  const [tonic, setTonic] = useState<NoteSpelling>({ letter: "C", accidental: 0 });
  const [collection, setCollection] = useState(scaleCollections[0]!);
  const [markerLabels, setMarkerLabels] = useState<"notes" | "degrees" | "intervals" | "blank">("notes");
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
  const dense = review === "dense";
  const sparse = review === "sparse";
  const explorer = !dense && !sparse;
  const displaySpelling = explorer ? spelling : "sharps";
  const scale = explorer && view === "scales";
  const singlePitch = explorer && overlay === "single";
  const tonicClass = pitchClassFromSpelling(tonic);
  const tonicLocations = scale || singlePitch ? findPitchClassLocations(board, tonicClass) : [];
  const tonicAddresses = new Set(tonicLocations.map(addressKey));
  function labelAt(location: FretboardLocation, octaves = true) {
    if (scale) {
      return scaleLabelAtLocation(board, location, tonic, collection.value, spelling, octaves);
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
    scale ? scaleLocations(board, tonic, collection.value) : tonicLocations;
  const blankMarkers = scale && markerLabels === "blank";
  const roleText = markerLabels === "intervals" ? scaleIntervalText : scaleDegreeText;
  const roleLabels = new Map(
    scale && (markerLabels === "degrees" || markerLabels === "intervals")
      ? matches.map(location => [addressKey(location), roleText(tonicClass, collection.value, location.pitch)])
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
  const notes = positionNoteLabels(labels, cells);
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
        <div className={`mt-4 flex w-[94%] flex-wrap items-center gap-x-2 gap-y-2 text-xs sm:text-sm lg:w-[72.8%] [@media(max-height:450px)]:mt-1 ${scale ? "lg:gap-x-4" : "sm:gap-x-4"}`}>
          <div role="tablist" aria-label="Explorer view" className="flex gap-2">
            {(["notes", "scales"] as const).map(tab => <button key={tab} id={`tab-${tab}`} role="tab" aria-selected={view === tab} aria-controls="explorer-panel" tabIndex={view === tab ? 0 : -1}
              className="rounded border px-2 py-1 aria-selected:bg-stone-700 aria-selected:text-white"
              onClick={() => setView(tab)}
              onKeyDown={event => {
                if (["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) {
                  event.preventDefault();
                  const next = event.key === "Home" ? "notes" : event.key === "End" ? "scales" : view === "notes" ? "scales" : "notes";
                  setView(next);
                  document.getElementById(`tab-${next}`)?.focus();
                }
              }}>{tab === "notes" ? "Notes" : "Scales"}</button>)}
          </div>
          {scale && (
            <>
              <label className="flex items-center gap-1">
                Tonic
                <select
                  className="rounded border border-current px-1 py-1 lg:px-2"
                  value={formatNoteSpelling(tonic)}
                  onChange={event => {
                    const option = scaleTonics.find(({ label }) => label === event.currentTarget.value);
                    if (option) {
                      setTonic(option.spelling);
                      setOverlay("single");
                    }
                  }}
                >
                  {scaleTonics.map(({ label }) => <option key={label}>{label}</option>)}
                </select>
              </label>
              <label className="flex items-center gap-1">
                Collection
                <select
                  className="rounded border border-current px-1 py-1 lg:px-2"
                  value={collection.value}
                  onChange={event => {
                    const option = scaleCollections.find(({ value }) => value === event.currentTarget.value);
                    if (option) setCollection(option);
                  }}
                >
                  {scaleCollections.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
                </select>
              </label>
              <label className="flex items-center gap-1">
                Marker labels
                <select
                  className="rounded border border-current px-1 py-1 lg:px-2"
                  value={markerLabels}
                  onChange={event => {
                    const value = event.currentTarget.value;
                    if (value === "notes" || value === "degrees" || value === "intervals" || value === "blank") {
                      setMarkerLabels(value);
                    }
                  }}
                >
                  <option value="notes">Notes</option>
                  <option value="degrees">Degrees</option>
                  <option value="intervals">Intervals</option>
                  <option value="blank">Blank</option>
                </select>
              </label>
              <span className="sr-only">{formatNoteSpelling(tonic)} {collection.title ?? collection.label}</span>
            </>
          )}
          <label hidden={view !== "notes"} className={view === "notes" ? "flex items-center gap-1 sm:gap-2" : "hidden"}>
            Note overlay
            <select
              className="rounded border border-current px-1 py-1 sm:px-2"
              value={overlay === "single" ? tonicClass : overlay ?? ""}
              onChange={(event) => {
                const value = event.currentTarget.value;
                const pitch = pitchClasses.find(option => String(option) === value);
                if (pitch === undefined) {
                  setOverlay(value === "all" ? "all" : null);
                } else {
                  if (pitch !== tonicClass) setTonic(spellingFromPitchClass(pitch, spelling));
                  setOverlay("single");
                }
              }}
            >
              <option value="">No overlay</option>
              <option value="all">Show All Notes</option>
              {pitchClasses.map((pitchClass) => (
                <option key={pitchClass} value={pitchClass}>
                  {formatNoteSpelling(pitchClass === tonicClass ? tonic : spellingFromPitchClass(pitchClass, spelling))}
                </option>
              ))}
            </select>
          </label>
          <label hidden={view !== "notes"} className={view === "notes" ? "flex items-center gap-1 sm:gap-2" : "hidden"}>
            Note spelling
            <select
              className="rounded border border-current px-1 py-1 sm:px-2"
              value={spelling}
              onChange={(event) => {
                const next = event.currentTarget.value === "flats" ? "flats" : "sharps";
                setSpelling(next);
                if (singlePitch) setTonic(spellingFromPitchClass(tonicClass, next));
              }}
            >
              <option value="sharps">Sharps</option>
              <option value="flats">Flats</option>
            </select>
          </label>
          <label className="flex items-center gap-1 sm:gap-2">
            <input
              type="checkbox"
              checked={includeOctave}
              onChange={(event) => setIncludeOctave(event.currentTarget.checked)}
            />
            Label octave number
          </label>
        </div>
      )}
      <div id="explorer-panel" role={explorer ? "tabpanel" : undefined} aria-labelledby={explorer ? `tab-${view}` : undefined} className="contents">
      {explorer && inspector}
      <div
        role="region"
        aria-label="Fretboard scroll area"
        tabIndex={sparse ? undefined : -1}
        className="mt-auto hidden w-[94%] overflow-x-auto pt-3 md:block lg:w-[72.8%]"
      >
        <div
          className={
            dense || sparse ? "min-w-[920px]" : "min-w-[920px] lg:min-w-0"
          }
        >
          <Fretboard
            blankMarkers={blankMarkers}
            scale={scale}
            tonics={scale ? tonicAddresses : noTonicAddresses}
            explorer={explorer}
            dense={dense}
            notes={notes}
            includeOctave={!explorer || includeOctave}
            cellLabels={cellLabels}
            selected={selected}
            onSelect={onSelect}
          />
        </div>
      </div>
      <div
        aria-label="Fretboard scroll area"
        role="region"
        tabIndex={sparse ? 0 : -1}
        className="mt-auto h-[72dvh] min-h-0 w-[94%] overflow-y-auto md:hidden"
      >
        <Fretboard
          blankMarkers={blankMarkers}
          portrait
          scale={scale}
          tonics={scale ? tonicAddresses : noTonicAddresses}
          explorer={explorer}
          dense={dense}
          notes={notes}
          includeOctave={!explorer || includeOctave}
          cellLabels={cellLabels}
          selected={selected}
          onSelect={onSelect}
        />
      </div>
      {dense && inspector}
      </div>
    </main>
  );
}

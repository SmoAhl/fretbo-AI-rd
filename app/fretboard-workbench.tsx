"use client";

import { useState, type KeyboardEvent } from "react";
import {
  findPitchClassLocations,
  type FretboardLocation,
} from "../domain/fretboard/fretboard.js";
import { formatNoteSpelling } from "../domain/music-theory/pitch-pitch-classes-and-spelling/note-text.js";
import type { PitchClass } from "../domain/music-theory/pitch-pitch-classes-and-spelling/pitch-class.js";
import { spellingFromPitchClass } from "../domain/music-theory/pitch-pitch-classes-and-spelling/spelling-selection.js";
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
const pitchClassOptions = pitchClasses.map((pitchClass) => ({
  pitchClass,
  label: formatNoteSpelling(spellingFromPitchClass(pitchClass, "sharps")),
}));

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
const registeredLabels = denseNoteLabels(board);
const allNoteLabels = denseNoteLabels(board, false);
const cellLabels = new Map(
  registeredLabels.map((label) => [addressKey(label), label.text]),
);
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
  portrait = false,
  explorer,
  dense,
  notes,
  selected,
  onSelect,
}: {
  portrait?: boolean;
  explorer: boolean;
  dense: boolean;
  notes: NoteLabelPosition[];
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
      <g transform={portrait ? "translate(240 24) rotate(90)" : undefined}>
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
        <rect x="20" y="20" width="1160" height="200" fill="#4A2C25" />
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
          const active = notes.some(
            (note) => note.stringId === id && note.fret === 0,
          );
          return (
            <g key={id}>
              <circle
                data-open-string-label
                data-open-string-id={id}
                data-active={active}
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
                {explorer
                  ? shortTuningLabels.get(id)
                  : cellLabels.get(`${id}-0`)}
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
                stroke="#33231F"
                strokeWidth="1"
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
                {text}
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
  const [overlay, setOverlay] = useState<PitchClass | "all" | null>(null);
  const [selected, setSelected] = useState<FretboardLocation[]>([]);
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
  const selectionLabels = selected.map((location) =>
    noteLabelAtLocation(board, location),
  );
  const matches =
    typeof overlay === "number" ? findPitchClassLocations(board, overlay) : [];
  const markedLocations = new Map(
    [...matches, ...selected].map((location) => [
      addressKey(location),
      location,
    ]),
  );
  const labels = dense
    ? registeredLabels
    : sparse
      ? sparseNoteFixture.map((location) =>
          noteLabelAtLocation(board, location),
        )
      : overlay === "all"
        ? allNoteLabels
        : Array.from(markedLocations.values(), (location) =>
            noteLabelAtLocation(board, location, false),
          );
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
      className={`flex min-h-dvh flex-col items-center pb-1 ${explorer ? "pt-4 lg:pt-16 [@media(max-height:450px)]:pt-1" : "pt-16"}`}
    >
      <h1
        className={`w-full max-w-2xl px-6 text-3xl font-semibold ${explorer ? "[@media(max-height:450px)]:text-xl" : ""}`}
      >
        FretboAIrd
      </h1>
      {explorer && (
        <label className="mt-4 flex w-[94%] items-center gap-2 text-sm lg:w-[72.8%] [@media(max-height:450px)]:mt-1">
          Note overlay
          <select
            className="rounded border border-current px-2 py-1"
            value={overlay ?? ""}
            onChange={(event) => {
              const value = event.currentTarget.value;
              setOverlay(
                value === "all"
                  ? value
                  : (pitchClasses.find((option) => String(option) === value) ??
                      null),
              );
            }}
          >
            <option value="">No overlay</option>
            <option value="all">Show All Notes</option>
            {pitchClassOptions.map(({ pitchClass, label }) => (
              <option key={pitchClass} value={pitchClass}>
                {label}
              </option>
            ))}
          </select>
        </label>
      )}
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
            explorer={explorer}
            dense={dense}
            notes={notes}
            selected={selected}
            onSelect={onSelect}
          />
        </div>
      </div>
      <div
        aria-label="Fretboard scroll area"
        role="region"
        tabIndex={sparse ? 0 : -1}
        className="mt-auto h-[72dvh] w-[94%] overflow-y-auto md:hidden"
      >
        <Fretboard
          portrait
          explorer={explorer}
          dense={dense}
          notes={notes}
          selected={selected}
          onSelect={onSelect}
        />
      </div>
      {dense && inspector}
    </main>
  );
}

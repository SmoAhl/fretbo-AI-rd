import type { ScaleType } from "../domain/music-theory/scales-and-modes/scales.js";
import type { PitchClass } from "../domain/music-theory/pitch-pitch-classes-and-spelling/pitch-class.js";
import type { SpellingPolicy } from "../domain/music-theory/pitch-pitch-classes-and-spelling/spelling-selection.js";

export type ExplorerView = "notes" | "scales";
export type ScaleMarkerLabels = "notes" | "degrees" | "intervals" | "blank";

type ExplorerControlsProps = {
  view: ExplorerView;
  tonicLabel: string;
  tonicOptions: readonly string[];
  collection: ScaleType;
  markerLabels: ScaleMarkerLabels;
  overlayValue: PitchClass | "all" | "";
  pitchOptions: readonly { value: PitchClass; label: string }[];
  spelling: SpellingPolicy;
  includeOctave: boolean;
  onViewChange: (view: ExplorerView) => void;
  onTonicChange: (label: string) => void;
  onCollectionChange: (collection: ScaleType) => void;
  onMarkerLabelsChange: (labels: ScaleMarkerLabels) => void;
  onOverlayChange: (value: string) => void;
  onSpellingChange: (spelling: SpellingPolicy) => void;
  onIncludeOctaveChange: (includeOctave: boolean) => void;
};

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

export default function ExplorerControls({
  view,
  tonicLabel,
  tonicOptions,
  collection,
  markerLabels,
  overlayValue,
  pitchOptions,
  spelling,
  includeOctave,
  onViewChange,
  onTonicChange,
  onCollectionChange,
  onMarkerLabelsChange,
  onOverlayChange,
  onSpellingChange,
  onIncludeOctaveChange,
}: ExplorerControlsProps) {
  const scale = view === "scales";
  const selectedCollection = scaleCollections.find(({ value }) => value === collection);

  return (
    <div className={`mt-4 flex w-[94%] flex-wrap items-center gap-x-2 gap-y-2 text-xs sm:text-sm lg:w-[72.8%] [@media(max-height:450px)]:mt-1 ${scale ? "lg:gap-x-4" : "sm:gap-x-4"}`}>
      <div role="tablist" aria-label="Explorer view" className="flex gap-2">
        {(["notes", "scales"] as const).map(tab => <button key={tab} id={`tab-${tab}`} role="tab" aria-selected={view === tab} aria-controls="explorer-panel" tabIndex={view === tab ? 0 : -1}
          className="rounded border px-2 py-1 aria-selected:bg-stone-700 aria-selected:text-white"
          onClick={() => onViewChange(tab)}
          onKeyDown={event => {
            if (["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) {
              event.preventDefault();
              const next = event.key === "Home" ? "notes" : event.key === "End" ? "scales" : view === "notes" ? "scales" : "notes";
              onViewChange(next);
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
              value={tonicLabel}
              onChange={(event) => onTonicChange(event.currentTarget.value)}
            >
              {tonicOptions.map((label) => <option key={label}>{label}</option>)}
            </select>
          </label>
          <label className="flex items-center gap-1">
            Collection
            <select
              className="rounded border border-current px-1 py-1 lg:px-2"
              value={collection}
              onChange={(event) => {
                const option = scaleCollections.find(({ value }) => value === event.currentTarget.value);
                if (option) onCollectionChange(option.value);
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
                  onMarkerLabelsChange(value);
                }
              }}
            >
              <option value="notes">Notes</option>
              <option value="degrees">Degrees</option>
              <option value="intervals">Intervals</option>
              <option value="blank">Blank</option>
            </select>
          </label>
          <span className="sr-only">{tonicLabel} {selectedCollection?.title ?? selectedCollection?.label}</span>
        </>
      )}
      <label hidden={view !== "notes"} className={view === "notes" ? "flex items-center gap-1 sm:gap-2" : "hidden"}>
        Note overlay
        <select
          className="rounded border border-current px-1 py-1 sm:px-2"
          value={overlayValue}
          onChange={(event) => onOverlayChange(event.currentTarget.value)}
        >
          <option value="">No overlay</option>
          <option value="all">Show All Notes</option>
          {pitchOptions.map(({ value, label }) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </label>
      <label hidden={view !== "notes"} className={view === "notes" ? "flex items-center gap-1 sm:gap-2" : "hidden"}>
        Note spelling
        <select
          className="rounded border border-current px-1 py-1 sm:px-2"
          value={spelling}
          onChange={(event) => onSpellingChange(event.currentTarget.value === "flats" ? "flats" : "sharps")}
        >
          <option value="sharps">Sharps</option>
          <option value="flats">Flats</option>
        </select>
      </label>
      <label className="flex items-center gap-1 sm:gap-2">
        <input
          type="checkbox"
          checked={includeOctave}
          onChange={(event) => onIncludeOctaveChange(event.currentTarget.checked)}
        />
        Label octave number
      </label>
    </div>
  );
}

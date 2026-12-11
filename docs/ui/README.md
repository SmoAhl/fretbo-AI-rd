# Standalone UI v1 roadmap

The first workbench lets a guitarist explore physical locations, individual notes, scales and chord tones across a landscape neck. This roadmap records the approved design. Implementation requires a separate request. The [interactive fretboard ExecPlan](../../plans/interactive-fretboard.md) covers the first two milestones. See [status](../STATUS.md) for delivered capabilities.

## Instrument and interaction

UI v1 assumes phones are used in landscape orientation. The approved static board uses horizontal scrolling within the sparse and dense views to keep note labels readable at 844 × 390.

Start with an empty, dark rosewood-inspired neck, metallic strings and fret wires, standard six-string tuning, high E at the top and the nut on the left. The open column (0) plus frets 1–17 give 108 locations. Notes shows each string’s tuning at the nut. Scales uses the same open-location marker for tuning when inactive and the scale-context note when highlighted or selected. The octave setting applies to both labels. Both tabs use identical fretboard dimensions and position. Show every fret number by default above its space, with 0 above the nut. Landmark dots are also visible. Annotation controls remain a later step.

Fret spaces narrow progressively. Use a configurable presentation taper, preferably gentler than physical guitar proportions. Choose it by reviewing the narrowest fret with the widest supported label, including accidental and octave. Keep marker and text size consistent. Derive each marker's center and the full cell's hit area from the same wire and string geometry. Allow horizontal scrolling when readable labels, clearance or touch targets require more width than the screen provides.

Manual selection identifies individual string/fret locations. Users can toggle several locations on one string, or select a location outside the active overlay. The inspector gives string, fret, note and octave for each. Hand-picked locations persist across tab switches, overlay changes and display preferences, including changes to the chord root or quality. Toggle a selected location again to remove it individually, or use **Clear selection** to remove all hand-picked locations while preserving the active overlay.

Keep root, manual selection and keyboard focus distinguishable. Use one roving tab stop across the board. Tab and Shift+Tab enter or leave it; arrows move by fret or adjacent physical string and stop at the edges. Reveal the entire focused cell when navigation moves outside the viewport. Enter and Space toggle the focused location. Moving focus alone preserves selections.

## Musical views

Visible Notes and Scales tabs switch the controls above the shared fretboard. Both views use the same selection inspector and share the Label octave number preference for displayed note names.

A single Notes pitch and the Scales tonic share one spelling. Choosing a tonic in Scales activates that single pitch in Notes. No overlay and Show All Notes change only the Notes display. The collection and hand-picked locations persist across both tabs.

- **Notes.** Select a pitch class to highlight every occurrence, or use Show All Notes. Offer a sharp/flat preference for free exploration and optional octave numbers with note labels.
- **Scales.** Choose any of the 21 natural, sharp or flat tonic spellings and any of the seven diatonic modes or major/minor pentatonic. Identify major/Ionian and natural minor/Aeolian clearly. Display members across the entire board with their scale-derived spelling, including multiple accidentals when required. At fret 0, show the scale marker without a separate string-name tag. In Scales, Marker labels switches member markers between note names, tonic-relative degree formulas and interval roles. Blank hides text on every marker, including inactive open strings. The inspector and accessible names keep their registered notes.
- **Chord tones.** Choose the root and a supported triad, suspended triad or seventh-chord quality (including supported suspended sevenths) independently of key. Mark every matching location as a tone alternative. This view makes no simultaneous-grip claim.

Offer notes, degrees, intervals and blank markers where a musical reference exists. Scale roles refer to the tonic and chord roles to the root. Scale interval markers show quality and number, such as P1, m3 and P5. Preserve the original musical spelling and role when mapping a pitch class to locations. Music Theory supplies the spelling for every scale member on the board, in accessible cell names and in the inspector. F major shows B♭ even with Notes set to Sharps. G major shows F♯ even with Notes set to Flats. An out-of-collection selection still has an inspectable pitch. In Scales, Music Theory spells a hand-picked note outside the current scale using sharps when the scale contains sharp accidentals and flats when it contains flat accidentals. For a scale without accidentals, Music Theory uses the Notes preference as its fallback. If a scale change makes that location a member, its note name follows the new scale.

## Application boundaries

For every selected tonic and mode, Music Theory calculates the scale and its exact spellings. The UI presents those domain results. Verify spelling with independent expected notes across the supported tonics and modes, including multiple accidentals, and verify rendered labels after query changes. The [Scale Explorer acceptance criteria](../../plans/scale-explorer.md#validation-and-acceptance) specify this coverage.

The [architecture guide](../ARCHITECTURE.md#components-and-boundaries) describes the workbench, its controls and the fretboard renderer. Each view shares one board configuration. Review fixtures choose locations or a density pattern and derive note names and pitches through the domain engines. Draw rows by physical position and identify cells by string ID and fret. Keep note exploration and display changes independent of grip search.

### Chord tones integration checks

Address both findings when implementing Milestone 5.

- **Display rules.** [FretboardWorkbench](../../app/fretboard-workbench.tsx) currently uses `!scale` to decide whether Show All Notes supplies the board labels. Make the active view explicit when choosing matching locations, visible markers, open-string labels and accessible names. Keep shared query and selection state in the workbench. If chord display rules make those calculations difficult to test independently, extract the pure display calculation into a TypeScript module. Verify that switching from Notes with Show All Notes enabled to C major in Chord tones marks only C, E and G locations.
- **Tab navigation and selection.** [ExplorerControls](../../app/explorer-controls.tsx) currently toggles between two tabs with either arrow key and sends End to Scales. Derive arrow, Home and End destinations from the displayed tab order. Keep tab focus in the controls and use the same view-change handler for click and keyboard activation. Verify that hand-picked locations persist across all three tabs and across chord root and quality changes. Check that each tab is reachable by keyboard and that focus follows the active tab.

## Milestones and observable review

| Milestone | Implementation | What to demonstrate and verify |
| --- | --- | --- |
| 1. Landscape SVG foundation | COMPLETE | Developer approved the empty, sparse and dense boards at 1280 × 800 and 844 × 390 on 2026-11-26. The review covered open strings, label placement at frets 1, 12 and 17, and the full final fret after scrolling. See the [checkpoint evidence](../../plans/interactive-fretboard.md#outcomes--retrospective). |
| 2. Free selection and inspection | COMPLETE | Developer approved free selection, inspection, clearing, keyboard navigation including the portrait fix, and dense-board interaction on 2026-12-09. See the [Checkpoint 2 evidence](../../plans/interactive-fretboard.md#outcomes--retrospective). |
| 3. Notes explorer | COMPLETE | The developer approved single pitch class highlighting, Show All Notes, Sharps/Flats and the octave toggle on 2026-12-09. Review covered all 108 locations, selection retention and keyboard operation on desktop and a landscape phone. See the [Notes explorer evidence](../../plans/notes-explorer.md#outcomes--retrospective). |
| 4. Full-neck scale explorer | COMPLETE | Developer approved all five tasks. See the [Scale Explorer ExecPlan and review evidence](../../plans/scale-explorer.md#plan-of-work). Exercise all nine collections. Compare B in D Dorian with B♭ in D Aeolian, the minor-pentatonic ♭3 label, and an out-of-scale selection. Check D natural minor against the [47-location fixture](../../tests/fretboard-music-theory.test.ts) through fret 12 inclusive, then verify mapping through fret 17. Trace one degree to its locations. |
| 5. Full-neck chord-tone explorer | NOT STARTED | Verify menu entries against the named catalog. Compare C major, Csus4 and C7: E belongs to C major, F replaces it in Csus4, and C7 includes B♭. Trace one formula role to every matching location. Pick an E location in C major and verify that the manual selection is distinguishable from the chord-tone highlight. Switch to Csus4 and verify that the same E remains selected and inspectable as the highlight moves to F. Verify selection retention across root changes and tab switches, that toggling removes an individual pick, and that **Clear selection** clears all picks while preserving the active overlay. |
| 6. Integration, accessibility and responsive behavior | NOT STARTED | Exercise empty, single-note, dense, scale and chord views on desktop and phone. Verify accessible names and selection state, visible focus, scrolling both ways, touch accuracy, blank-marker inspection, labels at 1, 12 and 17, and understandable empty/error feedback. Run relevant Vitest tests, typecheck and production build. Record browser observations separately. |

Use a feature branch for authorized implementation. Review the static SVG with the developer before interaction work and the interactive board before explorer work. At each checkpoint show the behavior, walk through the responsible code and explain what check would catch a regression.

## Deferred features

Future instrument and display options include selectable neck lengths (12, 15, 22 or 24 frets), other finishes, string subsets and a gray nonmember background. Future musical workflows include CAGED forms, pentatonic positions, notes-per-string patterns, combined chord/scale overlays, theory circles, Roman numeral and Nashville-number views, broader chord menus and identification from manual selections. Audio, AI chat and persistence are later efforts.

A future reviewed-grip browser can use [Playability](../PLAYABILITY_V1.md) and display placements assessed as `recommendationEligible`. Keep its search tied to changes in search inputs. Broader fingering catalogs and ergonomic ranking remain separate work.

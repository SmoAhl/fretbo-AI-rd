# UI v1 Milestone 4 — Full-neck scale explorer


A living ExecPlan following [.agent/PLANS.md](../.agent/PLANS.md). Resume from Progress and the next developer review. The [UI roadmap](../docs/ui/README.md) records the approved product design.

## Purpose / Big Picture


A guitarist can pick an explicitly spelled tonic and collection, see every member from the nut through fret 17, and inspect how a single note functions across the neck. For example, high E fret 1 in D minor pentatonic can read F4, ♭3 or m3. With marker text hidden, the player can still select it and read F4 in the inspector.

The milestone adds Scales to the public workbench at `/`. This planning pass delivers the implementation sequence. Each coding task ends at its own rendered review. Chord tones, fingering, audio and persistence belong to other efforts.

## Progress


- [x] 2026-12-10T07:58Z — Converted the agreed brief into five tasks, with dependencies, acceptance checks and the Task 1 handoff.
- [x] 2026-12-10T08:36Z — Task 1 implementation and automated verification complete. Rendered desktop and phone examples inspected.
- [x] 2026-12-10T09:35Z — Recorded the developer’s approval of Review 1.
- [x] 2026-12-10T09:36Z — Implemented the tonic and collection pickers and verified Task 2.
- [x] 2026-12-10T10:24Z — Recorded the developer’s approval of Review 2.
- [x] 2026-12-10T10:25Z — Implemented and verified Notes and Degrees marker labels.
- [x] 2026-12-10T10:45Z — Recorded the developer’s approval of Review 3.
- [x] 2026-12-10T10:45Z — Implemented and verified interval marker labels.
- [x] 2026-12-10T10:50Z — Recorded the developer’s approval of Review 4.
- [x] 2026-12-10T10:50Z — Implemented and verified Blank marker mode.
- [x] 2026-12-10T10:59Z — The developer approved Task 5 and requested Milestone 4 closeout.

## Surprises & Discoveries


The Notes formatter chooses a spelling from a Sharps/Flats policy. Scale members already have an exact spelling. Reusing the policy on a member can erase a double accidental or yield the wrong written octave. The scale-run code already computes the written octave from an exact spelling and sounding pitch. [Notes label data](../app/note-label-data.ts) · [Registered scale-run arithmetic](../domain/music-theory/scales-and-modes/scale-run-internals.ts)

The engine keeps the tonic-relative spelled intervals for each scale in its pattern. Its public compact interval formatter includes direction, for example `m3 up`. Task 4 needs a quality-and-number label and must preserve existing directed formatting. [Scale patterns](../domain/music-theory/scales-and-modes/scales.ts) · [Interval text](../domain/music-theory/intervals-and-transposition/interval-text.ts)

The D natural minor fixture specifies exact addresses through fret 12. The public board extends to fret 17. On the shared tuning there are 18 additional members, giving 65 in total. Review 2 specifies their addresses so a passing count cannot hide a misplaced marker. [Engine fixture](../tests/fretboard-music-theory.test.ts) · [Public board configuration](../app/workbench-board.ts)

## Decision Log


2026-12-10, developer correction — Remove separate string-name tuning tags from Scales. Notes and Scales must have identical fretboard size and position. This supersedes the earlier beside-marker tuning design and the first size correction. Open markers retain scale-context labels and registered inspection.

The following product choices came from the developer during Milestone 4 planning on 2026-12-09.

- **View state.** Two visible tabs, Notes and Scales, share manual selection and one octave preference. Task 2 shares one spelled tonic across Notes and Scales. A single Notes selection sets it, and choosing a Scales tonic activates the matching single Notes pitch. No overlay and Show All Notes leave the tonic and collection intact. C is the initial tonic.
- **Musical scope.** Offer all 21 natural, flat and sharp tonic spellings and nine collections. Preserve the engine’s spelling for every generated member, including multiple accidentals. Make the major/Ionian and natural minor/Aeolian aliases clear.
- **Selection and spelling.** Keep hand-picked addresses when the tonic, collection, tab or display changes. Members follow their scale spelling. Music Theory spells hand-picked nonmembers using sharps for a scale with sharp accidentals, flats for a scale with flat accidentals, and the Notes preference when the scale contains no accidentals. Clear selection removes the picks and leaves the active overlay.
- **Marker text.** Offer notes, formula degrees, interval quality and number, and blank markers. Use the same fretboard bounds in both tabs and omit separate tuning tags in Scales. One checkbox controls the written octave on note and tuning labels in both tabs. Accessible cell names and inspector rows always name the registered note.

2026-12-10, plan author — Start with a playable major scale in note mode, then add the pickers and one marker mode per review. This order gives the developer a working tab transition before introducing 189 tonic/collection combinations. Styling and control layout are implementation choices to evaluate in the rendered reviews.

## Outcomes & Retrospective


Milestone 4 is complete. All five reviews received developer approval. The delivered Scale Explorer provides 21 tonic spellings, nine collections and four marker modes on the shared fretboard. Blank hides all marker text, including open strings, while the registered names remain available for inspection. The approved implementation is recorded through commit `832eabc`.

Closeout verification, 2026-12-10. `npm test -- tests/scale-explorer-data.test.ts tests/fretboard-music-theory.test.ts tests/degrees.test.ts tests/degree-text.test.ts tests/interval-text.test.ts` passed 1,638 tests, and `npm run typecheck` passed. The previously recorded final browser run passed 43 cases on the implementation now committed. No Milestone 4 work remains. Chord tones belong to Milestone 5.

Review 5 correction, 2026-12-10. Blank now hides text on every fretboard marker, including inactive open-string tuning. Notes restores tuning on inactive open strings. The browser test verifies the reported C Locrian case with all six open strings inactive, both review widths, and the octave toggle. Repeating the six-spec separate-server run below passed all 43 cases in 38.7 seconds. Build, typecheck and diff checks passed. The Blank review captures were refreshed.

The initial Task 5 implementation kept tuning labels on inactive open strings. The correction above extends Blank to all marker text. Touch and keyboard checks at both review sizes verify all four marker modes, tab restoration, the shared octave setting and the complete final fret after scrolling.

Verification, 2026-12-10. `npm run build`, `npm run typecheck`, and `git diff --check` passed. `npm run test:e2e -- --config .local/task1.playwright.config.ts e2e/scale-explorer.spec.ts e2e/notes-explorer.spec.ts e2e/fretboard-keyboard.spec.ts e2e/home.spec.ts e2e/free-selection.spec.ts e2e/fretboard-dense-interaction.spec.ts` passed all 43 cases in 39.0 seconds against a separately started production server. The regression cases include both review routes. No unmet implementation criteria were found. Developer visual review and Milestone 4 sign-off remain pending.

Review captures under `.local/neck-review/` are `scales-task5-blank-1280.png`, `scales-task5-blank-844.png`, `scales-task5-notes-1280.png`, `scales-task5-notes-844.png`, and `scales-task5-last-fret-844.png`.

Task 4 is ready for Review 4. In D minor pentatonic all D, F and A positions display P1, m3 and P5 respectively. Marker mode and octave changes preserve addresses, selections and registered inspection text. The focused tonic remains distinguishable in the 844 × 390 capture.

Verification, 2026-12-10. `npm test -- tests/interval-text.test.ts tests/scale-explorer-data.test.ts tests/scales.test.ts` passed 728 tests, including the directed interval contract. Build, typecheck and diff checks passed. `npm run test:e2e -- --config .local/task1.playwright.config.ts e2e/scale-explorer.spec.ts e2e/notes-explorer.spec.ts e2e/fretboard-keyboard.spec.ts e2e/home.spec.ts e2e/free-selection.spec.ts e2e/fretboard-dense-interaction.spec.ts` passed all 41 cases against the production build. Review captures are `.local/neck-review/scales-task4-intervals-1280.png` and `.local/neck-review/scales-task4-intervals-844.png`. No unmet implementation criteria were found. Developer visual review remains pending.

Task 3 is ready for Review 3. Scales switches between Notes and Degrees. Only member marker text changes. A selected nonmember keeps its note name, and the inspector and accessible names keep their registered notes. The phone toolbar fits on one row at 844 × 390 so the selected-note table and six strings remain visible.

Verification, 2026-12-10. `npm test -- tests/scale-explorer-data.test.ts tests/degrees.test.ts tests/degree-text.test.ts` passed 1,517 tests. `npm run build`, `npm run typecheck`, and `git diff --check` passed. Against the production build, `npm run test:e2e -- --config .local/task1.playwright.config.ts e2e/scale-explorer.spec.ts e2e/notes-explorer.spec.ts e2e/fretboard-keyboard.spec.ts e2e/home.spec.ts e2e/free-selection.spec.ts e2e/fretboard-dense-interaction.spec.ts` passed 41 cases before the toolbar spacing adjustment. After the spacing change, all 39 existing cases passed again. Two new open-string visibility assertions initially measured hit targets flush with the SVG viewport boundary and failed on fractional-pixel rounding. Both degree cases passed the focused rerun using the same config and `e2e/scale-explorer.spec.ts --grep "degree labels preserve"` after the assertions measured the rendered labels. The final-fret check still verifies all six full hit targets.

Review captures under `.local/neck-review/` are `scales-task3-degrees-1280.png`, `scales-task3-degrees-844.png`, `scales-task3-open-844.png`, and `scales-task3-last-fret-844.png`. No unmet Task 3 acceptance criterion was found during implementation verification. Developer visual review remains pending.

Review 2 correction, 2026-12-10. The developer requested a shared tonic in both directions. The active single Notes pitch and Scales tonic now use one spelled note. Selecting a Scales tonic activates its matching Notes overlay, including C♭ with its exact spelling. No overlay and Show All Notes affect the Notes display only. The scale collection and manual addresses persist. Build, typecheck and diff checks passed. The separate-server Playwright run passed all 39 cases across Scale Explorer, Notes Explorer, keyboard, home, free selection and dense interaction. Review 2 remains pending.

Task 2 is ready for Review 2. Scales offers 21 tonic spellings and nine collections. An explicit Scales choice persists across tab switches, and the same board and manual addresses are reused. Independent fixtures verify spelling and matching positions across all 189 combinations. Browser checks cover the 65 D natural minor addresses, keyboard operation, query retention, nonmember respelling, C♭4 at open B, and F𝄪3 at open G.

Verification, 2026-12-10. `npm test -- tests/scale-explorer-data.test.ts tests/fretboard-music-theory.test.ts tests/scales.test.ts tests/pentatonic-scales.test.ts` passed 687 tests. `npm run build`, `npm run typecheck`, and `git diff --check` passed. The managed `npm run test:e2e -- e2e/scale-explorer.spec.ts` passed all 17 test bodies and stalled during teardown. The separate-server run `npm run test:e2e -- --config .local/task1.playwright.config.ts e2e/scale-explorer.spec.ts e2e/notes-explorer.spec.ts e2e/fretboard-keyboard.spec.ts e2e/home.spec.ts` exited successfully with 34 passes.

Review captures under `.local/neck-review/` are `scales-task2-1280.png`, `scales-task2-c-flat-844.png`, `scales-task2-g-sharp-844.png`, and `scales-task2-last-fret-844.png`. No unmet Task 2 acceptance criterion was found during implementation verification. Developer visual review remains pending.

Review 1 open-string correction, 2026-12-10. Inactive open positions in Scales now show their tuning in the existing dark marker. Highlighted or selected open positions show their domain-supplied note spelling in that same marker. The octave setting applies to both. The B major and G♯ major browser check verifies all six labels, highlight and selection state, and the G-string spelling F𝄪3. The production build passed. Scale Explorer, Notes Explorer and home specs passed all 29 cases using the separate-server Playwright configuration. Capture: `.local/neck-review/scales-open-strings-844.png`.

Review 1 tonic correction, 2026-12-10. Opening Scales without a Notes pitch previously cached C major for the session, so choosing E♭ afterward left Scales in C major. The new browser case failed on that sequence before the fix. In Task 1, each visit with a single Notes pitch now updates the tonic using the displayed spelling. Without a single pitch, Scales retains its previous tonic and defaults to C only on the first visit. Task 2 will retain a query explicitly chosen in Scales. Against the production build, `npm run test:e2e -- --config .local/task1.playwright.config.ts e2e/scale-explorer.spec.ts e2e/notes-explorer.spec.ts e2e/fretboard-keyboard.spec.ts` passed 24 cases, including C → E♭ → D♯ and selection retention. Build, typecheck and diff checks passed. Developer review remains pending.

Final size correction, 2026-12-10. Removed separate Scales tuning tags and all scale-dependent SVG viewBox, canvas width, height and translation changes. Both tabs now share the original geometry. `npm run build`, `npm run typecheck` and `git diff --check` passed. The Scale Explorer, keyboard and home regression run passed 22 cases, with one new portrait assertion revealing vertical movement caused by control wrapping. The portrait assertion was corrected to require equal neck size and horizontal position. A focused rerun using `npm run test:e2e -- --config .local/task1.playwright.config.ts e2e/scale-explorer.spec.ts --grep "identical neck"` passed all four cases. Desktop and landscape assertions compare the entire bounding rectangle. Portrait preserves dimensions while vertical placement follows control wrapping. Refreshed captures are `.local/neck-review/scales-fixed-size-1920.png`, `scales-fixed-size-1280.png`, `scales-fixed-size-844.png` and `scales-fixed-size-390.png` in the same directory. This result supersedes the earlier tuning-label and size correction captures.

Review 1 correction, 2026-12-10. The developer reported that Scales reduced the physical fretboard size. Its wider viewBox had been fitted into the original SVG width. The Scales canvas now grows proportionally to preserve the Notes pixel scale, with equivalent extent handling in portrait. New browser assertions compare fret-cell width and height across the two tabs at 1280 × 800 and 844 × 390. The focused run passed nine assertions but stalled during managed-server teardown. The final separate-server command `npm run test:e2e -- --config .local/task1.playwright.config.ts e2e/scale-explorer.spec.ts e2e/fretboard-keyboard.spec.ts e2e/home.spec.ts` passed 19 tests and exited successfully. Typecheck and `git diff --check` passed. Existing scale captures were refreshed and visually inspected. Developer review remains pending.

Task 1 is implemented and ready for developer review. All 30 focused and regression browser cases passed in the final run. Tasks 2–5 and Milestone 4 sign-off remain pending.

Task 1 evidence, 2026-12-10. `npm test -- tests/scale-explorer-data.test.ts tests/fretboard-music-theory.test.ts` passed 17 tests. `npm test -- tests/scales.test.ts tests/pentatonic-scales.test.ts tests/scale-runs.test.ts` passed 621 tests. An earlier combined run also included `tests/spelling-selection.test.ts` and passed 653 tests. `npm run typecheck` passed.

`npm run test:e2e -- e2e/scale-explorer.spec.ts` passed nine assertions after setting `PLAYWRIGHT_BROWSERS_PATH=C:/Users/simoa/AppData/Local/ms-playwright`. The requested five-spec regression command passed 21 assertions. Both managed-server runs stalled during teardown and were interrupted. Initial attempts exposed missing Turbopack aliases and a missing default browser path, both resolved. A separate-server retry on port 3100 failed at navigation with connection timeouts. Running the server and tests within the same command session on port 3101 resolved that environment issue.

Final browser command was `npm run test:e2e -- --config .local/task1.playwright.config.ts e2e/scale-explorer.spec.ts e2e/notes-explorer.spec.ts e2e/free-selection.spec.ts e2e/fretboard-keyboard.spec.ts e2e/home.spec.ts e2e/fretboard-dense-interaction.spec.ts`. It passed all 30 cases in 30.2 seconds and exited successfully against the production build. The temporary config omits the managed server. The separately launched server was stopped afterward.

Review captures are `.local/neck-review/scales-1280-start.png`, `.local/neck-review/scales-844-start.png` and `.local/neck-review/scales-844-end.png`. They show E♭ major with octaves, separate tuning, a selected tonic, keyboard focus and the complete final fret after scrolling. Developer visual approval remains pending. `git diff --check` passed. No Task 1 acceptance failure remains recorded.

Implementation decision — the generic domain spelling operation uses its explicit fallback for a collection containing both sharp and flat accidentals. The Task 1 major scales have a single accidental direction. This additional case is documented in the engine contract for future callers.

## Context and Orientation


The [React workbench](../app/fretboard-workbench.tsx) owns the Notes overlay, spelling preference, octave setting and hand-picked string/fret addresses. Its SVG uses physical string order, roving keyboard focus and the [shared board](../app/workbench-board.ts). Standard tuning runs from high E to low E. Six strings times 18 fret positions, including fret 0, gives 108 playable addresses. The sparse review at `/?review=sparse` is static. The dense review at `/?review=dense` is interactive.

A pitch class identifies a sound across octaves. A spelling also identifies its letter and accidental. E♭ and D♯ therefore have the same sound and locations but generate differently spelled scales. A registered note includes its written octave, as in C♭4. A degree formula describes a member relative to the tonic. In D minor pentatonic F is the second entry, but its degree formula is ♭3 and its interval is m3.

Music Theory supplies musical identity, text and role. Fretboard supplies addresses and sounding pitches. The workbench joins them and the SVG positions labels and handles input. Preserve that boundary and the approved physical string order. See [architecture](../docs/ARCHITECTURE.md), [accepted decisions](../docs/DECISIONS.md#topic-index), [Music Theory](../docs/MUSIC_THEORY_V1.md) and [Fretboard](../docs/FRETBOARD_V1.md).

## Plan of Work


### Task 1 — Open a major scale from Notes


Add visible, named Notes and Scales tabs on `/` with selected-tab and panel semantics, arrow-key navigation, a visible focus indicator and keyboard access to the board. Start in the existing Notes view. On each Scales activation in Task 1, read the current single Notes query through its spelling preference and show major (Ionian) on that tonic. With No overlay or Show All Notes, keep the previous tonic or show C major on the first visit. Hand-picked board locations stay independent of the query. The tonic and collection pickers arrive in Task 2.

For this first overlay, join Music Theory’s ordered spellings and pitch classes to every matching address on the shared board. Keep the existing selection, inspector and roving board position across tab changes. Render the union of members and hand-picked locations, with one marker and one hit target per marked address. Give tonics a visible cue that can coexist with selection and focus. Only a manual pick sets `aria-pressed`. In Scales render the open marker without an additional tuning tag. Use exactly the Notes SVG dimensions and position. Use the shared checkbox for note and tuning text. Use registered names for every accessible cell and inspector row. Resolve exact member spelling through Music Theory. For nonmembers, use a domain-owned scale spelling policy derived from the spelled tonic and collection, with the Notes preference supplied as the fallback for a scale without accidentals. Implement this policy in Task 1 and reuse it in later tasks.

**Automated acceptance.** Start a focused Vitest file for scale-to-board data and a Playwright spec for the public route. On fresh visits compare the *complete* E♭ major and D♯ major address sets against domain search, check their distinct written names, and test both C fallbacks with a manual pick. Start with an open B selected in Notes and E♭ as the single query. In Scales check the retained B3 nonmember, select a tonic, return to Notes and change the query to A. Reopen Scales and verify A major and both pressed cells. Return to E♭ to verify the original registered inspector labels, then clear the picks and compare the remaining marker set to the E♭ major overlay. Also open C major first, then choose E♭ in Notes and verify that Scales updates on the same page. Check octave state in both directions and registered spelling at a written octave boundary in Vitest.

Test both accidental directions on fresh visits to `/` with board octaves off. With Notes set to Sharps, choose F and open Scales. Select high E fret 6 and expect B♭ on its marker and B♭4 in its accessible name and inspector row. With Notes set to Flats, choose G and open Scales. Select high E fret 2 and expect F♯ and F♯4 in the same places. Use Music Theory’s `scaleNoteSpellings` for all member labels.

**Review 1.** At 1280 × 800 and 844 × 390, enter Scales by keyboard, read E♭ major, select and focus a tonic and compare it with another scale member. Check an open marker and identical neck bounds across tabs and scroll to see the full final fret on the phone. Return to Notes and verify its query and manual picks. Show the two rendered sizes and trace one tonic from its spelling to every marked location. This task depends only on the approved Notes workbench.

### Task 2 — Choose any tonic and collection


Extend the scale query from Task 1 with labeled keyboard-operable tonic and collection pickers. Offer each letter A–G as a natural, sharp and flat, including B♯, C♭, E♯ and F♭. Offer Major (Ionian), Dorian, Phrygian, Lydian, Mixolydian, Natural minor (Aeolian), Locrian, Major pentatonic and Minor pentatonic. Keep enharmonic tonic choices distinct. Keep the tonic in sync with the single Notes pitch in both directions. Retain the selected collection across visits, recompute membership after a query change and preserve every manual address. Use the selected collection’s original spellings in the overlay, inspector and accessible names.

**Automated acceptance.** In Vitest cover all 21 × 9 choices, five or seven distinct members as applicable, and every matching address. In Playwright check the picker options, exercise all nine collections on the visible board, and compare the exact D natural minor set through fret 12 with the 47-address fixture. Through frets 13–17, expect 13, 15, 17 on strings 1, 2, 5 and 6, and 14, 15, 17 on strings 3 and 4. Check for 65 unique members before adding picks. Verify G♯ major’s F𝄪 and, with octaves on, open B in C♭ major shows tonic C♭4 in its single open marker. Selecting that open location produces one pressed target and one C♭4 inspector row.

**Review 2.** Enter Scales from E♭ in Notes, choose D Dorian and select open B. Change to Natural minor (Aeolian). B♭ enters the overlay and B3 stays selected outside it. Switch to Notes and verify D. Choose A and return to Scales to verify A natural minor. Choose D in Scales and verify Notes shows D again. Set Notes to Flats. In C major, select high E fret 2 and inspect G♭4. Change to G major and back to C major to see the same pressed cell read F♯4 then G♭4. Automate these transitions and show the C♭4 open marker and F𝄪 at phone size. Depends on Review 1.

### Task 3 — Read degrees relative to the tonic


Add a labeled, keyboard-operable scale marker control with Notes and Degrees. Use the member’s `formula` and `formatDegreeFormula`. Preserve the address set, scale spelling for inspection, tonic cue and manual state. A hand-picked nonmember remains visible and inspectable without acquiring a scale role. Use the single open marker in both modes.

**Automated acceptance.** In D minor pentatonic, with octaves on, select high E fret 1. Change from Notes to Degrees and verify F4 becomes ♭3, the inspector and accessible name still contain F4, and the complete address and pressed sets agree before and after. Compare every ♭3 location with the domain search for F. In C♭ major verify open B shows degree 1 with one target. Toggle octave numbers and verify degree text is stable while registered inspector names remain available.

**Review 3.** Use the control by keyboard and trace the ♭3 from a fretted marker to the same role on another string. Check the tonic and selected nonmember remain identifiable. Show the open-string example and the complete final fret after scrolling on the phone. Depends on Review 2.

### Task 4 — Read interval quality and number


Extend the marker control with Intervals. Reuse the simple ascending interval for each member in the scale pattern and Music Theory’s quality notation. Provide a narrow domain accessor or formatting operation if needed. Keep the existing directed `formatSpelledInterval` contract and its tests. Each occurrence of the tonic reads P1, including those an octave or more apart. Direction and registration belong outside this marker text.

**Automated acceptance.** In Vitest verify simple role labels from the existing patterns, including augmented fourth and diminished fifth, and preserve directed interval output. In Playwright switch D minor pentatonic from Degrees to Intervals. Verify D, F and A read P1, m3 and P5 at every matching address. Changing octaves affects tuning and note mode only. A selected F retains its registered accessible name, inspector row and pressed state.

**Review 4.** Follow high E fret 1 from F4 to ♭3 to m3. Inspect the same role in another octave and compare both markers. Use keyboard focus on a selected tonic to check that all three cues remain legible on the landscape phone. Depends on Review 3 and the Music Theory interval text work in this task.

### Task 5 — Hide marker text and review the complete explorer


Add Blank to the marker control. Hide all marker text, including tuning text at inactive open strings, while keeping marker shapes, the tonic cue, focus, selection, accessible names and registered inspector rows. Restore the active mode on returning to Scales within the session.

**Automated acceptance.** Compare complete address sets across Notes, Degrees, Intervals and Blank for one query with both a picked member and a picked nonmember. Check no marker has visible text in Blank, separate tuning tags are absent, and the two cells still have distinct registered names. Operate the checkbox, pick, move focus and clear in Blank. Only manual selections should change on a pick or clear. Exercise Notes → Scales → Notes with the octave setting changed in Scales.

**Review 5.** At 1280 × 800 and 844 × 390, inspect the nut and frets 1, 12 and 17, scrolling to reveal the whole last cell on the phone. Review a blank selected tonic, then switch to registered note text with an accidental. Check tapping, arrow navigation, enter/exit by Tab and the inspector. Compare against both review routes and the existing Notes controls. Record actual results and obtain developer approval before marking Milestone 4 complete in the roadmap and status. Depends on Review 4.

## Concrete Steps


Run commands from the repository root with the project’s Node 24, npm dependencies and Playwright Chromium installed. Use the [repository setup instructions](../README.md#getting-started) when needed. Start each authorized task with `git status --short --branch`. Check the prior diff, review outcome and any existing approval entry. Include an already-given preceding approval in the current task’s documentation update.

Task 1 creates `tests/scale-explorer-data.test.ts` and `e2e/scale-explorer.spec.ts`. Extend them as the capabilities land. Run these checks once the relevant files exist. The expected result is passing assertions for the current slice and a clean typecheck and whitespace check.

```text
npm test -- tests/scale-explorer-data.test.ts tests/fretboard-music-theory.test.ts
npm run test:e2e -- e2e/scale-explorer.spec.ts
npm run typecheck
git diff --check
```

For Task 1 and final integration run the existing Notes, keyboard, layout and selection checks below. Between those checkpoints rerun specs affected by the current change. For Task 4 also run `npm test -- tests/interval-text.test.ts`. For changes to registered spelling also run `npm test -- tests/scale-runs.test.ts` and affected spelling tests.

```text
npm run test:e2e -- e2e/notes-explorer.spec.ts e2e/free-selection.spec.ts e2e/fretboard-keyboard.spec.ts e2e/home.spec.ts e2e/fretboard-dense-interaction.spec.ts
```

Use `npm run dev` for direct review at the development server’s reported URL. Playwright’s [config](../playwright.config.ts) builds and starts the app separately. At each checkpoint show the developer the relevant rendered state, record commands and outcomes in this plan and stop for review. Advance on the developer’s approval and authorization for the next task.

## Validation and Acceptance


On every tonic or collection change, obtain the musical result from Music Theory using the exact spelled tonic and selected mode or collection. Music Theory owns accidental selection, scale construction, degree and interval calculation, and written-octave calculation. UI code owns controls, state, composition of domain results and rendering. Audit the adapter and components for duplicated musical rules, accidental tables or label corrections. Any missing musical operation belongs in the domain with focused tests.

Task 1 verifies major-scale spelling with independent expected notes, including F major and G major. Task 2 expands domain tests across all 21 tonic spellings and nine collections. Assert the complete ordered spelling, including each letter and accidental, against independently specified musical expectations. Expected values must not be generated by calling the same production operation under test. Cover natural, sharp, flat, enharmonic and multiple-accidental cases. Include D Dorian versus D Aeolian, G♯ major with F𝄪, and C♭ major with C♭4 at the open B location. Supplement domain tests with browser assertions that labels follow the returned spelling after both tonic and mode changes, across markers, accessible names and inspector rows. Counts and pitch-class equality alone do not establish spelling correctness.

Task 1 adds independent domain and browser checks for nonmembers. With Notes set to Flats, G major must spell B-string fret 2 as C♯4. With Notes set to Sharps, F major must spell that location D♭4. In C major the same location follows the Notes preference, C♯4 or D♭4. Assert marker text with and without octaves, registered accessible names and inspector rows, and retained pressed state. On returning to Notes, its own preference applies.

Task 2 extends the policy tests across all supported tonics and collections and checks query transitions on one page. Keep B-string fret 2 selected while changing from G major to G Dorian. Expect C♯4 then D♭4, since G Dorian contains B♭ and E♭. Change to C major and verify the Notes fallback. Check D Dorian as another collection with no accidentals. Compare all results with independent expected spellings and verify membership, addresses and selection remain correct. In Degrees, Intervals and Blank, apply this same policy to nonmember accessible names and inspector rows.

Extend the existing scale and pentatonic domain tests where practical and run `npm test -- tests/scales.test.ts tests/pentatonic-scales.test.ts` alongside the task-specific checks. Record any newly added test path and its actual execution result.

Use the visible SVG for the current orientation. Compare sets keyed by string ID and fret, then separately compare marker count with set size to detect duplicates. Expected scale members come from Music Theory and Fretboard, independently of the UI adapter under test. With manual picks present, compare the rendered union and separately assert membership, pressed state and inspector rows. Fixed musical examples and the D natural minor fixture catch two layers making the same mistake.

The main regression risks are resetting manual or query state when tabs change, forcing free spelling onto scale members, hiding the nut tuning, duplicating a selected member and moving the board’s roving tab stop. In Notes retain the original empty default, all 12 pitch classes, all 108 Show All Notes addresses, spelling and octave controls, and independent selection of two locations that both sound E4. In both views check that moving focus alone preserves selection, Enter/Space toggles the focused address and arrows reveal the entire focused cell. Keep the existing portrait keyboard check as well as both landscape review sizes.

## Idempotence and Recovery


The workbench uses session-local state. Start a fresh page for each first-entry case and stay on the same page for tab-retention cases. Repeating a test run must not require saved browser state. If a browser check fails, inspect the failing action and retained Playwright trace, compare actual and expected string/fret sets and rerun the affected spec. Record a server or teardown failure separately from the assertion results. Preserve existing workspace edits.

## Artifacts and Notes


For each review, record the command, outcome, viewport, query, selected addresses and capture path in this plan. Keep local captures with the existing `.local/neck-review/` examples. The [Notes explorer evidence](notes-explorer.md#outcomes--retrospective) is the baseline. New Scale Explorer browser results will come from the corresponding implementation tasks.

## Interfaces and Dependencies


- **Music Theory.** Compose `scalePitchClasses`, `scaleNoteSpellings` and `collectionDegreeOfPitchClass` on the same spelled tonic and collection. Carry pitch class, spelling, ordinal and formula together. Use `formatNoteSpelling` and `formatRegisteredNote` for display. For member registration, reuse the exact-spelling arithmetic in the scale-run path, extracting a tested Music Theory helper if needed. Verify the supplied spelling matches the pitch class and the resulting note converts back to the sounding pitch, including C♭4/B3 and B♯3/C4. Reuse policy-based note formatting for nonmembers after Music Theory selects the policy for the active scale. Determine accidental direction from the engine-generated collection, including multiple accidentals, and accept the Notes preference as the fallback when the collection has none. This is a new domain capability planned for Task 1. Its contract must take the spelled tonic and collection into account, including modes and pentatonic collections. Document any new public engine operation in its owning contract.
- **Fretboard.** Pass the same board to `findPitchClassLocations`, the label adapter and the renderer. Preserve the returned string ID, fret and pitch for each member occurrence. Use `registeredPitchAtLocation` for a hand-picked nonmember and pass its pitch to Music Theory with the active scale context and fallback preference. Scale exploration uses pitch locations and needs no Playability dependency.
- **Presentation.** Keep the shared spelled tonic, the Notes overlay mode and the scale collection in the workbench. Tab switches only change the visible view. Pass the derived member and selected state to the existing SVG and inspector. Use the existing fret and string geometry for the full hit area and focus scrolling. Scales uses a single open marker per address and the same SVG geometry as Notes.

Revision note — 2026-12-10. Converted the agreed brief into independently reviewable tasks. Added explicit dependencies, register and interval formatting checks, Notes regression coverage and a Task 1 handoff.

Revision note — 2026-12-10. Added the developer’s F major and G major examples to Task 1 to verify scale-member spelling under both Notes preferences.

Revision note — 2026-12-10. Made domain ownership of every musical calculation explicit and required independent expected-spelling coverage across all supported tonic and collection combinations.

Revision note — 2026-12-10. The developer approved scale-context spelling for hand-picked nonmembers, with the Notes preference used only for collections without accidentals. Updated Task 1, the domain interface, acceptance tests and handoff to supersede the earlier universal Notes fallback.

## Proposed implementation prompt


```text
Implement UI v1 Milestone 4, Task 1 only. Follow AGENTS.md and Task 1 / Review 1 in plans/scale-explorer.md.

Music Theory is the source of truth for scale spelling. Obtain each scale from the engine using its spelled tonic and collection. In Task 1 add the domain-owned nonmember policy and its planned tests. Prefer sharps for scales containing sharps, flats for scales containing flats, and the Notes preference for scales without accidentals. Keep all musical calculations, including accidentals and written octaves, in the domain. Add independent expected-spelling assertions for Task 1 as specified in Validation and Acceptance, and run the affected domain tests.

On /, add keyboard-accessible Notes and Scales tabs over the shared board and inspector. Start in Notes. On each entry to Scales, show major (Ionian) on the displayed single Notes pitch. With No overlay or Show All Notes, use the previous tonic or C on first entry. Retain hand-picked addresses and the shared octave preference across tab switches. Map and spell the full-neck overlay through Music Theory and Fretboard. Distinguish the tonic, manual selection and focus. Keep identical fretboard bounds across tabs and omit separate tuning tags in Scales.

Test E♭ and D♯ first visits, both C fallbacks, returning after a Notes query change, selection in both directions and Clear selection. Compare complete address sets and registered labels. Preserve Notes, keyboard navigation and both review routes. Verify Music Theory supplies B♭ in F major with Notes set to Sharps and F♯ in G major with Notes set to Flats. Check the marker, accessible cell name and inspector in both cases.

Add the focused Vitest and e2e/scale-explorer.spec.ts cases in the plan. Run npm run test:e2e -- e2e/scale-explorer.spec.ts, the specified regressions, npm run typecheck and git diff --check. Show the public board at 1280 × 800 and 844 × 390. Record actual results, captures and unmet criteria in the ExecPlan. Report changed files and stop at Review 1. Leave the pickers, other marker modes, staging and committing for later.
```

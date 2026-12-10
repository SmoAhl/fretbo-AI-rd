# UI v1 Milestone 4 — Full-neck scale explorer


A living ExecPlan following [.agent/PLANS.md](../.agent/PLANS.md). Resume from Progress and the next developer review. The [UI roadmap](../docs/ui/README.md) records the approved product design.

## Purpose / Big Picture


A guitarist can pick an explicitly spelled tonic and collection, see every member from the nut through fret 17, and inspect how a single note functions across the neck. For example, high E fret 1 in D minor pentatonic can read F4, ♭3 or m3. With marker text hidden, the player can still select it and read F4 in the inspector.

The milestone adds Scales to the public workbench at `/`. This planning pass delivers the implementation sequence. Each coding task ends at its own rendered review. Chord tones, fingering, audio and persistence belong to other efforts.

## Progress


- [x] 2026-12-10T07:58Z — Converted the agreed brief into five tasks, with dependencies, acceptance checks and the Task 1 handoff.
- [ ] Task 1 — Show a major scale from Notes. Complete Review 1.
- [ ] Task 2 — Choose the tonic and collection. Complete Review 2.
- [ ] Task 3 — Read scale degrees. Complete Review 3.
- [ ] Task 4 — Read intervals. Complete Review 4.
- [ ] Task 5 — Explore with blank markers. Complete Review 5 and obtain developer sign-off for UI v1 Milestone 4.

## Surprises & Discoveries


The Notes formatter chooses a spelling from a Sharps/Flats policy. Scale members already have an exact spelling. Reusing the policy on a member can erase a double accidental or yield the wrong written octave. The scale-run code already computes the written octave from an exact spelling and sounding pitch. [Notes label data](../app/note-label-data.ts) · [Registered scale-run arithmetic](../domain/music-theory/scales-and-modes/scale-run-internals.ts)

The engine keeps the tonic-relative spelled intervals for each scale in its pattern. Its public compact interval formatter includes direction, for example `m3 up`. Task 4 needs a quality-and-number label and must preserve existing directed formatting. [Scale patterns](../domain/music-theory/scales-and-modes/scales.ts) · [Interval text](../domain/music-theory/intervals-and-transposition/interval-text.ts)

The D natural minor fixture specifies exact addresses through fret 12. The public board extends to fret 17. On the shared tuning there are 18 additional members, giving 65 in total. Review 2 specifies their addresses so a passing count cannot hide a misplaced marker. [Engine fixture](../tests/fretboard-music-theory.test.ts) · [Public board configuration](../app/workbench-board.ts)

## Decision Log


The following product choices came from the developer during Milestone 4 planning on 2026-12-09.

- **View state.** Two visible tabs, Notes and Scales, share manual selection and one octave preference. Seed Scales once from the displayed single Notes pitch, otherwise C major. Keep each view’s query for the session so the guitarist can compare them.
- **Musical scope.** Offer all 21 natural, flat and sharp tonic spellings and nine collections. Preserve the engine’s spelling for every generated member, including multiple accidentals. Make the major/Ionian and natural minor/Aeolian aliases clear.
- **Selection and spelling.** Keep hand-picked addresses when the tonic, collection, tab or display changes. Members follow their scale spelling. Music Theory spells hand-picked nonmembers using sharps for a scale with sharp accidentals, flats for a scale with flat accidentals, and the Notes preference when the scale contains no accidentals. Clear selection removes the picks and leaves the active overlay.
- **Marker text.** Offer notes, formula degrees, interval quality and number, and blank markers. Keep tuning beside the open-string marker so the player can read both. One checkbox controls the written octave on note and tuning labels in both tabs. Accessible cell names and inspector rows always name the registered note.

2026-12-10, plan author — Start with a playable major scale in note mode, then add the pickers and one marker mode per review. This order gives the developer a working tab transition before introducing 189 tonic/collection combinations. Styling and control layout are implementation choices to evaluate in the rendered reviews.

## Outcomes & Retrospective


Planning is complete. Milestone 3 has developer sign-off. Milestone 4 implementation, browser evidence and developer approvals are pending. Record each result below its checkpoint as work proceeds.

## Context and Orientation


The [React workbench](../app/fretboard-workbench.tsx) owns the Notes overlay, spelling preference, octave setting and hand-picked string/fret addresses. Its SVG uses physical string order, roving keyboard focus and the [shared board](../app/workbench-board.ts). Standard tuning runs from high E to low E. Six strings times 18 fret positions, including fret 0, gives 108 playable addresses. The sparse review at `/?review=sparse` is static. The dense review at `/?review=dense` is interactive.

A pitch class identifies a sound across octaves. A spelling also identifies its letter and accidental. E♭ and D♯ therefore have the same sound and locations but generate differently spelled scales. A registered note includes its written octave, as in C♭4. A degree formula describes a member relative to the tonic. In D minor pentatonic F is the second entry, but its degree formula is ♭3 and its interval is m3.

Music Theory supplies musical identity, text and role. Fretboard supplies addresses and sounding pitches. The workbench joins them and the SVG positions labels and handles input. Preserve that boundary and the approved physical string order. See [architecture](../docs/ARCHITECTURE.md), [accepted decisions](../docs/DECISIONS.md#topic-index), [Music Theory](../docs/MUSIC_THEORY_V1.md) and [Fretboard](../docs/FRETBOARD_V1.md).

## Plan of Work


### Task 1 — Open a major scale from Notes


Add visible, named Notes and Scales tabs on `/` with selected-tab and panel semantics, arrow-key navigation, a visible focus indicator and keyboard access to the board. Start in the existing Notes view. On the first Scales activation, read the current single Notes query through its spelling preference and initialize major (Ionian). Both No overlay and Show All Notes initialize C major even when a location is selected. Show the current scale name. Returning to Scales restores that scale after subsequent Notes changes. The tonic and collection pickers arrive in Task 2.

For this first overlay, join Music Theory’s ordered spellings and pitch classes to every matching address on the shared board. Keep the existing selection, inspector and roving board position across tab changes. Render the union of members and hand-picked locations, with one marker and one hit target per marked address. Give tonics a visible cue that can coexist with selection and focus. Only a manual pick sets `aria-pressed`. In Scales show tuning beside the open marker, including when both name the same note. Use the shared checkbox for note and tuning text. Use registered names for every accessible cell and inspector row. Resolve exact member spelling through Music Theory. For nonmembers, use a domain-owned scale spelling policy derived from the spelled tonic and collection, with the Notes preference supplied as the fallback for a scale without accidentals. Implement this policy in Task 1 and reuse it in later tasks.

**Automated acceptance.** Start a focused Vitest file for scale-to-board data and a Playwright spec for the public route. On fresh visits compare the *complete* E♭ major and D♯ major address sets against domain search, check their distinct written names, and test both C fallbacks with a manual pick. Start with an open B selected in Notes and E♭ as the single query. In Scales check the retained B3 nonmember, select a tonic, return to Notes and change the query to A. Reopen Scales and verify E♭ major, both pressed cells and their inspector rows. Clear the picks and compare the remaining marker set to the original major overlay. Check octave state in both directions and registered spelling at a written octave boundary in Vitest.

Test both accidental directions on fresh visits to `/` with board octaves off. With Notes set to Sharps, choose F and open Scales. Select high E fret 6 and expect B♭ on its marker and B♭4 in its accessible name and inspector row. With Notes set to Flats, choose G and open Scales. Select high E fret 2 and expect F♯ and F♯4 in the same places. Use Music Theory’s `scaleNoteSpellings` for all member labels.

**Review 1.** At 1280 × 800 and 844 × 390, enter Scales by keyboard, read E♭ major, select and focus a tonic and compare it with another scale member. Check an open marker beside its tuning and scroll to see the full final fret on the phone. Return to Notes and verify its query and manual picks. Show the two rendered sizes and trace one tonic from its spelling to every marked location. This task depends only on the approved Notes workbench.

### Task 2 — Choose any tonic and collection


Extend the scale query from Task 1 with labeled keyboard-operable tonic and collection pickers. Offer each letter A–G as a natural, sharp and flat, including B♯, C♭, E♯ and F♭. Offer Major (Ionian), Dorian, Phrygian, Lydian, Mixolydian, Natural minor (Aeolian), Locrian, Major pentatonic and Minor pentatonic. Keep enharmonic tonic choices distinct. Retain the selected query across visits, recompute membership after a query change and preserve every manual address. Use the selected collection’s original spellings in the overlay, inspector and accessible names.

**Automated acceptance.** In Vitest cover all 21 × 9 choices, five or seven distinct members as applicable, and every matching address. In Playwright check the picker options, exercise all nine collections on the visible board, and compare the exact D natural minor set through fret 12 with the 47-address fixture. Through frets 13–17, expect 13, 15, 17 on strings 1, 2, 5 and 6, and 14, 15, 17 on strings 3 and 4. Check for 65 unique members before adding picks. Verify G♯ major’s F𝄪 and, with octaves on, open B in C♭ major shows tuning B3 beside tonic C♭4. Selecting that open location produces one pressed target and one C♭4 inspector row.

**Review 2.** Enter Scales from E♭ in Notes, choose D Dorian and select open B. Change to Natural minor (Aeolian). B♭ enters the overlay and B3 stays selected outside it. Switch to Notes, change the query to A, and verify both A and D natural minor are restored on their own tabs. Set Notes to Flats. In C major, select high E fret 2 and inspect G♭4. Change to G major and back to C major to see the same pressed cell read F♯4 then G♭4. Automate these transitions and show the C♭4/B3 nut pairing and F𝄪 at phone size. Depends on Review 1.

### Task 3 — Read degrees relative to the tonic


Add a labeled, keyboard-operable scale marker control with Notes and Degrees. Use the member’s `formula` and `formatDegreeFormula`. Preserve the address set, scale spelling for inspection, tonic cue and manual state. A hand-picked nonmember remains visible and inspectable without acquiring a scale role. Keep tuning text beside open markers in both modes.

**Automated acceptance.** In D minor pentatonic, with octaves on, select high E fret 1. Change from Notes to Degrees and verify F4 becomes ♭3, the inspector and accessible name still contain F4, and the complete address and pressed sets agree before and after. Compare every ♭3 location with the domain search for F. In C♭ major verify open B shows B3 beside degree 1 with one target. Toggle octave numbers and verify degree text is stable while tuning changes.

**Review 3.** Use the control by keyboard and trace the ♭3 from a fretted marker to the same role on another string. Check the tonic and selected nonmember remain identifiable. Show the open-string example and the complete final fret after scrolling on the phone. Depends on Review 2.

### Task 4 — Read interval quality and number


Extend the marker control with Intervals. Reuse the simple ascending interval for each member in the scale pattern and Music Theory’s quality notation. Provide a narrow domain accessor or formatting operation if needed. Keep the existing directed `formatSpelledInterval` contract and its tests. Each occurrence of the tonic reads P1, including those an octave or more apart. Direction and registration belong outside this marker text.

**Automated acceptance.** In Vitest verify simple role labels from the existing patterns, including augmented fourth and diminished fifth, and preserve directed interval output. In Playwright switch D minor pentatonic from Degrees to Intervals. Verify D, F and A read P1, m3 and P5 at every matching address. Changing octaves affects tuning and note mode only. A selected F retains its registered accessible name, inspector row and pressed state.

**Review 4.** Follow high E fret 1 from F4 to ♭3 to m3. Inspect the same role in another octave and compare both markers. Use keyboard focus on a selected tonic to check that all three cues remain legible on the landscape phone. Depends on Review 3 and the Music Theory interval text work in this task.

### Task 5 — Hide marker text and review the complete explorer


Add Blank to the marker control. Hide marker text for members and manual picks while keeping the marker shapes, tonic cue, focus, selection, tuning text, accessible names and registered inspector rows. Restore the active mode on returning to Scales within the session.

**Automated acceptance.** Compare complete address sets across Notes, Degrees, Intervals and Blank for one query with both a picked member and a picked nonmember. Check no marker has visible text in Blank, all six tuning labels remain, and the two cells still have distinct registered names. Operate the checkbox, pick, move focus and clear in Blank. Only manual selections should change on a pick or clear. Exercise Notes → Scales → Notes with the octave setting changed in Scales.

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
- **Presentation.** Keep independently initialized query state and the shared settings in the workbench. Pass the derived member and selected state to the existing SVG and inspector. Use the existing fret and string geometry for the full hit area and focus scrolling. An open tuning label and an open marker can have different text for the same address.

Revision note — 2026-12-10. Converted the agreed brief into independently reviewable tasks. Added explicit dependencies, register and interval formatting checks, Notes regression coverage and a Task 1 handoff.

Revision note — 2026-12-10. Added the developer’s F major and G major examples to Task 1 to verify scale-member spelling under both Notes preferences.

Revision note — 2026-12-10. Made domain ownership of every musical calculation explicit and required independent expected-spelling coverage across all supported tonic and collection combinations.

Revision note — 2026-12-10. The developer approved scale-context spelling for hand-picked nonmembers, with the Notes preference used only for collections without accidentals. Updated Task 1, the domain interface, acceptance tests and handoff to supersede the earlier universal Notes fallback.

## Proposed implementation prompt


```text
Implement UI v1 Milestone 4, Task 1 only. Follow AGENTS.md and Task 1 / Review 1 in plans/scale-explorer.md.

Music Theory is the source of truth for scale spelling. Obtain each scale from the engine using its spelled tonic and collection. In Task 1 add the domain-owned nonmember policy and its planned tests. Prefer sharps for scales containing sharps, flats for scales containing flats, and the Notes preference for scales without accidentals. Keep all musical calculations, including accidentals and written octaves, in the domain. Add independent expected-spelling assertions for Task 1 as specified in Validation and Acceptance, and run the affected domain tests.

On /, add keyboard-accessible Notes and Scales tabs over the shared board and inspector. Start in Notes. On first entry to Scales, show major (Ionian) on the displayed single Notes pitch, otherwise C major. Retain each query, hand-picked addresses and the shared octave preference across tab switches. Map and spell the full-neck overlay through Music Theory and Fretboard. Distinguish the tonic, manual selection and focus. Keep tuning beside the open marker.

Test E♭ and D♯ first visits, both C fallbacks, returning after a Notes query change, selection in both directions and Clear selection. Compare complete address sets and registered labels. Preserve Notes, keyboard navigation and both review routes. Verify Music Theory supplies B♭ in F major with Notes set to Sharps and F♯ in G major with Notes set to Flats. Check the marker, accessible cell name and inspector in both cases.

Add the focused Vitest and e2e/scale-explorer.spec.ts cases in the plan. Run npm run test:e2e -- e2e/scale-explorer.spec.ts, the specified regressions, npm run typecheck and git diff --check. Show the public board at 1280 × 800 and 844 × 390. Record actual results, captures and unmet criteria in the ExecPlan. Report changed files and stop at Review 1. Leave the pickers, other marker modes, staging and committing for later.
```

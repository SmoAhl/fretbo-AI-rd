# UI v1 Milestone 3 — Notes explorer


This draft follows the [ExecPlan protocol](../.agent/PLANS.md). It is ready for developer review. Implementation begins in a separate coding chat after authorization.

## Purpose / Big Picture


A guitarist can find one note everywhere on the neck, reveal all 108 locations, and inspect individual pitches. The public entry point is `/`. The [UI roadmap](../docs/ui/README.md) records approval of the interactive board through Milestone 2. This effort covers its Notes explorer only.

## Progress


- [x] 2026-12-09T09:27Z — Recorded the selector and display choices and prepared four proposed review tasks.
- [ ] Developer reviews the whole plan and accepts it or requests changes.
- [x] 2026-12-09T09:42Z — Implemented and verified Task 1 after the developer requested that slice.
- [x] 2026-12-09T09:59Z — Developer approved Task 1.
- [x] 2026-12-09T10:04Z — Implemented and verified Show All Notes.
- [x] 2026-12-09T10:12Z — Developer approved Task 2.
- [x] 2026-12-09T10:21Z — Implemented and verified the Notes spelling preference.
- [x] 2026-12-09T11:11Z — Developer approved Task 3.
- [x] 2026-12-09T11:30Z — Implemented and verified the board octave checkbox.
- [ ] Developer reviews Task 4 before Milestone 3 sign-off.
- [ ] Implement and review each authorized task in order. Record the actual evidence and developer approval after each.
- [ ] Record Milestone 3 sign-off in the roadmap and update the [capability overview](../docs/STATUS.md).

## Surprises & Discoveries


The public board mounts two SVGs for responsive layout. Anchor assertions to the visible board. All 108 hit targets already exist on an empty board, so counting buttons cannot prove that Show All Notes works. Open-string highlights use the six permanent tuning labels at the nut.

## Decision Log


On 2026-12-09 the developer chose one compact selector. It starts at **No overlay** and ultimately offers each of the 12 pitch classes once plus **Show All Notes**.

The developer chose note names alone as the board default. **Label octave number** adds the register to board labels. The inspector always identifies the full registered note.

The developer chose to show the preferred spelling in the selector. Changing from sharps to flats renames C♯ to D♭ while preserving the active pitch class and all selected addresses. This plan proposes retaining the existing sharp spelling default.

## Outcomes & Retrospective


The developer approved Tasks 1–3. The public selector highlights every match for one pitch class or all notes. Browser checks compared the complete E and F address sets with the Fretboard Engine and checked all 108 Show All Notes addresses at 1280 × 800 and 844 × 390. Clear selection preserves the overlay, Notes overlay changes preserve selections, and keyboard focus moves independently. Sharps and Flats retain the same query and manual selection. Task 4 adds optional octave numbers to public board labels and is ready for developer review. Scales, chord tones, Playability, audio and persistence belong to other efforts.

## Context and Orientation


[The page shell](../app/page.tsx) hosts the [client workbench](../app/fretboard-workbench.tsx), which uses the [shared six-string, 17-fret board](../app/workbench-board.ts). Its sparse and dense review routes are existing fixtures. Manual selection stores string ID and fret. Equal pitches at different addresses can be selected independently. The public board shows short note names, with registered text in the inspector and cell names.

The [Fretboard contract](../docs/FRETBOARD_V1.md) owns the addresses of pitch matches. The [Music Theory contract](../docs/MUSIC_THEORY_V1.md) owns note spelling and formatting. Following D017, D022 and D054 in the [decision log](../docs/DECISIONS.md), React owns the query and preferences and SVG draws the results. Changing the Notes overlay preserves manual selections, including when returning to No overlay. Moving focus, changing a preference, or clearing manual selections preserves the query.

## Plan of Work


**Task 1 — Find one pitch class.** On the public board, provide a labeled compact selector for No overlay and the twelve pitch classes. Use the existing sharp default and note-only board labels. Keep tuning visible at the nut. Render the union of query matches and manually selected addresses, with one marker per address. Make manual selection distinguishable from an overlay match and keyboard focus distinguishable from both. The inspector lists only manual selections. Keep the existing review fixtures available.

**Review 1.** Choose E and compare the entire highlighted address set against the Fretboard Engine on the shared board. Both open E strings must be highlighted. Tap high E fret 1 outside the overlay. Its marker reads F and its inspector row reads F4. Select an E inside the overlay too. Clear selection: the F marker disappears and every E remains. Pick a location again, change to F, and verify that the inspector and pressed cells retain the hand-picked locations. The overlay contains only F matches. Returning to No overlay leaves the hand-picked locations visible. Verify keyboard access to the selector and board on the public page.

**Task 2 — Show All Notes.** Add the final selector option and derive all addresses from the same board. Reuse Task 1 selection behavior. **Review 2.** On the visible board compare the rendered address set with all six strings at frets 0–17. Expect six active nut labels and 102 fretted labels, each address once. On high E, fret 17 reads A and the inspector reads A5. Clearing selection leaves all 108 locations highlighted. Switching to one pitch class replaces the overlay and preserves manual selection.

**Task 3 — Switch between sharps and flats.** Apply one spelling preference to selector options, visible note labels, cell names and inspector rows. Keep query identity independent of its text. **Review 3.** Choose C♯ and select B-string fret 2. Switch to flats. The selector and marker show D♭, the inspector shows D♭4, and the same cell remains pressed. Verify the complete highlighted address set is identical before and after the switch. Switch back to sharps and check the same location again.

**Task 4 — Toggle octave numbers and review the milestone.** Add the Label octave number control, initially off. Apply it to board note labels, including open strings. Keep the inspector and accessible cell names registered in both settings. **Review 4.** In Show All Notes, select high E fret 17. Toggle octave numbers on and off: A → A5 → A. The inspector stays at A5 and the selection and overlay survive both changes. Review legibility at the nut and frets 1, 12 and 17 on desktop and a landscape phone, including an accidental with an octave. Record sign-off only after the developer reviews the rendered result.

## Concrete Steps


Work from the repository root. Start each authorized task with `git status --short --branch`. Inspect the current diff and the last approved checkpoint. For the first task, add a focused `e2e/notes-explorer.spec.ts`; extend it at later checkpoints. Run `npm run test:e2e -- e2e/notes-explorer.spec.ts` and `npm run typecheck`. The expected outcome is that the current task's cases pass.

Inspect existing public-board assertions, especially [free selection](../e2e/free-selection.spec.ts), where the old marker default is E4. Update assertions affected by an agreed display change while preserving checks for independent selection and full inspector text. Run affected existing specs by actual path. Use focused Vitest cases for pure mapping or formatting logic introduced by a task. Run `git diff --check` and inspect new files directly. Report actual commands, results, rendered examples and gaps.

## Validation and Acceptance


Use the four review scenarios above on the normal route. Review at 1280 × 800 and 844 × 390. Keep existing portrait keyboard behavior, local scrolling and single board tab stop intact. Scope checks to the visible SVG, compare addresses rather than counts alone, and distinguish accessible pressed state from overlay membership. Use the existing board configuration in search comparisons. The developer reviews each diff and rendered behavior before the next task.

## Idempotence and Recovery


Reload the public page to restore the initial state. Each scenario can then be repeated. When a check fails, inspect the failing action and retained Playwright trace if available. Resume the same task from the working diff and last reviewed checkpoint.

## Artifacts and Notes


Record browser observations, command results and approval dates here as tasks land. Link milestone evidence from the roadmap at sign-off. Leave capability status at Milestone 2 until new behavior has been delivered.

Task 1 evidence. `npm run typecheck` passed. `npm run test:e2e -- e2e/notes-explorer.spec.ts` reported two passing cases before Windows test-server teardown stalled. A rerun of the Notes explorer, free selection, keyboard, home, and dense interaction specs against the same production build reported 16 passes and exited successfully. The rerun used a local Playwright config without its managed server, a separately started loopback server and the installed Chromium path through `PLAYWRIGHT_BROWSERS_PATH`. The repository Playwright config required no changes.

Review screenshots are `.local/neck-review/notes-explorer-1280.png` and `.local/neck-review/notes-explorer-844.png`. Both show the E overlay, open E4 and an out-of-overlay F4 selected in amber, and a focus outline around the F cell. The landscape view fits all six strings and retains horizontal scrolling for the last frets.

After the selection behavior changed, `npm run test:e2e -- e2e/notes-explorer.spec.ts` reported both viewport cases passing. The cases cover retaining selected locations on E → F and F → No overlay, and clearing hand-picked notes with an overlay active. The managed server stalled during teardown again and was stopped. Type checking and the diff whitespace check passed.

Task 2 evidence. The focused Notes explorer command above reported four passing browser cases before Windows test-server teardown stalled. A rerun of `e2e/notes-explorer.spec.ts`, `e2e/home.spec.ts` and `e2e/fretboard-dense-interaction.spec.ts` with the separately started loopback server and temporary Playwright config passed all 13 cases and exited successfully. `npm run typecheck` and `git diff --check` passed. The new cases assert the full address set, both selection transitions and the complete visibility of high E fret 17 after scrolling.

Show All Notes captures are `.local/neck-review/show-all-notes-1280.png`, `.local/neck-review/show-all-notes-844-start.png` and `.local/neck-review/show-all-notes-844.png`. The start view shows the nut and the scrolled view shows fret 17, its A marker and the A5 inspector row.

Task 3 evidence. `npm run test:e2e -- e2e/notes-explorer.spec.ts` reported five passing cases before Windows test-server teardown stalled. A broader run caught the new controls wrapping at 390 × 844 and pushing the board below its expected bottom edge. The controls now use compact spacing and text at narrow widths. After rebuilding, 19 cases passed and exited successfully across `e2e/notes-explorer.spec.ts`, `e2e/fretboard-keyboard.spec.ts`, `e2e/free-selection.spec.ts`, `e2e/home.spec.ts` and `e2e/fretboard-dense-interaction.spec.ts`, using the separately started loopback server and temporary Playwright config. `npm run build`, `npm run typecheck` and `git diff --check` passed.

The Task 3 capture is `.local/neck-review/notes-spelling-flats-844.png`. It shows the D♭ query, Flats preference and selected D♭4 at B-string fret 2. The browser test checks the marker, accessible cell name, inspector and complete address set across the spelling change, then checks selection and spelling in Show All Notes and No overlay.

Task 4 evidence. `npm run test:e2e -- e2e/notes-explorer.spec.ts` reported seven passing cases before Windows test-server teardown stalled. A rerun against the same production build with a separately started loopback server and temporary Playwright config passed all 21 cases and exited successfully. It covered `e2e/notes-explorer.spec.ts`, `e2e/fretboard-keyboard.spec.ts`, `e2e/free-selection.spec.ts`, `e2e/home.spec.ts` and `e2e/fretboard-dense-interaction.spec.ts`. `npm run typecheck` and `git diff --check` passed.

The new cases use Space to toggle the checkbox at 1280 × 800 and 844 × 390. They check A → A5 → A at fret 17, E → E4 → E at the nut, D♭4 with Flats, all 108 addresses, pressed state and keyboard return to the same board cell. They also check octave labels in the single-pitch-class and No overlay modes. The review captures are `.local/neck-review/notes-octaves-1280.png`, `.local/neck-review/notes-octaves-844-start.png` and `.local/neck-review/notes-octaves-844.png`. Developer review of label legibility and milestone sign-off remain open.

## Interfaces and Dependencies


Use `findPitchClassLocations(board, pitchClass)` for a single query. The [note data helper](../app/note-label-data.ts) already uses `registeredPitchAtLocation` and `noteFromRegisteredPitch`. Use `spellingFromPitchClass` for option names, `formatNoteSpelling` for short labels and `formatRegisteredNote` for registered text. Preserve SVG geometry and address-based event handling. The plan requires no new package or domain API.

Revision note — 2026-12-09. After trying Task 1, the developer chose to preserve hand-picked notes across Notes overlay changes, including No overlay. Clear selection still clears only hand-picked notes.

Revision note — 2026-12-09. Expanded the planning brief into a draft ExecPlan after the developer chose the selector behavior and requested reviewable implementation tasks.

## Proposed implementation prompt


For the separate coding chat:

```text
Implement UI v1 Milestone 3, Task 4 only, following AGENTS.md and
plans/notes-explorer.md, especially Task 4 and Review 4.

On /, add a labeled, keyboard-accessible “Label octave number” checkbox,
off by default. Apply it to public board labels in all overlay modes,
including open-string tuning labels. Reuse app/note-label-data.ts and
the shared board in app/fretboard-workbench.tsx. Keep the chosen spelling,
overlay addresses, manual selection and current board focus position.
The inspector and accessible cell names always include the octave.
Preserve the sparse and dense review routes.

Extend e2e/notes-explorer.spec.ts. At 1280 × 800 and 844 × 390, choose
Show All Notes, select high E fret 17, and operate the checkbox by keyboard.
Verify A → A5 → A at that fret and E → E4 → E at the high E nut.
The A5 inspector row and accessible name, pressed state, and all 108
addresses must survive both toggles. Verify that Flats still yields a
registered flat such as D♭4 with octaves on. Show rendered examples
with octave labels at both sizes, including the nut and frets 1, 12
and 17, and the complete final fret after scrolling on the phone.
Include an accidental with an octave in the examples.

Run npm run test:e2e -- e2e/notes-explorer.spec.ts, affected existing
keyboard and responsive specs by path, npm run typecheck and git diff --check.
Record actual commands, results, rendered evidence and unmet criteria in the
ExecPlan. Stop for developer review before Milestone 3 sign-off. Leave later
milestones, staging and committing to the developer.
```

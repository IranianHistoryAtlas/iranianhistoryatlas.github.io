# Stage 5 release review — 6 December 2026
Review target: feature/historical-state-synchronization (PR #12), not main. Baseline for this review: e1b14d0a755cb476c4ef6ea85d66efadc363f14b. This is a staged research atlas, not certification of historical accuracy.

## Technical checks and scope
- Stage 4 CI run 47668381607 passed dataset, build, desktop/narrow Chromium, mobile, audio and PWA/offline checks.
- Stage 5 makes map and timeline consume the same resolved render state, exposes reference-year/status metadata, adds adaptive playback milestones for neighbor relationships and territorial transitions, and refreshes the selected neighbor dock on language switch.
- Added Qarakhanid coverage with three documented relationship windows (990–999, 999–1008, 1209–1213), and a 1801 Georgia annexation guard.
- Catalogue: 22 political identities, 41 relationship intervals; 39 wide snapshots (2 withheld); 10 transition safeguards; 37 period records, 88 people records, 63,026 nonzero historical years.
- New release tests: independent expected sets at year-before/year-of/year-after boundaries; adaptive playback transition protection; synchronized DOM years and map availability; bilingual detail; medieval and contemporary lanes; source-key and inventory integrity. New commit CI results must be checked before approval.

## Acceptance matrix
| Requirement | Status / limits |
|---|---|
| Shared chronological state | Implemented for map, timeline, period heading, ruler and event context; search and detail use existing navigation. Tests added. |
| Map date consistency | Targeted guardrails; source geometries not universally validated. Two known conflicting snapshots withheld. |
| Ruler synchronization | Recorded reigns resolved by year. Historical independent verification of all 88 people and associated terms remains incomplete. |
| Simultaneous polities | Existing overlapping period bands and ruler records preserved; contextual lanes optional. Not comprehensive coverage. |
| Verified neighboring context | Initial sourced catalogue. Windows are editorial approximations, not exact adjacency reconstructions. Early Islamic, Central Asian and ancient regional coverage incomplete. |
| Approximate map reference | Explicit distinction and missing-geometry handling. No new polygons. |
| Full-range software audit | 63,026 years tested in preceding CI; extended boundary checks in this stage. |
| References and uncertainty | Source-key and URL syntax integrity plus 26 targeted content checks (source-review.json); remaining source records not independently verified in this stage. |
| Desktop, mobile, bilingual, playback, audio, PWA | Regression checks included; confirm current CI. |
| Owner review | Draft PR #12; no merge or deployment. |

## Historical release blockers
- No verified replacements for the 1715 and 1815 reconstructions.
- No complete year-by-year independent boundary reconstruction audit, and no comprehensive verification of every legacy ruler, event, source link or neighboring relationship.
- Before/after screenshot comparison and human visual review not completed; current CI generates actual preview artifacts.
- Several source labels describe broad historical state series rather than homogeneous continuous regimes. Uncatalogued relationships are gaps, not evidence of absence.
- Treat computational consistency separately from independent scholarly historical validation.

## Release recommendation
Keep as draft pending owner review. Even if current CI passes, the full original historical acceptance criteria have not been met. A scoped research/beta release would require explicit owner acceptance of the documented gaps. Do not silently classify every remaining source or map as verified. No direct merge or deployment.

## Stage 6 update
Stage 5 CI passed (47669183137). All 100 previously unreviewed reference records received an explicit review status: 88 targeted content checks; 12 limited-access or unreviewed. The catalogue now has 138 source records including 12 added references: 123 targeted content-checked across stages, 15 limited-access/evidence, 0 unreviewed. Source-level review is not exhaustive claim-level verification. Corrected Darius II accession to 423 BCE (documented 404 versus 403 BCE endpoint conflict), Ziyarid survival to c. 1090, Ebadi citation, Alexander citations, Persepolis coordinate source, and added two date-specific local evidence markers. Cliopatria candidate researched, point queries inaccessible; both contradictory original maps remain withheld. See source-review.json and geometry-replacement-review.md. Stage 6 CI pending. Keep draft; independent map validation and owner preview approval remain outstanding.

## Stage 7 update
Stage 6 CI passed (47670621440). Actual desktop and phone baseline images inspected. Fixed overlapping desktop Ecbatana/realm labels, unreadable narrow contextual timeline labels and missing reset/fullscreen glyphs. Added representative desktop/mobile/RTL/dark screenshot and layout regressions. See docs/visual-review.md. Stage 7 CI and post-change screenshots must be checked. Historical blockers remain unchanged; keep PR #13 draft pending owner acceptance.

Stage 7 first visual pass confirmed desktop label and icon fixes and identified short-screen timeline crowding. A follow-up reserves map space and keeps controls within the compact viewport; explanatory footer omitted on short screens only. CI and final preview inspection pending.

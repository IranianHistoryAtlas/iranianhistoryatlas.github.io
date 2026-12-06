# Stage 7 — visual and functional review
Baseline: 5417039132ca651205a3e5fbc21ea309fe5426c3; Stage 6 CI run 47670621440 passed 11 Python tests, 63,026 nonzero historical years (4,574 with compatible reference reconstructions), 630 transition-boundary years, and five mobile viewports. Production main remains separate from draft PR #13.

## Actual pre-change screenshots inspected
From Stage 6 Chromium job 146148625579 (JPEG bytes in logs):
- Desktop 1440 × 920, 500 BCE: Achaemenid region, ruler context, year and default family timeline visible; Ecbatana and the political territory label overlap; reset and fullscreen controls show missing glyphs.
- Phone 390 × 844, 500 BCE: compact header, map, ruler/key/tools rail and playback controls fit the viewport; the ruler and political map context are legible, with no overlapping Ecbatana/realm labels.

## Implemented changes
- Apply existing realm-label collision avoidance on desktop as well as mobile, testing additional short displacements when necessary.
- Replace reset/fullscreen Unicode glyphs with lightweight SVG icons; retain localized accessible names, behavior and existing layout.
- Contextual timeline: persistent, independently readable polity labels above their exact date bars, including narrow windows and phone layouts. Larger label click target and theme-aware text; separate from historical x-axis and bar geometry. Scroll/resizing remain available.
- Add a browser visual-review script capturing actual English/Persian, dark mode, mobile and desktop cases, including no-map Safavid 1643 and Bukhara detail, modern neighbor context and landscape. Test synchronized years, no horizontal overflow, label extents, chronological availability and errors.
- Automated layout checks do not replace human visual review. Stage 7 CI and post-change image inspection must be completed before approval.

## Scope and limitations
No historical records, map geometries, logo, sound, or service worker changed. Source-level historical verification remains incomplete: 15 references have limited evidence/access and 1715/1815 polygons remain withheld. The changes do not certify every map label in every possible state, accessibility on all assistive devices, or browsers other than tested Chromium. Before/after review is representative rather than an exhaustive screenshot comparison. No merge or deployment.

## First post-change visual inspection
CI run 47671192662 generated nine actual JPEG previews. Inspected all nine: desktop 500 BCE, 1650, 1643 and 2026; 390px English 1650, Persian dark, Bukhara detail; 320px 1650; and 844×390 Persian dark landscape. Desktop Ecbatana and the political realm label no longer overlap; reset and fullscreen SVG icons render. Neighbor labels appear independently of interval bar widths in English and Persian. The 1643 ruler and no-compatible-map message are correct; Bukhara opens as text without a polygon. The 2026 pane displays contemporary border relationships and the ended Soviet interval at the centered atlas endpoint. On the smallest/landscape screens, Fit rows still consumed most of the map and clipped lower controls. A second layout pass budgets the actual date/playback strip, reserves map space, compacts short-screen controls, and adds a viewport-gap check and explicit RTL heading anchor. On compact screens the explanatory footer is omitted to preserve space; chart rows remain vertically scrollable, and mode, zoom, filter, playback and resizing controls remain. Stage 7 follow-up CI and screenshot review required.

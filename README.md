# Iranian History Atlas · اطلس تاریخ ایران

[Open the official atlas](https://iranianhistoryatlas.github.io/)

Explore Iran and the wider Iranian historical world from the Paleolithic Zagros to 2026 CE, in English or Persian. The initial view opens at 500 BCE. Drag the chronological network to move through time. Its vertical cursor controls the map, city affiliations, rulers and event context. Switch between family ties and political succession to read the same dates through different relationships.

## Optional background sound

Open the logo menu and select Background sound to listen to the original ambient composition by Pouya Hosseini. It is intentionally quiet, loops with soft fades, pauses when the app is hidden and starts when the browser permits, or following the visitor's first interaction. A persistent mute preference and the mobile bottom-bar speaker control allow immediate opt-out. The recording is not required for initial rendering and is not part of the required offline cache. See [soundtrack rights](audio/README.md) and [NOTICE.txt](NOTICE.txt). The recording has separate reserved rights.

## Run locally

Requires Python 3.9+ to build. The delivered HTML can be opened directly and works offline.

```sh
python scripts/build.py
python -m http.server 8000 --directory dist
```

Open http://localhost:8000. No application server, map tokens, network fonts, runtime packages or external tile requests are required.

## Explore

- Choose **Explore a period** to jump among 37 political and archaeological periods. **Whole timeline** fits the complete time axis. The overview slider, year entry and search reach any year. The year after 1 BCE is 1 CE.
- Border references are selected from dated maps applicable to the historical interval. The label gives the reconstruction year. Different dynasties can overlap in a region. Early periods use archaeological sites.
- Click a marker, name, bar or family link to inspect its evidence. Use the profiles to move between relatives, successors, events and places.
- Drag the timeline, play successive years, click the year badge to enter a year, or focus the timeline and press the arrow keys. Shift advances by a decade. Zoom buttons change the scale.
- Search English or Persian names and events with the search button or slash key. Persian and Arabic letter variants and Persian digits are normalized. The chronological axis retains the same direction in Persian.
- Pan or pinch the map. **Layers** controls relief, modern borders, settlements, lifespans, events and timeline height. Appearance, language, layers and timeline height are saved on this browser.

## Validate and deploy

```sh
python -m unittest discover -s tests
python scripts/build.py
python -m pip install playwright==1.56.0
python -m playwright install chromium
python tests/browser.py
```

A system Chromium binary may be supplied through the CHROMIUM environment variable. The browser test exercises the actual portable build at desktop and phone widths.

For GitHub Pages, use the public organization repository **IranianHistoryAtlas/iranianhistoryatlas.github.io**, with the source files at its root and **Settings → Pages → Source → GitHub Actions**. The workflow validates every main-branch push and pull request. Successful main builds publish the dist directory. A manual workflow dispatch is also available.

## Documentation

- [Data and historical editorial policy](docs/data.md)
- [Architecture and development roadmap](docs/architecture.md)
- [Sources and asset licensing](docs/credits.md)

The full-span edition is a curated catalogue. Dates, city visibility and political control are independently modeled. Historical density varies across periods. See record citations, site coverage intervals, and editorial notes for interpretation.

## Map-first edition

The full-stage map remains behind the timeline, navigation and record inspector. Select Compare for a second dated territorial outline; clear it without changing historical time. Political entities in a single source snapshot use separate colors, and regional political reference markers show evidence without asserting additional territorial polygons. Layers expose archaeology, monuments, schematic roads, migration and campaign connectors, object/archival find sites, administrative reference points, approximate battle regions and hydrology. Routes are endpoint connectors, not surveyed itineraries. The catalogue contains 37 periods, 88 people, 32 places, 57 events, 70 relationship records, 39 border snapshots and 15 thematic geographic records. The additions are selective and do not imply complete historical coverage.

## Adaptive map camera

The compact heritage logo opens a vertical navigation menu. Search, language, appearance, sources, full-range time slider and whole-timeline overview are inside it; the current period and selector remain visible. Auto is enabled by default and fits the primary mapped polity, relevant regional entities, comparison outline and selected geographic records in the unobstructed map area. Manual zoom/pan retains the camera within a reconstruction; crossing a reconstruction or choosing a period resumes automatic fitting. The Auto button and reset restore fitting immediately. Global physical vectors and all 39 re-extracted political snapshots avoid the earlier cropped land rectangle. Political geometry is still limited to the wider source frame, and the original relief raster fades outside its regional extent.

## Chronology height and playback

Drag the upper chronology grip up or down to reveal more rows without changing the year or horizontal zoom. Use Fit rows to reveal the network within the available screen space; scroll vertically for any remaining rows. Keyboard: focus the grip and use Up/Down (Shift for larger increments), Home or End. Double-click the grip to fit rows. For very broad time ranges, Show figures enables detailed records instead of the default summary view. Choose 1×, 2×, 3×, 4×, 5× or Adaptive next to Play. Fixed speeds show every year; Adaptive accelerates long periods while stopping at recorded milestones. Height and speed preferences are saved locally.

## Install and attribution

The hosted atlas is an installable progressive web app. Use the menu's **Install / add to home screen** option. On iOS/iPadOS use Safari's Share → Add to Home Screen. New launches start at the initial 500 BCE view; the explicit **Atlas home** action reloads that view while preserving display preferences. A running app may resume instead of launching anew, depending on the operating system. After successful online caching, the embedded atlas and its credits work offline. The standalone HTML remains usable without installation.

Independent project by [Pouya Hosseini](https://drpouyahosseini.github.io/projects.html). See [NOTICE.txt](NOTICE.txt), [LICENSE](LICENSE) and [credits](docs/credits.md). The existing GPL-3.0 and CC BY 4.0 grants are preserved; they do not confer project endorsement or authorship.

## Mobile map-first workspace

On phones, the atlas begins with a nearly full-screen map. The compact logo opens navigation and the period selector sits beside it. Floating Rulers, Key and Tools buttons open one temporary panel at a time; tap the same button, close control or outside the panel to dismiss it. The fixed date bar retains year navigation; Timeline opens the full resizable chronology, including playback and filters. Record details open in a dismissible dock. Dated border references remain visible, and the automatic camera fits the unobstructed map area. The desktop workspace remains unchanged.

## Address migration

The official website is https://iranianhistoryatlas.github.io/. The repository was transferred to its own organization with its development history intact. An installed PWA from the former domain cannot be transferred automatically between origins; reinstall it from the official website. Language, appearance and other local preferences may need to be selected again. All existing licenses remain in force.

## Visual identity

The owner-selected heritage artwork combines the outline of Iran, a terracotta sun, a winged guardian, ancient columns, domed architecture and a citadel. The production mark is a two-color contour trace derived from the supplied image, with an ivory background for legibility. The illustrated outline is symbolic, not a surveyed or historical boundary. The SVG is the common source for the inline brand, favicon and platform PNGs; the maskable PNG is padded to keep the artwork within the safe zone.

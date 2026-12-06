# Architecture and roadmap

The app is a static document assembled from JavaScript, CSS, structured records and local map assets. Python’s standard library packages these into one HTML file, allowing the same build to run offline and under a GitHub Pages project subpath.

The selected year lives in src/core.js. A user gesture, year entry or record selection passes through navigate(). The map, context panel and timeline derive their output from the same state. Pan and zoom are presentation state. They cannot change historical dates independently. The timeline uses a shared linear year scale for bars, edges, ticks, events and the cursor. Overlapping records are assigned separate lanes. The map uses an equirectangular regional projection. Physical geography and modern borders are separate from political reconstructions.

Historical records belong in data. Vector and relief assets belong in geo. src/map and src/timeline contain the respective renderers, while src/app.js handles the surrounding bilingual interface and navigation. The builder embeds every input and performs no network access. The workflow runs offline-data checks and Chromium interaction tests before deployment.

The overview, period selector, chronology, gallery and search all use the shared historical state. Period selection preserves overlapping dynastic claims. The worldwide lifetime of an empire can exceed the interval of its activity on the plateau. Negative/positive historical years convert to contiguous ordinals for year stepping, playback, drag and chart layout. Whole-timeline zoom summarizes periods, while closer scales reveal biographies and relationships. Coverage of places, dated political geometries and cultural figures varies by period.

## Map-first workspace (proposed redesign)

The map is a full-stage SVG, with the navigation, chronological network, context and map tools positioned as overlays. The projection centers the geographic view in the unobstructed area rather than behind the dock. On narrow viewports the context collapses to a native disclosure; the timeline has a bounded scrollable height. Selecting a record uses a nonmodal detail dock rather than blocking the map. A shared record ID highlights the same record wherever it occurs in the map and timeline. Search, layer controls and direct year entry retain their accessible modal dialogs. Existing historical datasets and reconstruction intervals are unchanged.

## Thematic integration

The shared record index now includes themed geographic features and associated places. A record selection highlights related map markers and timeline items; clicking a territorial polygon opens its period at the current year instead of forcing a date jump. Date comparison uses a distinct outline from a second coherent dated snapshot, not an interpolation or mixed-year political map. Independent map layers expose schematic routes, administrative and regional reference markers, archaeological sites, heritage, battles and water features.

The adaptive camera computes geometry bounds once from source vectors, then derives a scale from the usable map rectangle. Map-frame changes, reconstruction changes and comparison changes update the fit. Manual navigation uses the same coordinate system and freezes the scale until a new reference/period is selected or the user restores Auto. A compact, keyboard-operable popover preserves map space; it does not change the historical state. Site labels use simple collision suppression while map markers remain interactive.

## Resizable chronology and playback

The chronology has an independent, persistent height preference, a pointer-captured horizontal resize separator with keyboard support, and a Fit rows control. A viewport-aware height limit protects usable map space; excess genealogical rows remain vertically scrollable. Changing height does not modify the temporal span or year. The zoomed-out summary still defaults to period bands, but a Show figures control can explicitly reveal people and relationships at broad scales. Multiple reign intervals contribute to the row's total visibility range. Fixed playback modes use one historical year per tick at 1×–5× (base 520 ms). Adaptive mode chooses a stride from the current period's duration, caps each step at the next recorded event, period/reign boundary or dated map reference, and pauses longer on those milestones. Speed is persistent and changing it during playback reschedules the existing timer rather than creating duplicate timers. The ordinal representation excludes year zero.

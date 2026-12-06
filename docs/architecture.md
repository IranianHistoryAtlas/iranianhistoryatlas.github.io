# Architecture and roadmap

The app is a static document assembled from JavaScript, CSS, structured records and local map assets. Python’s standard library packages these into one HTML file, allowing the same build to run offline and under a GitHub Pages project subpath.

The selected year lives in src/core.js. A user gesture, year entry or record selection passes through navigate(). The map, context panel and timeline derive their output from the same state. Pan and zoom are presentation state. They cannot change historical dates independently. The timeline uses a shared linear year scale for bars, edges, ticks, events and the cursor. Overlapping records are assigned separate lanes. The map uses an equirectangular regional projection. Physical geography and modern borders are separate from political reconstructions.

Historical records belong in data. Vector and relief assets belong in geo. src/map and src/timeline contain the respective renderers, while src/app.js handles the surrounding bilingual interface and navigation. The builder embeds every input and performs no network access. The workflow runs offline-data checks and Chromium interaction tests before deployment.

The overview, period selector, chronology, gallery and search all use the shared historical state. Period selection preserves overlapping dynastic claims. The worldwide lifetime of an empire can exceed the interval of its activity on the plateau. Negative/positive historical years convert to contiguous ordinals for year stepping, playback, drag and chart layout. Whole-timeline zoom summarizes periods, while closer scales reveal biographies and relationships. Coverage of places, dated political geometries and cultural figures varies by period.

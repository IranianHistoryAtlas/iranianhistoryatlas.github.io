# Iranian History Atlas · اطلس تاریخ ایران

Explore Achaemenid Iran from 550 to 330 BCE in English or Persian. Drag the chronological network to move through time. Its vertical cursor controls the map, city affiliations, rulers and event context. Switch between family ties and political succession to read the same dates through different relationships.

## Run locally

Requires Python 3.9+ to build. The delivered HTML can be opened directly and works offline.

```sh
python scripts/build.py
python -m http.server 8000 --directory dist
```

Open http://localhost:8000. No application server, map tokens, network fonts, runtime packages or external tile requests are required.

## Explore

- Open **Sources & notes** to jump to the territorial maps at 500 and 400 BCE. Between and beyond these dates, the map keeps the nearest reconstruction visible and labels its date. Settlement markers and political affiliations follow the timeline year.
- Click a marker, name, bar or family link to inspect its evidence. Use the profiles to move between relatives, successors, events and places.
- Drag the timeline, play successive years, use the pencil to enter a year, or focus the timeline and press the arrow keys. Shift advances by a decade. Zoom buttons change the scale.
- Search English or Persian names and events with the search button or slash key. Persian and Arabic letter variants and Persian digits are normalized. The chronological axis retains the same direction in Persian.
- Pan or pinch the map. **Layers** controls relief, modern borders, settlements, lifespans, events and map height. Appearance, language, layers and height are saved on this browser.

## Validate and deploy

```sh
python -m unittest discover -s tests
python scripts/build.py
python -m pip install playwright==1.56.0
python -m playwright install chromium
python tests/browser.py
```

A system Chromium binary may be supplied through the CHROMIUM environment variable. The browser test exercises the actual portable build at desktop and phone widths.

For GitHub Pages, use a public repository named **iranian-history-atlas**, with the source files at its root and **Settings → Pages → Source → GitHub Actions**. The workflow validates every main-branch push and pull request. Successful main builds publish the dist directory. A manual workflow dispatch is also available.

## Documentation

- [Data and historical editorial policy](docs/data.md)
- [Architecture and development roadmap](docs/architecture.md)
- [Sources and asset licensing](docs/credits.md)

The prototype has 14 historical profiles, 5 city records, 7 events and 2 territorial reconstructions. Coverage is selective. Early Persian history, uncertain successions and local control require careful interpretation. Read the notes attached to the records.

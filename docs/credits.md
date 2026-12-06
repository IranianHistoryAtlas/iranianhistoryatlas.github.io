# Sources and reuse

Original application code is distributed under GPL-3.0. See LICENSE. Original bilingual editorial prose is available under CC BY 4.0, attributed to Iranian History Atlas contributors. Historical facts and references are distinct from source authors’ copyrighted expression. External reference articles are linked; their copyrights remain with their authors and publishers.

Physical land, lakes, rivers, modern outlines and shaded relief are public-domain Natural Earth data from naturalearthdata.com. The region was cropped to 13–86° E and 12–55° N. The vector source layers are ne_110m_land, ne_110m_lakes, ne_110m_rivers_lake_centerlines and ne_110m_admin_0_countries in the natural-earth-vector repository. Vectors are simplified and rounded for display. GRAY_50M_SR_W was cropped, resampled and encoded as JPEG. These layers show modern physical geography; ancient shorelines and river courses could differ.

The political geometries are modified extracts from André Ourednik and contributors, Historical Basemaps, world_bc500.geojson and world_bc400.geojson (upstream GPL-3.0). Changes comprise clipping, selecting polities, simplifying and rounding coordinates. Upstream describes this collection as a work in progress. Consult the supplied Met and Iranica historical references when interpreting the broad reach of the empire. The atlas makes no claim to surveyed frontier precision.

- https://github.com/aourednik/historical-basemaps
- https://github.com/nvkelso/natural-earth-vector
- https://www.naturalearthdata.com/about/terms-of-use/
- https://creativecommons.org/licenses/by/4.0/

City marker coordinates are rounded reference points. Sources in the place profiles include UNESCO, Pleiades contributors, ORACC and Iranohellenica. Pleiades content is credited to its contributors under CC BY 3.0 US. Collection objects appear with museum attribution and object dates.

The full chronology edition includes regional extracts of Historical Basemaps at 33 dates. For each file in geo/realm-*, the suffix gives the source world_* GeoJSON year. Features were clipped and simplified. Only named, relevant polities were retained. Period windows constrain which dated references can appear. A reference year remains visible on the map. Absence of a polygon is a coverage gap, and archaeological sites are shown separately.

Images are derivatives of Cleveland Museum of Art CC0 collection photography. The four images are resized for the offline build. data/artifacts.json identifies the collection record, object title, date, linked atlas records, license and credit. The guardsman relief represents a court participant, and the Safavid manuscript illustrates a literary work composed centuries earlier. Object captions distinguish the date and subject.

Additional map-first edition extracts at 1500 BCE and 400, 1492, 1650, 1715 and 1815 CE use the upstream Historical Basemaps GPL-3.0 GeoJSON. Their exact upstream file names and blob SHAs are recorded in snapshots.json. Processing selects named regional features, clips rings to the existing regional frame (13–86° E, 12–55° N), and rounds to four decimal places. The upstream files remain works in progress, and their representation and terminology are not independently surveyed historical boundaries. Contextual history sources are linked in each snapshot. Compare the reconstruction dates rather than inferring a precise annual border.

## Adaptive map edition

The physical vector layers land, lakes, rivers and modern boundaries now use rounded global Natural Earth 1:110m data rather than the older cropped regional vectors. The shaded relief raster is still the earlier 13–86° E, 12–55° N image; a feathered mask blends it into the wider flat land outside that frame. The modern vector reference is not a reconstruction of past shorelines or international boundaries. The approved map-and-timeline identity is a vector trace of the project owner's selected artwork. Its stylized Iran outline, abstract colored strata and milestone marks represent historical continuity, not specific dynasties, historical borders or surveyed geographic boundaries. The application map data and its Natural Earth attribution are unchanged.

All 39 political reconstructions are re-extracted from their original Historical Basemaps GeoJSON source into three data/widegeo_*.json groups. Each entry records the original file, blob SHA and common clipping frame of 25° W–115° E and 5° S–75° N. The build supersedes the older regional extracts without deleting them. Rounded coordinate precision is 0.001°. Existing time-window editorial rules remain unchanged. The auto camera does not try to include the full extent of unrelated peripheral empires; it fits the primary polity, regional political features and a requested comparison.

## Project identity

Independent project by [Pouya Hosseini](https://drpouyahosseini.github.io/projects.html). See [NOTICE.txt](../NOTICE.txt) for attribution and rights boundaries. Existing GPL-3.0, CC BY 4.0 and third-party license grants are not narrowed by the project notice. No claim is made to exclusive ownership of historical facts or public-domain data.

# Contributing historical evidence

Use a permanent ASCII identifier for each record. Never change an ID when correcting a name. Submit the source URL and article or chapter, cite a page or inscription section when available, and state which fields it supports. Add both language versions and identify uncertainty in both. Do not copy published prose.

## Data dictionary

- **people.json** includes bilingual names, aliases, a biography pair, source keys, an optional lifespan and an array of reigns. Unknown lifespan endpoints are omitted as a pair. With no lifespan, only attested reigns are drawn. Atossa’s estimated life is dashed; its endpoints are approximate. Her profile links the family branches.
- **relationships.json** stores source and target IDs, kind and citations. Parent links are directional. Marriage links are symmetric. Succession edges describe a political sequence and have no biological implication. Branches may share a successor. Connector positions are visual anchors. They do not reconstruct wedding dates or imply that a child was born at accession.
- **events.json** uses signed historical years, a category, a nullable place ID, associated people and citations. Store events with uncertain locations without a map pin. Gaugamela illustrates this choice. Construction at Persepolis is an approximate date.
- **places.json** stores representative longitude and latitude, the first display year in this edition, a royal-center display threshold, bilingual prose, source keys and dated political affiliations. A start year at the edge of coverage is not a foundation date. Royal-center symbols identify historical court sites and do not imply royal presence that year. Control intervals omit several transitions and contested periods.
- **polities.json** provides bilingual political names, sources and stable marker colors. Political affiliation can be recorded at a point without making claims about its hinterland.
- **snapshots.json** binds a reconstruction year to its GeoJSON and evidence. The map displays the nearest dated reconstruction for reference and labels its source year. At an equal distance, the earlier reconstruction is used. The polygons are never interpolated. To extend, supply a licensed, appropriately dated reconstruction, compare the result with historical literature, update the place and event records as needed and run the validation suite.
- **sources.json** maps short identifiers to citation labels and public references.

Years are integers in conventional historical notation, with BCE negative and CE positive. The edition is wholly BCE. Intervals include both endpoint years and admit multiple occupants of the throne within one year. Approximate, disputed and unknown information is explained in the corresponding biographies. A future trans-era edition must introduce a continuous ordinal conversion before removing the BCE navigation bounds. For subannual accessions or disagreements between sources, preserve the original wording and date precision when extending the schema.

## Editorial decisions

Cyrus’s reign starts before the 550 BCE scope of this atlas. During 522 BCE the identity of the ruler described by Darius as Gaumāta remains disputed. The timeline gives the claimant a reign record without asserting a biological identity. The short reigns around 424 BCE are displayed in a common annual bin following the Greek sequence. Babylonian evidence gives a different picture. The annual view cannot resolve their order within the year; political succession links communicate the selected account. The atlas ends in the year of Darius III’s death. It does not imply uninterrupted Achaemenid control of all mapped cities until that date.

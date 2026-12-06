# Historical synchronization audit — stage 1 (draft)
Baseline commit: 592edf9ac7ac9f551c65ee766b716c382fd62933. Scope: computational inventory of 37 period records, 88 people records, 39 wide map snapshots, 63,026 nonzero historical years. The 88 people include non-rulers. Not an independent historical review of every person or polygon.
 
## Confirmed findings
- Critical: four candidate validity ranges crossed their primary record: Umayyad 700 (651–750, now 661–750); Samanid 900 (821–1003, now 821–999); Timurid 1400 (1336–1507, now 1370–1507); Zand 1783 (1737–1794, now 1751–1794). These align to existing editorial period bounds; they are not new independent historical date determinations.
- Critical: secondary mapped Iranian period records could outlive their catalogued existence. The selector now rejects whole incompatible reconstructions rather than removing individual polygons.
- Critical: Kandahar was lost to the Mughals in 1638 and recovered in 1649. The 1650 reconstruction must not be extrapolated to 1643. Neither the 1600 nor the 1650 reconstruction is accepted for the intervening interval; no replacement polygon is invented. Abbas II’s recorded reign is correct for 1643.
- Major: map dates are reference years, not the selected date. Bilingual reference-only caveat added for off-year maps. Existing comparison mode intentionally remains a separate dated outline.
- Major: neighboring entities lack independent existence and adjacency records. Existing snapshot names alone do not prove adjacency. The Ottoman and Mughal frontier and the Khanate of Bukhara are historically supported research targets, but no new neighboring geometries or full timeline coverage are claimed by this stage.
- Moderate: Cyrus, Alexander, Chinggis and Uzun Hasan have reigns outside their associated editorial period. Preserve rather than truncate global reigns: territorial activity and reign are distinct.
 
## Sources
- Encyclopaedia Iranica, [Shah Safi I](https://www.iranicaonline.org/articles/%E1%B9%A3afi-i-shah/): loss of Kandahar in 1638.
- Encyclopaedia Iranica, [Abbas II](https://www.iranicaonline.org/articles/abbas-ii/): reign 1642–1666, treaty of 1639, recovery of Kandahar in 1649.
- Encyclopaedia Iranica, [Khanate of Bukhara and Khorasan](https://www.iranicaonline.org/articles/bukhara-iv/): northeastern frontier context.
These sources support historical dates or relationships, not precise polygons. Existing geographic provenance retained.
 
## Validation and release limitations
Added an all-year browser audit of the actual resolver, a desktop/narrow Safavid regression, and metadata tests. CI results must be checked before approval; this report does not claim that they passed. Direct repository checkout was unavailable in the authoring runtime. No independent full-range historical review, full neighboring timeline, exhaustive source validation or new geometry was completed. Do not merge until browser checks pass and remaining gaps are accepted as scope limitations. Further stages: verify adjacency intervals and polity lifetimes; add optional contextual lanes and matching map interactions; independently review each snapshot and add only appropriately licensed reconstructions; extend regression coverage and document outstanding uncertainty.

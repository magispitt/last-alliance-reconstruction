# EVS v63a — restored v42 campaign geography (2026-12-15)

The owner identified a regression in v62b: the campaign engine was using the screen-derived candidate lattice, thin extension paths and temporary nearest-home ownership patches instead of their carefully revised political map. The earlier archived v42 geography was recovered intact. This checkpoint replaces the opening map, while preserving the newer physical roster, logistics opening, battle desk, diplomacy and management workflows.

## Source of truth

Recovery source: owner archive `EVS_full_campaign_v42.zip`, SHA-256 `b9cea0191c83242307b15fefe2c4afa4161ae405a784c1298ef794e42a2cecc4`. Run `python evs/scripts/import_v42_map.py <archive>` to regenerate the two structured reference inputs. No source map artwork distributed. Archived cell centres establish the consistent axial projection; the EXT ID row convention differs from original visible-row IDs on odd columns, so it must not be converted by the same formula. The extractor checks all 31,128 unique cells, the complete 92,571 geometric contacts and all 74,467 legal land edges; exactly 41 adjacent land edges are deliberately blocked.

| Recovered geography | Count |
|---|---:|
| Total cells | 31,128 |
| Passable archived land | 25,394 |
| Archived land with owner | 24,916 |
| Desert | 4,968 |
| Forest | 1,636 |
| Hills | 2,341 |
| Mountain | 1,866 |
| Wetland | 107 |
| Tundra | 2,513 |
| Desolation | 284 |
| Open | 11,679 |
| Disputed claims | 484 |
| River polylines (including two review lines) | 1,846 |
| Named/objective anchors | 218 |

Non-playable water, outside and unresolved cells remain distinguished. The political view gives the archived affiliation and dispute hatching at opening; actual control is separately available in the inspector and diplomatic layer, with changed control displayed after live orders. Earlier terrain-screen approximations are not used as the map source. River geometry is display-only; prior strategic movement rules remain in force, with a provisional desert cost of 4 MP and outside impassable. The geographic data is still a provisional reconstruction, not certified canon.

## Campaign reconciliation

All 72 settlement/muster sites, 31 opening armies and 185,475 ready personnel conserved; allocation, site economics and physical roster policies unchanged. Two Far Harad musters originally on the north side of the owner's approved R130 division have been relocated to nearest suitable Far Harad land. Conditional local staging sites are not new sovereign borders. The map retains broader legacy territorial actors when detailed modern political sub-boundaries were not adjudicated; the actor list expands from 59 to 67, without creating additional cohorts. Explicit reciprocal passage/supply rights between umbrella actors and constituent military factions, and relevant existing northern hostilities, permit strategic use of the restored regions. No new global alliance. Earlier saves retain the geography embedded in their journal; start a new campaign for this map. No unsafe save migration attempted.

## Executed verification

- Extractor validates exact archive SHA, coordinate and edge reconciliation.
- Native actual March opening: 31,128 cells, 72 sites, 31 groups, 67 factions, 135 opening events; 185,475 ready personnel and 26,830,644 initial food units. Opening took 51 seconds during concurrent tests in this environment; actual desktop performance not yet measured.
- `verify_v63a.cjs` focused source comparison, preserved force/site allocation, terrain/claim bijection, all-cell projection/hit tests, all six map fills, search, native month advancement and ledger validation passed using the native opening snapshot. The independent browser-style map model consumes the exact packaged JavaScript inputs.
- Battle desk and management browser-shaped regressions passed (31 and 42 assertions); generated bundle exact-source check passed. Diagnostic map images inspected at broad zoom (not actual browser screenshots).
- Independent native Node/browser-bundle opening and workspace parity passed, including month order, export/replay and rejection of invalid orders. The full real-map browser-shaped order harness was launched and remains outstanding. A focused Canvas mock rendered all six modes, 57 distinct labels, with 1,092 fills and 5,594 strokes; zoom and fit passed (not actual browser graphics). Actual Playwright smoke could not launch because the environment's Chromium executable is missing. Windows/browser rendering, real browser file persistence, performance and Defender malware classification are not certified.
- No CI or main-branch changes. No antivirus bypass instructions. Retain antivirus protection.

Use `evs/releases/EVS-v63a-offline.zip`, extract fully and open index.html. Start a new campaign; allow time for initialization. The ZIP manifest records exact source commit and resource CRCs.

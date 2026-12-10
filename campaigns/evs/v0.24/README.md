EVS v0.24 — southern faction consolidation and northern frontier audit
Fresh geography opening: 24 actors. See README_V24.md. Existing saves not migrated.

EVS v0.23 — playable faction consolidation
New geographical opening: 29 actors, preserved regional armies. Start fresh; old saves are not migrated. See README_V23.md.

# EVS v0.22 update

See README_V22.md for faction and geographical identity consolidation.

# EVS v0.21 update

See README_V21.md for the nine approved geographical refinements and validation.

# EVS v0.20 update

See README_V20.md for the cartographic audit, revised default opening, source hierarchy, verification and known limitations. Previous v0.19 documentation follows.

# EVS v0.19 update

See README_V19.md for the new default geography-based opening, scope, validation and known limitations. Older version documentation follows.

# EVS v0.18 — economic reconstruction review

This release adds read-only economy and terrain-review map modes and faction/hex economic diagnostics. The actual v0.17 campaign rules, opening scenarios, political geography, taxes, army inventories and stocks are unchanged. Choose Geography-based start to play as before. See economic_review/README.md and the accompanying CSVs for the full reconstruction, limitations and reproducibility. Normal play: double-click Start Campaign.bat (Python 3.10+).

# EVS v0.17 — Ash Mountains and northern frontier

Select **Geography-based start** for this optional opening. Earlier starts and existing saves are unchanged.

- Removes 426 northern Mordor claims outside the traced northern foot of the Ered Lithui (a stricter terrain-derived boundary than the earlier 259-cell estimate). 176 become Entwife local authority, six retain source population associations without a controller, and 244 remain population unknown. Dagorlad is outside Mordor. The northern foot is approximate; this is a political reconstruction, not a canonical survey.
- One old muster site on the northern gate apron falls outside the refined boundary. In this fresh opening only, move EVS-Mordor-02 and EVS-Mordor-06 and depot home-27 from I2026-C126-R073 to I2026-C126-R076, the registered southern Morannon approach, 3 hex spacings (36 nominal miles). No asset creation or loss, no new routes.
- Northern mountain Orcs expand from 31 to 124 claim hexes, including 80 additional tundra, seven mountain, three hills and three forest hexes. Connected terrain-weighted expansion within approximately 45 display pixels north of the Grey Mountains ridge and finite reach of 32 weighted cost units. Retain shared Dwarf/Orc population association where present; do not displace Longbeards, Forodwaith or other established/disputed claims. Dragons remain in the existing Northern mountain Orcs roster, not a separate diplomatic actor. The lore supports northern Orcs and their attack on Gundabad, not exact claim extent. See Tolkien, The Peoples of Middle-earth, X, Of Dwarves and Men.
- Fill seven fully enclosed small unassigned land pockets (30 hexes: Eriador 17, Druedain 5, Greenwood 4, Umbar 2, Northmen 1, Forodwaith 1). Use full geometric contacts; retain water, distinct population associations, and disputed land. This is a jurisdiction assumption, not proof of permanent habitation.
- All fiscal records, army compositions, faction roster, market ceilings, depot stocks, terrain and movement edges are conserved. 550 unique cells updated (including the relocation anchor). No CI or repository changes.

Reproduce with `python refine_northern_frontiers.py`; validate with `python northern_frontier_test.py`. Earlier population/territory snapshot tests are historical and compare against earlier data, not this release. The v0.17 test checks deterministic reproduction, protection of disputed land and Longbeards, the exact asset relocation and 80-column full mobilisation at 100% provisions. `python render_territories.py` and `python render_territories.py --population` generate preview maps (optional Pillow). Browser and Windows launcher not independently tested. `territory_changes_v17.csv` gives every change; `territory_changes.csv` and `TERRITORY_RATIONALE.md` document v0.16, not the latest overlay.

# EVS v0.16 — expanded political and population geography

Use Geography-based start for the optional revised opening. See TERRITORY_RATIONALE.md and territory_changes.csv for all 7,064 formerly unclaimed cells. 977 connected existing-faction claim additions; 1,300 local authority cells; 2,201 source-associated cells without exclusive authority; 2,586 population unknown. Four zero-resource neutral authorities (33 actors total), no new armies or stocks. Existing saves and other starts unchanged. Population associations and Geographical claims are separate reference modes; Current military control shows active scenario. All 80 ordinary columns mobilised with full provisions in the local test. See test_result.txt. Windows and graphical browser interaction unverified.

# EVS v0.15 — southern frontiers and detached regions

Use Geography-based start for the updated opening. The original full and strict starts remain unchanged, and existing live saves are not migrated.

- Extends Umbar peoples' coastal claim to the southwestern map edge (74 additional claimed cells).
- Corrects the western foot and southern rim of Mordor using existing mapped mountain terrain. Ithilien/Anórien regains the western forest/foothills; Lower Anduin extends to the mountain foot, and the Poros divides it from Harondor. These political divisions are provisional Second Age campaign assumptions, not exact canonical boundaries. The southern border of Ithilien within this faction model is a trial assignment, not a claim that later Gondorian Ithilien ended there.
- Closes 108 southern frontier gaps through terrain- and source-sector-weighted expansion from Mordor, Harad and Khand; does not open any mountain pass.
- Removes an isolated 18-cell Northern mountain Orcs claim generated around an unsuitable polar sector proxy; moves the four inactive columns and home-34 depot from I2026-C108-R004 to I2026-C124-R016 on the northern foothills of the Grey Mountains. No new settlement is asserted. The new site has existing registered land connections. The other small northeastern outlier belongs to Iron Hills Orcs and is retained pending review.
- Labels disconnected territory components of six or more cells and those with home/depot anchors, in addition to each faction's largest territory. Smaller fragments can be identified by selecting a hex. Repeated labels represent the same faction, not additional factions.
- No new terrain changes from v0.14, routes, economic reallocations, stock, treasury, roster or rules changes. Mountain claims outside the movement graph are still claims only.

Reproduce using `python refine_frontiers.py`; `python geography_test.py` passed deterministic reproduction, economic and army invariants, registered graph conservation and mobilisation of all 80 ordinary columns with full provisions. `python render_territories.py` regenerates preview (optional Pillow). JS syntax checked; rendered browser and Windows launcher unverified. No repository changes or CI.

# EVS v0.14 — geographical corrections

Read START HERE.txt. Extract to a new folder; keep existing saves backed up. Use **Geography-based start**, then **Current military control** for actual campaign control. The original full start and all old saves remain unchanged. Geographical claims shows the revised reference geography regardless of save. Current control and Terrain modes show the active scenario terrain.

## Changes
- Harad reaches the southern map edge; unclaimed eastern/southern land is expanded into through terrain-weighted growth of Harad, Khand and Rhûn. These broad claims are scenario choices, not proven historical administrative borders.
- Umbar's existing source point is retained south of the Harnen on Harad's western side; coastal hinterland extends northward. Approximate GIS registration is not a verified exact harbour coastline. The board ends only a short distance south of Umbar; no claim to represent the whole of Far Harad. Reference: https://tolkiengateway.net/wiki/Umbar and https://tolkiengateway.net/wiki/Harad.
- Harondor follows the Poros/Harnen interfluve, including approximate mouth continuations, and the western Mordor mountain rim. Lower Anduin claims follow the lower river and adjacent coastal hinterland. Names identify regions, not proof of later Gondorian rule in SA1693.
- Mordor claims an explicitly traced enclosing mountain rim and basin; Greenwood's mapped forest core and small enclosed gaps filled. Mountain claims do not add movement routes. No new settlements or roads.
- Northern cold frontier continued east using approximate climate boundary; 729 formerly provisional open/desert hexes corrected to tundra, including 13 original seam cells; mapped hills retained as hills. 2,361 incident trial edges have amended MP/winter factors, with no new links. Rhûn claims excluded from cold zone. Four Rhûn columns (34,152 roster models) and depot home-38 relocated together from EXT-Q+200-R+014 to EXT-Q+201-R+021 for new opening only; all stocks, army models, fiscal assignments and treasury conserved. This is a provisional staging choice, not a canonical migration.
- Overview realm labels no longer suppressed for small factions; collision avoidance and leader lines, with fallback if no space. All 29 represented in the review image. Umbar source point marked; named Poros and Harnen streams visible at overview zoom. Original source board and economic sectors unchanged.

## Validation and reproduction
Run `python refine_geography.py` to regenerate the revised claims and optional start; `python geography_test.py` checks deterministic results, opening invariants, and mobilisation of all 80 ordinary columns at full provisions. All passed. `python render_territories.py` generates the optional review image (Pillow required only for that script). Original v0.13 generator retained as reference; use refine_geography.py for this release. Browser JavaScript syntax and HTTP endpoint/scenario selection checked; graphical browser interaction and Windows launcher unverified. No GitHub changes or CI runs.

## Earlier documentation

# EVS v0.13 — geography-based territories

This update separates geographical claims, actual campaign control and economic source sectors. The default map view is Geographical claims. Click **Geography-based start** for an optional new full campaign that uses the new undisputed claims for initial control. Existing saves and the Original full start are unchanged. Click Current military control for the authoritative in-game controller. Unclaimed/disputed land is unassigned in the experimental opening and inherits the v0.11 trial rules for travel. No change to underlying edge graph, stocks, roster, taxes or combat mechanics.

Claims generated deterministically from 43 existing home/depot/fort sites and 40 curated source geographical anchors (83 in total), with terrain-weighted distances, finite reach, and river crossing penalties. The old sector area is a scale prior, not a clipping boundary. The relative reach parameters, anchor choices, and terrain affinities are provisional model choices, not canonical boundaries. The Mordor sector is a weak additional cost prior. 16,537 claim cells + 43 protected anchors + 769 disputed + 8,148 wilderness. Mountain claim cells can lie outside the movement graph; this does not authorize new routes or passes. 7,927 existing opening control assignments change; fiscal data unchanged. The 1,844 river line features are simplified and registered from the prior GIS source, not newly authenticated; later roads omitted. Excluded legend areas and white raster border artifacts are background-only. Original reference image retained as optional mode.

Run `python geography_test.py` to reproduce the full-opening regression. Run `python generate_claims.py` to regenerate claims and the experimental start from the original full opening. Both use standard library only. Browser JavaScript syntax and HTTP API scenario selection tested; rendered browser testing blocked by environment. Windows launcher unchanged and not independently tested here. No GitHub commit in this release.

## Previous documentation

# Full War of the Elves and Sauron — v0.11

Read **START HERE.txt**. Extract the complete ZIP and double-click Start Campaign.bat (Python 3.10+). Full EVS opens by default; no existing save is modified automatically.

## Owner-approved upkeep (2026-12-08)
Spider brood 4 SP/model/day; bat swarm 1; Sauron and Balrogs 0. All siege engines require three crew rations (3 SP/engine/day). Ordinary model counts are frozen; omitted engine crews are represented by additional provision demand, not newly created combat models. Crew casualties are not independently tracked. These are approved campaign assumptions, not a fresh verification of WotR printed crew sizes. Ent/Entwife local subsistence confirmation remains required for conditional arrivals.

All 80 ordinary columns now have resolved upkeep in the full, strict, connected and practice starts. Ordinary engine crews: 2,385 ration equivalents (795 engines); delayed relief: 1,188 (396 engines). Additional full ordinary monthly demand: 112,770 SP (new total 26,237,580 SP). The opening stocks are unchanged. Nine provisional home markets have their ceilings increased by the corresponding demand increments; Mordor home-28 has one additional opening depot module, paid with 15,000 SP from its treasury, to cover 801,210 SP/month. These are scenario-balancing initial infrastructure/market adjustments, not validated physical food production. No free food or new treasury. The earlier reports and source catalogue retain their original baseline and are not current upkeep figures. `approved_upkeep.py` applies the overlay to bundled fresh starts idempotently; do not use it on played saves.

## Validation
Core, tools, scenario loader, session, v0.7 integration and full campaign regression passed. All 80 ordinary columns (493,559 roster model slots, 795 engines) mobilised with 100% food coverage in one monthly opening turn; conservation passed. Delayed relief automatically requires 1,188 extra crew rations/day and preserves reserve model conservation. All seven conditional/delayed rosters remain separate. Practice start passes conservation with no ordinary upkeep blockers. JavaScript syntax checked; rendered browser interaction and Windows launcher remain unverified. Existing v0.10 map/market assumptions, diplomacy, external battles, and unfinished fog-of-war/AI/victory/logistics optimisation are unchanged. Last Alliance is not a playable scenario in this package. See README_V10.md for full previous feature documentation (its upkeep caveats and numbers predate this overlay).

# P02C — domestic map, POI and supply-network candidate placement

**Complete (geographic component only), 2026-12-18.** P02A economic and P02B formation inputs are read and pinned by hash. No browser, default opening, save schema, borders, roads, blocked edges, rights, manpower, stock, production, capacity or construction events were changed. P02D must perform the sizing and resource/throughput feasibility work; P04–P08 must prove actual marching execution. These candidate depots are opening scenario assumptions, not new historical discoveries or a guarantee of free ongoing supply.

## Results

- 31,128 mapped hexes; 17,747 passable, uncontested, owned hexes of the 30 ordinary home factions. All 42 existing home sites are on lawful domestic hexes, retained at their exact opening coordinates. They anchor 139 proposed formations and 1,039,604 mobile personnel; home service remains separately attached in P02B.
- 35 domestic connected components; 32 contain one or more existing home sites, three do not. There are no new borders or permissions.
- All 218 live map markers and all 215 original dated-register records audited, yielding 222 records (including four archive-only locations and separate current map variants). 22 impassable/unmapped markers and 66 passable markers outside the ordinary 30-faction scope are recorded rather than assigned a military depot. 134 controlled passable markers represent 120 distinct hexes. Every existing home is also a domestic endpoint, even where no named geographic marker exists.
- 99 supply nodes: 42 retained existing home sites + **57 candidate new relays**. 67 links verified against the current engine's actual edge/passability costs; 119 distinct controlled POI hexes have a candidate onward-and-return path to at least one home. 105 have this topology from **every** home of their faction. 14 hexes can only be linked to their own component and one is disconnected from every home.
- 5 dated locations attested by opening: Lond Daer, Ost-in-Edhil, Barad-dûr, Mithlond, Khazad-dûm (the 6 audit markers at registered loci include two Ost-in-Edhil records). Only home-06 shares an attested locus (Ost-in-Edhil); even there, the depot and fort values are scenario proxies. The other 41 homes are scenario muster proxies and are not attested settlements simply because a name or fort value exists.
- The archive classifies 200/215 as unreviewed geographical references. Remaining entries: 5 attested, 2 historical anchors of uncertain date, 2 later foundations, 2 later realm sites, 1 ancient site with uncertain occupation, 1 coastal site with later fortress, 1 geographical reference with uncertain foundation, 1 region not dated settlement. Movement to a geographical target does not assert a settlement, population, fortification or supply source existed there.
- Near Harad and Far Harad retain their separate ownership and networks; Umbar is a third faction. No Harad-to-Umbar connection was treated as domestic or granted by this audit.

## Method and source lineage

Pinned browser baseline: v81a, exact P02B 13-file blob map; P02B commit 80a12841db58f89fddfb19d70a08ce2b2ee8cea8; P02A input SHA and P02B gzip SHA are in the machine-readable register. Recreate S.A.1693 state with the existing runtime, read actual hex owner, terrain, blocked edges, roads, group/site occupancy, sieges, permissions and relations. No active opening contact/siege; the graph excludes hostile present groups, defended hostile sites and besieged hexes under current freight routing. Construct bidirectional axial adjacency only where both endpoints are passable and the actual edge is open. Retain road/terrain directional costs. For primary topology, **owner equals actor**; neither unowned nor foreign territory counts as domestic. Diagnostic lawful component allows existing allied access or explicit transit **and** supply permission, excludes hostile owners and blocked/contested hexes; it is not permission to construct abroad, appropriate a foreign stock or transfer production. Owner is the **engine's** current controller, not the archival political label.

Source: repository archive EVS_full_campaign_v42.zip SHA256 b9cea0191c83242307b15fefe2c4afa4161ae405a784c1298ef794e42a2cecc4, economic_review/v29/dated_site_register.csv SHA256 8c119b56128375b44da99e6631a3a01cb060ea8259412850401865ea5737edf8. Exact extracted CSV archived as [p02c_dated_site_register.csv](../../reference/p02c_dated_site_register.csv). Link actual live v63a hydro point index and source hex to dated-register row, retain corrected registered coordinate, source coordinate, archive claim/controller, playable flag, notes and source URL. Names whose accents were lost use existing display repair, not new research. Geographic and campaign-objective variants remain distinct in the audit but co-located hexes are covered only once. Four archived-only marks (Belegaer, Ekkaia, Morwen, Eithel Morgoth) are impassable/unassigned. Two corrected coastal variants are intentionally distinguished from their water labels (Mithlond and Lond Daer). Barad-dûr has both a dated registered mountain locus and a separate live campaign objective; both are geographically audited, neither is silently moved. Khazad-dûm's dated location 88,10 is held by Longbeard Dwarves in the actual map, not the playable Khazad-dûm faction; the latter's home-18 at 92,10 is retained as proxy. Do not silently amend ownership. Rivendell is a later establishment; the place is a Native Eriador Men geographical objective at opening. Umbar is a coastal site with a later fortress.

### Candidate relay policy

Start from each component's stable first home, connect all remaining homes, then service distinct controlled geographic POI hexes in stable lexical order. Route from nearest connected node by minimum total round-trip movement points, then fewer edges, stable lexical tie resolution. For a new relay, advance as far as the existing constraints permit: **at most 12 freight edges and at most 30 movement points each direction** (existing v81a nominal monthly movement budget); reuse an existing/opening home when possible, do not place a new depot on another pre-existing site/conditional anchor. For a target already within a single 30-MP round trip and <=12 edges of the retained network along the selected route, retain a visit-and-return spur rather than automatically adding an endpoint depot. This is a conservative geometric placement choice, not a new 30-day stock rule or a statement that an army has those rations. It is deterministic, greedy, not a proof of global minimum depot count. P02D may refine the network for sustained concentration, actual carrying, freight throughput, local military credits and shared corridors. No supply credit or stocks have been allocated to these candidates, and a path alone cannot guarantee sufficient supply.

Components without existing home roots are not given artificial supply sources or formations. Existing permissions are tested separately for a possible already-lawful connection; none fixes the three disconnected exceptions below. No foreign construction. Connecting all 42 homes within their own component does not mean that all 42 are one network.

## Disconnected regions and physical exceptions

| Faction | Component and implication |
|---|---|
| Hostile Mountain Men | Home-40 (9,168 mobile personnel; 33 cells) and home-41 (8,808; 170 cells) remain separate; both have local network coverage, but no entire-faction concentration at any of their eight named POI hexes via domestic or existing lawful supply/transit paths. |
| Northmen | Home-35 (8,696 mobile, 315 cells) and home-36 (802 mobile, 1,110 cells) separate; six POI hexes reachable locally, not by whole faction. |
| Lórinand | Both home sites in 38-cell component, 4,378 mobile personnel. Isolated 52-cell Dol Guldur component (115,-4) has no domestic source anchor and no currently lawful link to the home component. The two other named POI hexes have geometric access. Lórinand's P02B ration-only margin was just 17 SP/month; no affordability claim. |
| Native peoples of future Umbar | Main 313-cell home-32 component contains Umbar; separate 138-cell controlled component has no home or named POI. |
| Rhûn | Home-37 and home-38 in 3,106-cell component; a separate six-cell component has neither home nor named POI. |

These are topology/ownership constraints, not insufficient food. P02D must report disconnected components and not merge them by invented roads/borders/rights. Factions with no mapped geographic POI within their own territory still retain their opening home anchor; the audit does not imply there are no historical settlements or restrict the player to named hexes.

### Faction-by-faction coverage

Home = existing home sites; components = domestic ownership/passability components; POIs = distinct controlled/passable geographic hexes excluding the separate home-site inventory; local = covered from at least one home via a candidate path; all = linked to every home of the faction; relays = new candidate scenario nodes. Zero POIs means no registered live/archive geographic hex satisfies the criteria, not that the faction has no legal movement objectives. 

| Faction | Homes | Components | POIs | Local | All | Relays |
|---|---:|---:|---:|---:|---:|---:|
| Blue Mountains Dwarves | 1 | 1 | 1 | 1 | 1 | 1 |
| Bruinen valley local inhabitants | 1 | 1 | 0 | 0 | 0 | 0 |
| Calenardhon allies | 1 | 1 | 0 | 0 | 0 | 0 |
| Central Anduin frontier Men | 1 | 1 | 0 | 0 | 0 | 0 |
| Dorwinion | 1 | 1 | 1 | 1 | 1 | 0 |
| Dunlending ancestors | 1 | 1 | 0 | 0 | 0 | 0 |
| Eregion | 2 | 1 | 4 | 4 | 4 | 0 |
| Far Harad | 2 | 1 | 1 | 1 | 1 | 6 |
| Greenwood | 3 | 1 | 5 | 5 | 5 | 4 |
| Harondor Men | 1 | 1 | 0 | 0 | 0 | 0 |
| Hostile Mountain Men | 2 | 2 | 8 | 8 | 0 | 5 |
| Iron Hills | 1 | 1 | 0 | 0 | 0 | 0 |
| Iron Hills Orcs | 1 | 1 | 1 | 1 | 1 | 0 |
| Khand | 1 | 1 | 1 | 1 | 1 | 2 |
| Khazad-dûm | 1 | 1 | 0 | 0 | 0 | 0 |
| Lindon | 2 | 1 | 8 | 8 | 8 | 3 |
| Lower Anduin Men | 1 | 1 | 0 | 0 | 0 | 0 |
| Lórinand | 2 | 2 | 3 | 2 | 2 | 0 |
| Mainland Númenóreans | 1 | 1 | 1 | 1 | 1 | 0 |
| Men of Anórien and Ithilien | 1 | 1 | 0 | 0 | 0 | 0 |
| Men of Eryn Vorn | 1 | 1 | 0 | 0 | 0 | 0 |
| Mordor | 2 | 1 | 13 | 13 | 13 | 10 |
| Native Eriador Men | 3 | 1 | 62 | 62 | 62 | 15 |
| Native peoples of future Umbar | 1 | 2 | 1 | 1 | 1 | 0 |
| Near Harad | 1 | 1 | 2 | 2 | 2 | 2 |
| Northern Longbeards | 1 | 1 | 1 | 1 | 1 | 0 |
| Northern mountain Orcs | 1 | 1 | 0 | 0 | 0 | 0 |
| Northmen | 2 | 2 | 6 | 6 | 0 | 7 |
| Rhûn | 2 | 2 | 1 | 1 | 1 | 2 |
| Western coastal Men | 1 | 1 | 0 | 0 | 0 | 0 |
| Total | 42 | 35 | 120 | 119 | 105 | 57 |

## Useful gameplay checks

- Mordor: both musters link to all 13 distinct named domestic POI hexes with ten candidate relays. Mt Doom (133,14) has a visit spur from candidate depot 133,13; this is the exact hex the user previously tried to target. Not yet a playable revised opening.
- Near Harad: one home, two named POI hexes, two candidate relays. Far Harad: two homes, one named POI hex, six candidate relays connecting the musters and geographic target. Umbar (104,85) has a visit spur to its own home-32 (104,86); no free supply or entry rights for Harad.
- Dwarf-labelled home factions: Blue Mountains Dwarves one relay for one POI; Northern Longbeards' single POI already within its home coverage; Iron Hills and Khazad-dûm have no exact controlled named POI hex other than their separate home endpoints in this inherited map. Do not reclassify the Longbeard-controlled attested Khazad-dûm marker or Iron Hills region as the similarly named playable faction without owner review.

## Files and verification

- Authoritative machine-readable placement register: [p02c_domestic_placement.json.gz](../../reference/p02c_domestic_placement.json.gz), including full cell membership for domestic components, links with exact ordered hex paths and directional costs, candidate source hexes, POI visits, home-site audit with formations/home service, rights snapshot and source hashes.
- Human-readable [faction coverage](faction-coverage.csv), [home audit](home-site-audit.csv), [POI audit](poi-audit.csv), [component register](components.csv), [node register](supply-nodes.csv), [link register](links.csv), [POI access routes](poi-access.csv), [summary](summary.json), [verification](verification.json).
- Builder: node evs/scripts/build_p02c_network.cjs (from repository root; alternative browser directory as first argument). Uses byte-pinned P02A/P02B, archive input and browser files; outputs deterministically.
- Verification: node evs/benchmarks/verify_p02c_network.cjs. Independently regenerates exact register; verifies source/home/formation coverage and conserved allocations, 35 components, 67 links and 119 POI coverage paths, 1,720 directed edge-cost/passability checks against S.edge, 12 engine freight/march route checks, all node owners and construction eligibility, and an isolated synthetic range/blocked-edge/transit-only/return-spur fixture. PASS. No change to browser state or opening.
- The register is a geographic placement candidate only: **P02D next** must calculate daily/monthly demand, protected stock, storage, economic source reallocation, route lead time, shared freight capacity and concurrent roster concentration/split deployment. It must distinguish no named POI from failed coverage; avoid treating the 57 candidate relays as mandatory if later sizing justifies refinement; and report genuine infeasibility. No intermediate playable release, P02E, P02F or P03 work.


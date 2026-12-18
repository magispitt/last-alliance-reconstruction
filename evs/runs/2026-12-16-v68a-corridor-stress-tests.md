# EVS v68a — full-coalition corridor validation (2026-12-16)

**Outcome: test campaign completed through its first failed acceptance gate. Full standing-coalition sustained concentration is NOT passed.** No release, historical model, game rules, diplomacy defaults, terrain or real player save changed. Tested the exact EVS-v68a-offline.zip (branch release d5a27218c1d3b959e84e203e5f515238a093b513; ZIP GitHub blob 5bc444c23b79c7dcfcddcd7e86110eccc3f26997; archive CRC verified) in Node 24.24.0. Native desktop UI/Defender/CI not tested. Formal M0–M6 unchanged.

## Test scope and fixtures

Real canonical opening: 31 field groups, 185,475 ration-consuming personnel, 72 existing sites, 31,128 hexes. Suggested Good 14 groups/62,664 personnel (1,879,920 food/month; 3,948,657 production); Evil 9 groups/87,759 (2,632,770 food/month; 7,363,545 production). Eight noncoalition groups remain in place and eat too. We allocated standing armies to the nearer objective by axial distance, without mobilizing all inactive reserves: Good west 47,426, north 15,238; Evil west 48,321, north 39,438. Staging radii Good 2/2, Evil 8/5 hexes; staging is not hostile contact or tabletop battle. These are exploratory spatial parameters not canonical deployment rules.

Broad-access stress fixture adds 4,122 directional permissions to both matching test genesis and snapshot, only between non-hostile land owners and not directly between opposite suggested sides. It preserves relationships, troop lots, food, ownership, terrain, producer rates, physical transport rates, and all subsequent orders. These are intentionally optimistic assumptions, not actual negotiated agreements or a proposed new opening. The separate western test uses actual explicit reciprocal grants Native Eriador Men -> Lindon/Eregion (and opening grants). All marching, splitting, depot creation, freighting and advancing use E.order and ordinary canonical checks. The broad fixture's neutral transit owners can have access to both sides, so it is not a proof of a stricter exclusive supply corridor. All completed saves passed S.validate and conserved total food and ration demand.

## Actual four-operation stress trial

Max 1,000 logistics actions per preview rather than user interface default 120, to expose capability limits before spending months managing previews. All 23 opening coalition groups selected simultaneously; two ordinary groups became four conserved detachments (25 operating groups). Under optimistic rights, three previews executed 423 strategic orders (163/123/137), opening 28 real storage relays. Two normal month ends passed without deficit, then the third month was correctly held at turn 2. No hostile contact. Native Node preview elapsed 92.3/70.5/77.4 seconds (~four minutes total), not a desktop-browser timing benchmark.

| Operation / objective | Target personnel | Staged turn 0 | Staged turn 1 | Staged turn 2 |
|---|---:|---:|---:|---:|
| Good / Ost-in-Edhil | 47,426 | 9,799 | 22,759 | 23,378 |
| Good / Gundabad | 15,238 | 720 | 5,388 | 14,734 |
| Evil / Ost-in-Edhil | 48,321 | 10,670 | 10,670 | 12,479 |
| Evil / Gundabad | 39,438 | 0 | 0 | 0 |
| Total | 150,423 | 21,189 | 38,817 | 50,591 |

Projected month-end shortfalls: army-home-08 Greenwood 28,008, army-home-35 Northmen 21,600, army-home-40 Hostile Mountain Men 7,978, army-home-38-supply-1 Rhûn 131,700; total 189,286. Discardable override copy (not committed into test workspace) executed actual end-month; every predicted deficit matched exactly. Original save stayed at turn 2 and no readiness losses were incurred in the held run. Total 185,475 ration demand remained conserved. Main finding is inadequate real legal relay and throughput networks, not insufficient nominal aggregate production.

## Independent actual-engine construction and freight tests

- Lindon -> Ost-in-Edhil: explicit 51-edge five-leg survey. Two genuine standing-army builders erected four planned relays in three turns, 10 consecutive normal shortage-free month advances; 127 logistics orders; seven recurring delivery passes totaled 520,660 (100,000 initial delivery and 70,110 on each subsequent turn with storage full). No fabricated food or relays. The site-filled warning is appropriate.
- Expanded western concentration: continue from turn 9 verified snapshot, construct six additional Eregion-owned terminal depots (plus one automatic march relay, eleven total). All 28,399 Lindon/Eregion personnel reached radius 2 as five groups by turn 15 and passed four successive month advances (turns 15->19). The next preview stopped at turn 19: 129,600 short for Native Eriador army-home-29 (maintaining its relay project) and 40,910 for Lindon army-home-20-supply-1, total 170,510. Both forecasts matched actual month-end in a disposable override copy. This is improved concentration, not proof of indefinite supply; building storage is not sufficient to create edge throughput. 357 actual orders across construction and concentration previews. An initial trial inadvertently paused the off-site Lindon builder while preparing the concentration and observed a 52,260 deficit; repeat maintained that operation until reassignment. This exposes a real user workflow risk: the automated ration hold covers active assigned auto-load groups, NOT every paused/unassigned army; do not leave remote paused groups unfed.
- Mordor -> western staging: broad rights; a conserved 100-person Mordor builder split and two existing Hostile Mountain Men armies supplied an alternate southern route via the Central Anduin. All five planned relays built by turn 3; seven physical relays including two opportunistic march stops. Six-leg actual chain from home-27 via home-25/home-03 and the new depots to 77,26 (56 edges; first preview residual 77,620), five actual recurring freight deliveries of 20,000 = 100,000 delivered, nine zero-deficit monthly advances including final separately verified month. The test supplies actual builders, not all 26,547 standing Mordor personnel.
- Greenwood -> Gundabad region: split real 100-person builder detachments (two Northmen, one Greenwood). Five physical depots over two turns. Two separate solutions, Greenwood home-08 -> 98,-27 (22 edges, two legs) and home-09 -> 100,-31 (33 edges, three legs). Actual recorded recurring freight paths shared zero edges in each of five monthly passes (3,000 per route per month, 30,000 total). Seven shortage-free normal month advances including final separately verified month. This verifies two independent lines but not supply of all 15,238 northern Good personnel.
- Rhûn: no current buildable complete corridor; see search below. Physical marching is held by supply at the full-trial gate, not further attempted by bypassing the hold.

## Independent builder-aware path audit

The existing UI's survey prefers shorter lines and may suggest hexes without an eligible builder. A separate bounded graph search (BFS over canonical passable controlled hexes, blocked edges, actual directional rights, actual current hostile occupiers, and at most 12 hexes per proposed freight leg) compares existing-depot-only, actual-owner-standing-builder-or-existing, and theoretical every-legal-hex-as-depot cases. All exclude opposite-suggested-side territory as relay/corridor land. In builder mode any eligible neutral owner with a standing army might be explicitly recruited to construction; rights are optimistic and not a throughput/allocation proof. It allows reaching any legal staging depot within each selected radius; not a guarantee every army can colocate there. Candidate paths are read-only. The naive source-to-target UI surveys placed multiple relay sites in owner territories with no armies, including Forodwaith, Northern Orcs and others.

| Source | Existing only | Existing + standing owners' relays | Ideal every eligible hex |
|---|---|---|---|
| Lindon home-20 -> west | No | 5 legs | 5 |
| Native Eriador home-31 -> west | Yes | 1 | 1 |
| Greenwood home-08 -> north | No | 2 | 2 |
| Greenwood home-09 -> north | No | 3 | 3 |
| Northmen home-36 -> north | No | 5 | 5 |
| Mordor home-27 -> west | No | 6 | 4 |
| Mordor home-28 -> west | No | 8 | 6 |
| Khand home-17 -> west | No | 11 | 9 |
| Rhûn home-37 -> north | No | **No: closest relay 47 hexes away** | 10 |
| Rhûn home-38 -> north | No | **No: closest relay 47 hexes away** | 9 |

The theoretical Rhûn lines depend on 5 or 9 proposed construction points whose owners have no standing builder; Forodwaith has no settlement, reserve lots or standing formation. This is a specific gap in opening infrastructure/authority, not proof that an alternative rules/model with authorized concessions cannot support Rhûn. On the Evil Gundabad radius-five staging region, no opening land is controlled by a suggested Evil faction: 51 Longbeard Dwarves cells (distinct regional owner), 15 Forodwaith, one Northwestern Forodwaith, 22 Northmen and one Northern Longbeard. Only one existing eligible neutral depot with no production, conditional-49. Actual neutral builders do not exist in that radius; hostile permissions cannot create them. Broader staging or explicit foreign depot construction authorization is necessary.

## Recommendations before EVS automation milestone 3

1. Support explicit, negotiated depot-building rights/concessions, retaining physical builder presence, ownership/supply permissions, storage limits and costs. Alternatively add owner-approved neutral construction process or explicitly declared campaign infrastructure. Do not fabricate historical manpower, food or production.
2. Adopt builder-aware alternate corridor search and throughput-aware allocation with independent routes and predicted saturation. Existing planning paths can be viable but not deliver enough; schedule each physical relay prerequisite before committing distant mobilization. Revisit single-hex throughput and actual available depots at staging selection.
3. Make the pre-month ration gate cover every exposed group, including paused/unassigned armies, as well as existing garrisons. Provide actionable suggested changes (alternate stage, new relay, rights, pause all advancement) rather than only generic shortage.
4. Optimize calculation/preview latency and repeat same four-operation test through concentration plus at least five consecutive fed month advances, then automate campaign progression. Do not mark full milestone-2 acceptance passed just because small corridor tests work.

Reproducible scripts and compact numerical outputs in companion directory; no player save or new game version committed. No game-source or historical-model edits; formal M0–M6 status retained.

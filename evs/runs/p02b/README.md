# P02B — Fully mobilised ordinary roster / formation manifest

**Status: COMPLETE (scoped formation plan with explicitly unavailable packages).** 2026-12-18. Previous checkpoint P02A commit a8965324bc784be5274c269f1763249a113e7a14. No change to playable v81a, roster source, save, opening map, economic inputs or released package. P02C not started.

## Deliverables

- [Versioned formation manifest](../../reference/p02b_formation_manifest.json.gz), schema EVS-opening-roster-p02b-v1; 767,346 bytes uncompressed, 51,798 gzip bytes. Uncompressed SHA-256 `557ef5933e7cbcb7c220ff125816392f9328052ec786020b385ad74d93a51ace`; gzip SHA-256 `e6367acb862dbaf48c3b8b9ec16a3d60b0902e43d522817867dae3e6321dc2bd`.
- [All 30 faction composition and upkeep totals](faction-rosters.csv), [139 formations, their provisional anchors and supply requirements](formations.csv), [13 package rounding anchor adjustments](package-anchor-adjustments.csv), [summary](summary.json).
- [Pure manifest planner and independent input/plan validator](../../lb/opening_roster_p02b.cjs), [pinned source loader and generator](../../scripts/build_p02b_roster.cjs), [verification](../../benchmarks/verify_p02b_roster.cjs).

Source is the exact existing v81a opening, with all 13 browser module Git blobs verified against baseline commit 0495c5ed22f6c4b87057a1bd86cafba8ed84440a; the P02A input SHA-256 is verified before use. Source snapshot including physical cohorts, lots, sites, rules, release table, audit and tactical package catalogue SHA-256 `ff3340ad8137ceb6766fe7736a3b8bdd5f6b33905fb7e69febd0108f0b55d33c`. Every source lot retains ID, cohort ID, original place/anchor/status, owner and quantity in the manifest source index. Package references are integers into that index; the original physical cohort metadata is recovered from the exact source rather than copied into parallel new roster stocks. All 1,865 lots and 1,211 cohorts reconcile exactly, including unactivated inventories.

## Opening roster

| Quantity | Count |
|---|---:|
| Ordinary home personnel (P01/P02A reference) | 1,042,000 |
| Active ordinary personnel in revised plan | 1,041,952 |
| Mobile personnel | 1,039,604 |
| Foot personnel excluding named heroes, mounted riders and crew | 914,966 |
| Mounted riders (one matching physical mount each) | 119,675 |
| Mobile named heroes/champions | 15 |
| Mobile crews (incl. Marauder riders) | 4,948 |
| Mobilised chariot crew at home | 2,348 |
| Nonfield administrative scribes retained as reserves | 48 |
| Active creatures incl. paired mounts | 120,329 |
| Active non-paired military creatures | 654 |
| Mobile creatures | 120,305 |
| Active home fortress beasts | 24 |
| Mobile siege engines and rams | 449 |
| Draught-dependent chariot vehicles held at home | 1,174 |
| Strategic formations | 139 |
| Existing home anchors with mobile formations | 42 |

The 45,265 embedded and 467 magic personnel are existing partitions **within** foot/mounted counts, not additional personnel; retained in their exact source role/quality cohorts. No claimed WotR/SBG company/rarity or LB counter legality; tabletop conversion remains P13–P14. The prior original-archive 10,000 slots/engines column threshold is used conservatively as a **planning** ceiling of 10,000 total physical personnel + creatures (including paired mounts) + hardware per formation. v81a itself does not enforce that ceiling in group validation. This produces 139 formations (74–10,000 physical slots); deterministic packing is not an optimal minimum-column calculation or a historical organisation claim. Every mobile formation has actual combat-capable stock, not solely unsupported crews/mounts.

### Packages

- All 119,675 single riders are paired one-for-one by original faction/profile, including embedded mounted roles; no cavalry is sacrificed or double counted. This is physical compatibility, not proof that every profile has an equivalent SBG option.
- 73 Mûmakil with 949 existing crew (13 per animal); 2 northern Marauder mounts with 6 existing Goblin riders.
- All 441 ordinary home artillery engines and 8 rams with source-specific crew ratios from v81a's existing tactical catalogue (10 per bolt/siege bow, 3 per catapult, stone engine and ram); all 60 catapults carry 60 of the existing ordinary Mordor Trolls as operators, never counted again as unattached creatures. No new crew or Trolls.
- 24 already-approved Werewolves marked nonconditional in the conserved source are active at their two inherited fortified home anchors, consistent with the fortress establishment scenario, rather than automatically assigned to a marching column.
- The independent conditional inventory (7,160 creatures, 5,962 nonfield reference quantities, which are not all persons) and the S.A.1700 relief (9,733 personnel, incl. 1 named hero; 36 engines) remain inactive and located. No new release, implied automatic allegiance or allocation of civilian pack/draft stock.

**Explicit exceptions, not deleted roster assets:**

1. Northern mountain Orcs' 40 and Iron Hills Orcs' 8 scribes are existing administrative personnel, classified as reserve-only by the tactical catalogue and blocked by the present engine's activation operation. They remain counted in the military inventory but inactive and incur no campaign field ration demand. Do not convert them into infantry.
2. Khand's 1,174 chariot vehicles (1,166 ordinary, 8 command) each have their two existing crew, but the preserved physical roster contains no Khand draught cohort. All 35,184 stored horses are already paired with mounted riders. The engine requires explicit two- or four-horse chariot teams; missing 2,348–4,696 separately confirmed animals for the existing chariot inventory. The vehicles remain held at home-17 with all 2,348 crews mobilised at the site and consuming upkeep. Do not automatically acquire additional horses or silently take existing cavalry mounts. If the owner approves a new separately supported draft stock or a redistribution that dismounts riders, revise the plan with explicit conservation and fiscal/logistics consequences. The present P02B plan is complete as an auditable accounting/formation component, **not** proof that every military asset can march.

## Domestic anchors and resource demand

This plan preserves each lot's existing own home anchor unless a required compatible companion is short because of v81a independent proportional integer allocation. Match locally first, then use only same-owner compatible existing stock. Thirteen cross-anchor lot pieces, 23 actual mounts/crew, are proposed **pre-campaign** placement corrections, not teleports during play: Eregion 1 mount; Harad 1 Mûmak crew + 2 mounts; Lórinand 1 mount; Mordor 6 crew + 8 mounts; Eriador 2 mounts; Northmen 1 mount; Rhûn 1 mount. Exact source lot IDs, prior and revised anchor, role, quantity and cohort ID in the adjustment register. No new sites, territory, rights or routes invented. P02C/D must assess or revise the anchors and placement if required by the domestic network design; P02E creates the actual new opening with the preserved cohort lineage.

| Resource | SP |
|---|---:|
| Daily active demand | 1,282,610 |
| Monthly active demand (30 days) | 38,478,300 |
| P02A monthly allocation (not pooled) | 168,719,984 |
| Arithmetic ration-only surplus across accounts (not pooled) | 130,241,684 |
| Mobile 60-day reference carry requirement | 76,812,840 |

Current rules unchanged: one SP per person/day, two per creature/day, zero per hardware/day. All 30 individually clear ration-only monthly affordability; Lórinand margin remains 17. The earlier P01 rough full-roster screen was 38,479,920/month; exact home nonconditional creature count excludes the 3 conditional Iron Hills Bat Swarms incorrectly included in that aggregate (-180 SP/month), and the 48 nonfield administrative scribes are inactive (-1,440). No change to the underlying manpower/economic dataset. Khand crews and active Mordor fortress beasts **are** included; no separate confirmed draft feed included because draft is unavailable. The 60-day carry figure reproduces the current v81a protective-carry convention for mobile formations only; it is a benchmark, not an approved new arbitrary storage or physical wagon coefficient. P02D determines actual initial depot/carried provisioning from internal routes, lead times and transport limits; P02B does not issue 76.8m SP or establish carry feasibility.

## Verification

From repo root, Node v24.24.0:

```sh
node evs/scripts/build_p02b_roster.cjs
node evs/benchmarks/verify_p02b_roster.cjs
```

Verified local source blobs, pinned P02A input, opening state, deterministic exact gzip and all three CSV/JSON reports regenerated byte-identical. Independently validated all source lots, compatible packages, per-group limits, all home faction personnel and source ledger gross counts, both readiness exceptions, delayed and conditional exclusions, per-faction upkeep and source lineage. Mutation tests reject overdraw, changed source IDs, mount/crew/operator mismatch, false group size, foreign site, draft requirement changes, early release and missing retained lots.

Five representative actual v81a engine disposable fixtures (Near Harad cavalry, Far Harad Mûmakil, Mordor catapult/Troll/crew, Khazad-dûm artillery, Northern Orc Marauders) passed setup deploy/recruit/form, strategic validation, exact carrying stock transfer and engine daily demand equality. Fixture 60-day stocks and secure owned sites are test endowments only; they do not certify the new domestic infrastructure or a real march. Baseline browser files remain unchanged; no campaign order, new opening, offline release or milestone test asserted.

Next: **P02C only**, use the actual formation/location/demand register and existing map evidence to audit domestic points of interest and lawful connected components and choose supply node candidates. P02D stock/capacity and P02E integration remain pending. Report chariot draught and other real limitations explicitly if assessing achievable full internal mobility.

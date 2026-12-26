# EVS v64a — owner-approved adjudication of unresolved land (2026-12-15)

The owner approved resolving all unresolved land hexes after v63b map inspection. This is a narrow opening-geography revision: no source archive edits, map geometry or claim changes, additional military lots, settlement relocation, cost changes, river crossing rules, or independent edge adjudication.

## Terrain and territorial control

The canonical recovered v42 map distinguishes visual terrain candidates from cells included in the archived playable-land state. After v63b corrected 49 offshore artifacts to water, all 659 remaining review cells have usable candidate terrain and an undisputed archived affiliation: 657 local-authority and two claim cells. All ordinary archived playable cells with either of those two claim statuses had matching archived controller and claim. Accordingly v64a promotes the existing candidate terrain, uses the existing affiliation for opening control and leaves archived owner/controller null so archival evidence remains truthful. New opening control does not alter any claim border; it prevents passage through a claimed area becoming automatically unrestricted merely because the land was formerly unavailable. All promotions carry an explicit provisional adjudication note in the inspector.

| Terrain | Promoted land cells | Movement points |
|---|---:|---:|
| Open | 24 | 2 |
| Forest | 20 | 3 |
| Hills | 6 | 3 |
| Mountain | 23 | 6 |
| Tundra | 552 | 3 |
| Desolation | 34 | 4 |
| Total | 659 | — |

All 552 tundra cells are in Forodwaith. Other promotions: Lindon 5, Native Eriador Men 29, Longbeard Dwarves 11, Hostile Mountain Men 5, Native Men of the Southern Westlands 16, Lórinand 5, Greenwood 14, Northmen 2, Entwives of the gardens and Dagorlad 1, Druedain 2, Mordor 17. Mountain grade is not newly asserted. Normal diplomatic, logistics, supply, movement-budget and hostile-contact restrictions remain.

## Exact differences and verification

- All 31,128 cell positions retained; passable land increases from 25,394 to 26,053. Review cells are now zero. Water (4,158), outside (917), and all previously playable cells unchanged, including contiguous Near and Far Harad.
- All 41 archived explicit blocked edges retained for a separate future audit. There are 74 connected components of promoted cells, each adjoining existing passable land; the largest has 552 cells. There are 2,406 newly legal geometric land edges, before diplomatic permission checks.
- Exact comparison of v63b and v64a opening options: only the 659 target hexes, geography revision and assumption text changed; allocation and all other options are equal.
- The statically linked browser engine was executed in an isolated V8 JavaScript environment using committed reference resources. Full opening validation passed (72 sites, 31 armies, 185,475 ready personnel); the restored map model indexed 31,128 cells with no opening control change artefacts. The terrain fill for each promoted hex matched its candidate. Every promoted hex had a direct passable same-owner neighbour with verified edge movement cost. Actual route preview from 22,36 to formerly blocked 21,36 cost 2 MP; a disposable one-month advance validated.
- Canonical source linker reproduced the unchanged tactical and diagnostics bundles byte for byte. The new developer test `node evs/browser/verify_v64a.cjs --opening` provides native/VM parity and regression checks; independent Node execution and actual browser/Windows/Defender acceptance were not performed here. Earlier saves retain their geography; start fresh rather than migrating journals.

No CI, main-branch, live campaign or prior release changes.

# Route-source discrimination: the S.A. 3434 Alliance approach (draft, 2026-11-23)

## Scope and inspection
Inspected the actual repository seed `deliverables/03_provinces_SOURCE_SEED.csv` and the online secondary reference accounts [War of the Last Alliance](https://tolkiengateway.net/wiki/War_of_the_Last_Alliance), [Battle of Dagorlad](https://tolkiengateway.net/wiki/Battle_of_Dagorlad), [Dagorlad](https://tolkiengateway.net/wiki/Dagorlad), and [High Pass](https://tolkiengateway.net/wiki/The_High_Pass). These secondary articles point to Tolkien's *The Silmarillion*, “Of the Rings of Power and the Third Age”; *The Lord of the Rings*, Appendix B, “The Second Age,” and its Gondor/Mordor map; and *Unfinished Tales*, “The History of Galadriel and Celeborn,” Appendix B. **The original printed Tolkien passages and map were not independently opened in this session.** All passage references are therefore verification targets, not claims of direct primary-text inspection.

## What the testimony licenses
The secondary accounts agree on an Imladris departure, crossing of the Misty Mountains by several passes, southward march along Anduin, participation by Greenwood and Lórien contingents and Durin's folk, battle on Dagorlad in S.A. 3434, passage into Mordor, and siege of Barad-dûr. This licenses a **regional campaign sequence**, not unique borders, paths, individual pass capacities, exact meeting locations, or travel durations. The High Pass article concerns a particular pass; “many passes” does not prove that the entire host took the High Pass.

## Machine-readable candidate ledger
`deliverables/03_routes_LAST_ALLIANCE_SOURCE_CANDIDATES.csv` records eight *undirected* candidate edges across nine archived sector IDs. Each candidate is **PROVISIONAL_GAMEPLAY**, even where an A-grade topographic relation exists. Grades are deliberately limited:
- A_TOPOGRAPHIC_RELATION: neighboring named geographic features (Dagorlad/Morannon); no unrestricted traversability.
- B_CORRIDOR_ONLY: source supports strategic movement through a broad corridor, not the exact two-sector edge.
- C_PARTICIPATION_ONLY: a contingent participated, but the precise route is unreported.

No candidate is an accepted historical 74-province adjacency. Do not merge automatically into `03_routes.csv`, do not use as a verified map edge, and do not derive distance from the length of this graph.

## Playable conditional use (GAMEPLAY_ASSUMPTION)
For an optional **3434 corridor exercise**, a GM may activate all eight candidate edges as a temporary movement graph, with one land/mountain/gateway edge traversed per strategic movement order; this one-edge rule is purely a game parameter, **not** an observed marching rate. Treat MO02↔NE13 as a fortified gateway requiring the existing battle/siege procedure rather than free entry. The scenario has nine nodes and eight edges, so the candidate graph is connected and acyclic (a tree); this does **not** imply real geography is a tree. An army entering Independent NE05/NE13 requires a treaty or neutral conflict resolution under the alpha neutral rules. This conditional exercise is a future scenario specification, not a claim that a nine-node replay was executed.

## Explicit alternative hypotheses
H1: a single simplified Anduin-to-Dagorlad campaign trunk, with Greenwood/Lórien/Durin feeder routes (the eight-edge candidate graph).
H2: multiple parallel pass crossings and approach branches; the historical wording favors plurality of passes, but their placement among 74 sectors is **UNKNOWN**.
H3: a maritime or southern Gondor connection to the Alliance; Anárion's participation does not alone license a specific GO01→NE13 direct border edge.

None is an adopted historical route map. In particular the earlier five-node GO02→GO01→GO03→NE13→MO02 tutorial is a *separate* provisional exercise and must not be conflated with the northern Alliance march.

## Executed validation and limits
The connector runtime fetched the real seed CSV and checked that both endpoints of each of the eight candidate edges occur in its sector IDs; all passed. It also checked that unordered endpoint pairs were unique: eight distinct edges, nine unique endpoints. The CSV was written to GitHub and the API returned a commit SHA. **Not executed:** exact committed CSV parser in a checkout, source-map collation, a nine-node alpha replay, a 74-node connectivity test, or a primary-text quotation audit.

## Next exit test
Open Tolkien's actual map and *Silmarillion* passage (or a legally available authoritative excerpt), identify precisely which claims are direct versus interpretive, then test candidate edges against a georeferenced 74-sector polygon layer. Only after boundary and traversability checks should an edge be promoted. In parallel, implement a conditional nine-node scenario without changing frozen Step3Q/Step4D.

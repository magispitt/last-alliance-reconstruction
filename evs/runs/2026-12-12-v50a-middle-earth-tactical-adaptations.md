# LB v0.50a — Middle-earth tactical adaptation alpha (2026-12-12)

## Scope and evidence
Owner requested completion of Step 3. This is a playable, provisional LB-scale adaptation policy for all categories in the existing v47a reconstruction, not an assertion that the individual fantasy mechanics or power ratios are historically or literarily calibrated. The existing v47a ledger, prior v47k–m analogue experiments, native troop-ratio reference and previously proposed general grades are the source basis; no new historical roster or mobilisation is established. WotR/SBG detailed fights and campaign settlement remain separate. The full SBG/WotR books were not independently re-audited for this implementation; effects are custom LB abstractions, not transcriptions of those rules.

## Source-linked manifest
693 catalog records: 680 source/category records and 13 derived crew companion pools. Includes 15 hero source rows / 16 people, all 50 independent rows, 119,675 ordinary mounted slots, 73 Mûmakil, 1,174 chariots, 485 engines, 949 Mûmak crew, 2,348 chariot personnel and 4,269 other engine personnel. Counts are classifications of existing inventories, not additive totals. Existing command, banner, musician, Dragon Knight, Hasharin, Taskmaster and similar substitutions remain within parent manpower, not extra FV. Spellcaster rows may provide explicit local support instead of being treated as a separate counter. Administrative scribes and nonfield stocks remain reserve-only.

Manifest creation requires explicit quantity, side, co-location statement and conditional mobilisation confirmation for each source; exact parts and companion packages are allocated once per battle. Audit retains assigned and unrepresented commitments. Native special counter placeholders are marked with separate membership; ordinary casualty conversion cannot accidentally treat them as humans. Source matching crew pools required for artillery, elephants and chariots; one existing Mordor Troll assigned per catapult, never an extra Troll. Chariot team size and availability require explicit confirmation (no draft horses invented); optional escorted Mûmak requires explicit deduction of ordinary escorts, not automatic assignment. Mounted rider slots are embedded, no independent mount combat FV. Source provenance and package quantities survive terminal outcome. Cross-battle availability and checking the underlying ordinary host/escort membership are Step 4/5 work; manifest validates declared local allocations, not a persistent campaign inventory.

## Playable policy
| Type | Tactical treatment |
|---|---|
| Mûmakil | Native IEL shock, vulnerability and morale; nominal 10M unescorted or 5M with 50 detached light infantry per animal; 13 existing crew per animal. |
| Khand chariots | Native ACH, explicit two/four-horse team and 2 existing personnel per vehicle; nominal 100M/50M. |
| Trolls, Ents, Entwives, Stone Giants | AHI independent nominal 50M creatures, or fractional local offensive support. |
| Riderless Wargs, ordinary spiders, werewolves | ALC independent nominal 250M creatures, or fractional offensive support. Mounted Wargs already counted as cavalry, never duplicated. |
| Great Eagles | Offensive support within one adjacent zone of a friendly host. |
| Bat swarms | Defensive disruption of attacks in host zone. |
| Great dragons | Offensive support within one adjacent zone, one charge per ordinary dragon; accepted magic-upgrade dragons two charges shared across offense/defense. |
| Lesser drakes, spider queens | Local offensive elite-beast support; smaller encounters permitted. |
| Balrogs, Treebeard, Shelob | Exceptional local offensive intervention or encounter; one charge per asset. No extra general or independent FV invented. |
| Named heroes | Prior candidate native general grades (Sauron BC or IC sensitivity) or one local heroic/magical support charge; general-linked power requires active general in host zone. King's Champions can support or use an encounter. Heroic power is not a literal spell. |
| Fell Beasts | Conditional rider-bound flight support only with explicitly confirmed eligible rider; no historical rider invented, no riderless field counter. Otherwise encounter/reserve. |
| Ballistae, siege bows, bolt throwers, stone engines, catapults | Stationary heavy-infantry-hosted paid offensive support; cannot fire on moved/turned attack or after host entered this half-turn. No standalone battery movement or long-range fire subsystem. |
| Battering rams | WotR/SBG siege handoff; crew accounted; no field attack bonus. |
| Stormcallers, shamans, priests and similar magic | Embedded parent manpower, optional limited local offensive/defensive support. |
| Watchers, Nameless Things, Shades, Castellan-like guardians, vampire agents, broodlings, Marauder teams | Explicit local SBG/WotR encounter handoffs, not native field counters. Broodlings require same-region parent queen/Shelob encounter; Marauders retain three existing riders each. |
| Nonfield entities / administrative support | No LB field deployment; preserve inventory. |

Support is an explicit pre-roll decision: paid offensive +1 (one ordinary command, only on lead attack), free but charge-limited defensive -1, can cancel opposing effect. At most one charge per side/zone/half-turn AND one per detachment/half-turn. Each host must remain alive and in range; artillery and bound-general restrictions enforced. No post-roll cherry-picking, no blanket fear stacking. Scale-sensitive charges = min(4, floor(4 × quantity / (density × M))); proposed densities giant 50, beast 250, flyers/elite beasts/swarm/artillery/ordinary magic 10 per M. Unique/hero/dragon charges are bounded abstract interventions (not proven scale equivalence); ordinary dragon 1, magic dragon 2, other rare asset 1 per asset, max 4 per allocation. No whole charge means remain unrepresented or use a smaller engagement/other system, not zero real-world effectiveness. For example, 56 Eagles are below a whole charge at M24. All non-native densities, charges, command costs, effect ranges, hero/magic classifications and analogue choices are discretionary provisional mechanics and should be reviewed, not claims derived from SBG/WotR combat statistics. No automatic new casualty rates.

## Verification
585 representative checks in constituent JS batches: 512 prior native/AI checks rerun, 73 new adaptation checks. Cannae published interim 59/44 unchanged. New suite covers source conservation, companion crew, stock overdraw, conditional mobilisation, rounding, escorts and mount restrictions, hero grades, catapult Troll duplication, broodling parent, manifest integrity, support timing/caps, range, loss of host/general, command accounting, manual rollback, human prompt ownership, adapted AI and exact save/replay, console injected IO, separate disposition. 48 further recorded diagnostic games: 32 adapted (four artificial fixtures x four seeds x both initiative orders), 16 support-withheld controls. All completed without execution errors. 205 charges used, 141 ordinary commands spent, every ordinary support effect class exercised across games; hypothetical mountedFlight tested separately, not historical mobilisation. Field results:
| Fixture | Adapted field side0/side1/unresolved | Support withheld |
|---|---|---|
| Native packages | 6/1/1 | — |
| Monsters/flying support | 2/6/0 | 4/4/0 |
| Artillery/heroes/magic | 4/3/1 | 4/3/1 |
| Encounter/siege handoffs | 4/4/0 | — |

These are artificial stress tests, not demonstrations of balance or historical outcomes; supports on both sides and changed decisions/dice consumption confound simple power comparisons. No historical batch rerun beyond the native source replay and prior regression suite. No local terminal or CI execution asserted. Runner and benchmark provided; tool connector call limits required separate execution batches.

## Use
From repository root:
`node evs/lb/tactical_cli.cjs evs/reference/v50a_tactical_demo.json --ai 1`
Demo is artificial and does not assert historical allegiances. Use --ai both or none as in v49a. Adapted scenario/save automatically selects the opt-in engine. Special support prompt accepts eligible quoted ID or JSON null, before dice. State view includes remaining budgets and handoffs. To compile your own scenario, provide JSON {config, request} as input to `node evs/lb/evs_tactical_manifest.cjs input.json > adapted.json`; config follows native LB; request M, commitments, allocations; inspect fixture source and catalog for exact fields and source stock IDs. 
`node evs/lb/verify_v50a.cjs`
`node evs/lb/evs_tactical_benchmark.cjs`

## Gate and limitations
Step 3 functional tactical alpha: all known special categories have explicit field treatment, other-system encounter/siege route or nonfield classification. This is not a literal simulation of flight paths, spell lists, terror, fire breath, individual duels, woodland mobility, wall breaches or siege engineering. Such detailed tactics belong to chosen WotR/SBG battle rules or later LB refinement; handoffs currently retain source parts and system/reason, not complete generated tabletop lists or resolved fights. Native analogue and support coefficients not independently balanced. Small-scale effects and large-M dilution need campaign playtesting and owner review. Source catalog and local manifest do not replace unified campaign reservation. Adapted terminal outcome includes distinct unassessed asset dispositions and pending handoffs; legacy human casualty/fatality bridges reject adapted battles pending Step 4. No historical inventory, live campaign state, frozen baseline or main changes. Native core/board unchanged; native game/session/AI extended with opt-in hooks, native behavior regression-checked. All commits [skip ci], no CI manually invoked.

Next: Step 4, consistent casualties, recovery and LB/WotR/SBG conversions, with explicit package-level and hero fate handling. Keep these provisional mechanics reviewable and do not declare empirical balance.

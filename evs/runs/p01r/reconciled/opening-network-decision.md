# Owner decision — domestic opening supply readiness (2026-12-17)

**Status:** owner-approved design criterion, not implemented or route-validated. Supersedes the stock/capacity scenarios in the [P01 reconciliation](README.md); numerical CSVs and their reproducibility are unchanged. The v81a baseline and existing journals remain untouched.

Owner intent: factions should begin with depots able to support their entire manpower deployment at once within their own borders, allowing marches to and from any opening points of interest they control. Faction wealth is then used for extending the supply network beyond the borders and maintaining armies.

## Economic and logistical contract

- Preserve the historical demographic/manpower register and actual conserved military roster. Use constant economic value per resident for revised source populations (Harad, Northern Orcs); fixed-value sensitivity is not the baseline. Keep economic allocation, recruitment population and territorial control distinct.
- Apply `annual military allocation = included unified annual economic output × 0.0225`, convert to SP at 0.00085 t grain-value equivalent/SP, then issue monthly on the existing calendar with conserved rounding and unique source attribution. Domestic cereal alone is not a veto. SP is the common economic/supply accounting unit and not literal all-sector grain output. One finite allocation covers military consumption, replenishment, freight, construction and other implemented costs; do not issue separate duplicate wealth or food.
- The full opening domestic network is a scenario endowment representing previously established infrastructure, not a deduction charged again to the first campaign month. Initial stock already carried by active units is counted once. No free transfers/stock/construction after the opening is sealed. Existing saves and conservative baseline remain replayable.
- No fixed number of opening depots per faction and no automatic stock of two months of economic output or capacity of four months of output. Preserve grounded sites; draw on the recovered map and canonically or geographically plausible settlements/POIs; add domestic supply nodes/relays only when necessary under modeled logistics. Mark their existence, location and calculated size as scenario assumptions, not historical discoveries.
- Calculate full normally deployable personnel, mounts, crews and equipment demand together; preserve separate conditional species/manifestation groups and delayed/off-map reinforcements. Existing unit-size constraints still apply; full deployment can be multiple columns. Do not auto-activate personnel on day zero merely because the network can support them.
- Size depot storage, starting protected stocks, recurring issue and internal freight/throughput using travel lead times, actual supply demand, carried rations, applicable protection rules, peak simultaneous draw and lawful terrain/edge constraints. Choose a feasible domestic network without requiring construction for ordinary opening deployment. A generic multiplier of GDP or unrelated minimum is not evidence of sufficient capacity. No arbitrary new multiplier is approved.
- Verify the full ordinary roster can move concurrently within domestic territory to any controlled reachable opening POI and between such points; simultaneous split destinations must share real throughput and resources. This is a single full-roster capability, not an ability to place the same roster everywhere at once. Physical disconnection, impassable sites, naval transport gaps, true resource deficits and foreign passage cannot be bypassed; report exceptions rather than inventing paths or diplomatic rights. An opening domestic network does not imply all arbitrary off-network hexes are already supplied or guarantee indefinite concentrations under later disruption.
- Recurring wealth is used to maintain armies and build/extend real supply networks (particularly beyond the opening border), not to remove logistical constraints. Foreign operations still require lawful access, physical supply construction, freight, time and actual resource expenditure. Loss/damage of infrastructure is consequential.

## Preliminary recurring upkeep screen (not a logistics proof)

Use the P01 [actor accounts](actor-accounts.csv) candidate monthly home issue; compare with the v81a [faction audit](../../p01-faction-audit.csv) ordinary home roster (inactive + active personnel and inactive creatures; opening active foot only), using current engine demand of 1 SP/person/day, 2 SP/creature/day, 0 SP/hardware/day, 30 days/month. This is a simplified provisioning-only screen; it excludes separate construction/freight and other future expenses and does not test routes, storage, mobilisation or all conditional stocks.

| Faction | Full personnel | Monthly roster ration demand | Monthly unified allocation |
|---|---:|---:|---:|
| Near Harad | 44,028 | 1,961,280 | 5,089,168 |
| Far Harad | 55,117 | 2,402,730 | 7,067,393 |
| Harad combined | 99,145 | 4,364,010 | 12,156,561 |
| Umbar | 13,704 | 429,420 | 6,914,758 |
| Mordor | 152,200 | 5,045,700 | 13,129,597 |
| Lórinand | 4,378 | 135,660 | 135,677 |
| All 30 home factions (not a pooled treasury) | 1,042,000 | 38,479,920 | 168,719,984 |

All 30 individually clear the provisional ration-only monthly screen; Lórinand clears it by only 17 SP/month before freight and other costs. Do not increase its economic output simply to pass the opening target. If real internal upkeep/transport is unaffordable under the established expense model, expose the conflict for owner decision. Surplus faction SP cannot be appropriated by another faction without lawful transfer. Site issue may need reallocation among new authorised domestic nodes while preserving source-linked totals and withheld economic records.

## Roadmap acceptance split

P02: prepare and implement the approved unified economic opening and calculable initial domestic infrastructure/stock network. Audit source allocation with route and demand diagnostics; preserve old saves; name any unresolved location/capacity conflict.

P03: verify full concurrent domestic mobilisation/protection and mixed actual available rosters, plus the existing expedition acceptance cases. P04–P08: route/flow proofs, validated movement between controlled opening POIs and actual full-roster internal execution without new construction; then actual external supply extension, expense and forecast. Test separately from routine foreign passage and campaign volatility. M2 may not be certified if unresolved domestic readiness exceptions contradict the approved criterion.

No new historical research, numeric depot coefficients, engine behavior or release is claimed by this design update.

# Reviewed and approved P02D resource opening — 2026-12-19

[Owner decisions](../owner-decisions-p02d-review-2026-12-19.md) supersede the previous unselected, 373M-depot-SP candidate. The original P02D manifest and population sensitivity remain immutable archival evidence; use only [approved v2](../../../reference/p02d_opening_approved_v2.json.gz) for P02E. Coupled tGVE apportionment, 2,348 Khand draught horses at 720 SP each (1,690,560 first-issue liability), Dol Guldur and Umbar independent local depots approved. No new underlying economic output, no new foreign rights, no increase in 100,000-SP edge cap.

## Exact revised totals

| Quantity | Approved revised candidate |
|---|---:|
| Depots | 101 (42 legacy, 57 relays, Dol Guldur, isolated Umbar) |
| Formations | 142 |
| Active mobile personnel | 1,041,952 |
| Mobile creatures | 122,653 |
| Active fixed werewolves | 24 |
| Monthly gross issue | 171,111,636 SP |
| Monthly active ration demand | 38,619,180 SP |
| Opening depot stock, 60 days of own local assigned demand | 77,238,360 SP |
| Opening carried stock, unchanged | 77,235,480 SP |
| **Total opening stock** | **154,473,840 SP** |
| Prior selected-value candidate total | 450,299,933 SP |
| Reduction | 295,826,093 SP (65.70%) |
| Depot capacity | 257,612,646 SP |

Dol Guldur issue 106,207 SP/month; isolated Umbar issue 2,285,445 SP/month at (91,91) from verified previously unissued P01 local value, not new economic output. Umbar now has 10,300 main / 3,404 isolated personnel, with exactly conserved compatible packages. Rhûn's detached six cells have no recorded economy and remain unissued. All 42 pre-existing P02A parent annual/monthly allocations preserved exactly; source row scopes remain unique; 48 administrative reserves and all delayed/conditional lots remain excluded from mobilisation.

## Readiness screen (not live execution)

Opening stocks now equal exactly sixty days of that depot's opening assigned field and fixed site ration demand. Carried stores are separate pre-campaign endowments. Per depot capacity is opening depot stock + one gross monthly issue + largest observed monthly freight receipt, minimum one. No alternative-scenario deficit is added. Each subsequent monthly issue is finite, the first Khand issue is debited once, unconverted fiscal credit banks locally, and physical inventory can be retained to the opening-stock-plus-one-issue threshold, with room for receipts. Local stock/recurring issue and dispatched lawful freight fund planned loads/service as much as possible. A deficit is explicitly recorded; after first failure later scheduled needs are conditional demand, not fictitious fulfilled orders or successful movement. No outstanding stock underflow is repaired by enlarging the endowment.

- 204 finite scenarios (191 concentration / 13 split); 85 pass, **119 fail** selected-corridor conservative timing.
- Of 120 controlled POI hexes, 49 pass, **71 fail** the full-regional finite itinerary screen. Fifty depots underflow in at least one scenario; 771 site-month underflow records. The exact site, first month, demand and deficit are in [underflows.csv](underflows.csv). The failure is a physical stock/throughput/staging constraint, not aggregate faction insolvency; not a global infeasibility proof for all lawful alternate routes or staged departures. No route optimisations or UI work undertaken.
- Mordor to Mount Doom: first planned load deficit at depot p02c-133,13 in month 2, 1,130,888 SP; conditional unmet requirement over full proposed schedule is 25,846,522 SP. Not an ETA or claim the army departed.
- Prior indefinite-concentration limitation retained: 89/120 POI service nodes fail steady replenishment, also 89 in the revised screen. Indefinite concentration is not an opening acceptance requirement, but finite readiness is; its 71 failures are not waived by the owner accepting the steady limitation. Carry these forward to P04–P05 (Claude's lane) and explicitly report in P02E. Actual opening may be integrated with the approved stock without claiming readiness of failing itineraries.

## Verification

PASS for deterministic artifact regeneration, all 26,659 P01 rows, exact 42 old parent budgets, 1,866 original/new lot totals, all primary-companion lineage, 142 formations and 101 sites, 204 alternative scenarios, 1,424 monthly turns, 17,584 site-turn balance checks, 1,957 freight orders and 766 distinct engine edges. Verified storage caps and finite retained fiscal credit, 771 explicit underflows. This is a verification pass of the artifact and its failure classification, not a readiness pass.

Build: node evs/scripts/build_p02d_approved.cjs (optional pinned v81a browser directory). Verify: node evs/scripts/verify_p02d_approved.cjs. [Summary](summary.json), [verification](verification.json), [full scenario evidence](scenario-evidence.json.gz), [depot sizing](depot-sizing.csv), [faction affordability](faction-affordability.csv), [regional apportionment](regional-apportionment.csv), [regional affordability](regional-affordability.csv), [scenario summary](scenario-summary.csv), [steady screen](steady-state-screen.csv). Original v1 population variant survives only as archived sensitivity; no live integration yet.


# Owner review decisions on P02D — 2026-12-19

Recorded from the owner's explicit instruction, before P02D revision / P02E implementation. Supersedes the open choices in the P02D candidate report; gameplay decisions, not new historical findings.

1. **Regional apportionment:** use coupled economic value (tGVE). Keep the population variant only as archived sensitivity evidence.
2. **Khand:** approved two animals per chariot (2,348 animals) at the proposed gameplay price of 720 SP each, debited once from Khand's first military issue (1,690,560 SP first-issue liability, not free), plus ongoing creature upkeep. Preserve existing cavalry mounts.
3. **Dol Guldur:** approved independent local Lórinand depot and issue of previously unissued local economic value there; no output increase.
4. **Isolated Umbar:** approved local depot at the proposed hex (91,91) and economic-value apportionment of the 13,704 personnel: 10,300 main / 3,404 isolated. Conserve totals exactly.
5. **Opening stock:** the 373M SP depot envelope is NOT approved. Opening depot stock = 2 months (60 days) of that depot's own attributed local demand (formations and fixed site service supplied at opening); formations' existing carried stock (current + protected next month, unchanged at about 77.2M SP) remains distinct, counted once. Capacity sufficient for opening depot stock + one gross monthly issue + largest monthly receipt. Re-run the finite deployment-and-return scenarios with recurring monthly issue counted; report any depot underflow rather than inflate stock. Compare revised total with the 450M SP candidate.
6. **Throughput:** accepted for the opening. Finite march-and-return to every controlled POI is the readiness standard; indefinite full-regional concentration not required for P02. Preserve the 89/120 sustained-concentration failures as known P04–P05 limitations (forward depots/alternate corridors, Claude's lane); do not change the 100,000 SP edge cap.

## Implementation boundaries

First revise and verify P02D, commit and update roadmap. Then complete P02E using the approved revised manifest and separate versioned opening, including finite military SP ledger and existing resource transaction accounting, preserving exact v81a opening and old-save replay. Report any genuine readiness or activation constraint; do not silently enlarge stocks, invent rights or credits, or conceal missing assets. Stop before P02F. Only opening/economy/genesis code in evs/lb, scripts, reference, runs, and roadmap/progress entries; smallest browser opening option / generated data bundle changes only if necessary. Do not modify Claude's UI/planner/battle desk or workflows. No force push.

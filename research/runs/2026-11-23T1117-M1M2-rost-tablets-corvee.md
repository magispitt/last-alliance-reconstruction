# 2026-11-23 11:17 Calgary — M1/M2 Rost cross-check

## Executed work
Read AGENTS.md, NEXT_RUN.md, relevant roadmap/protocol/operating rules, issue #1 and latest Umma/M2 commit; verified latest head e2dbea54 before writing. Inspected Stephanie Rost (2020) chapter 5, §§5.1.2–5.1.5, pp.162–169, https://doi.org/10.1007/978-3-030-48389-0_5 (accessible text at https://www.academia.edu/77562872/Insights_into_the_Administration_of_Ancient_Irrigation_Systems_in_Third_Millennium_BCE_Mesopotamia ).

**New M1 finding:** Rost cites three specific land-survey tablets and reports 2,249 bur 15 iku institutional agricultural land, including fallow; she explicitly distinguishes royal from provincial land. At her stated ca. 6.48 ha/bur, the sum computes to 14,578.92 ha, not Adams's approximately 12,700 ha. Conversion conventions differ from Adams's rounded category figures (14,286 ha). The original tablets and Dahl 2007 pp.36/180 were **not** accessed. Thus discrepancy unresolved, and neither 6.35% nor 7.143% identifies total active cultivation in Middle-earth.

**New M2 finding:** Rost §5.1.5 reports 100–180 corvée days with unspecified allocation between provincial, royal and crown service. No valid inference to combatant counts, annual deployment days or field army attendance follows.

## Verification
Ran `python /mnt/data/la_run/umma_rostratio_check.py` in container; assertions passed; printed 14,578.92 ha, 14,286 ha, 1,878.92 ha and 292.92 ha. The exact source text was then committed to `scripts/umma_rostratio_check.py`. This was **not** a full repository checkout/CI run. No new historical army sizes, cereal changes, route claims or tests falsely attributed to CI.

## Durable commits
- `1fd96dd8cc730d58e067c0ea2fc0823ddcd91dca` — Rost tablet cross-check proposal
- `c663710aa7757469f14d94a5a9bd99adfc58f0dd` — Decimal script
- `76f9802148f699eaa5159a2035db3a2889c0d0c6` — M2 corvée/military transfer objection

## Milestones and next
M1 and M2 evidence screening advanced; neither exit test met. Issue #1 remains OPEN. Step3Q and Step4D were not edited. Next: inspect Dahl p.36 and p.180 / Vanderroost I:87–93 to reconcile 127 km², then rotate to M3 route evidence and M2 faction × phase conditional army table rather than revisiting Adams again.

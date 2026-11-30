# S.A.3429 invasion exercises — GAMEPLAY_ASSUMPTION

Run `python scripts/me1990_invasion_replay.py --out generated/3429-invasion` from repository root. Outputs capture.json and hold.json, with period snapshots, battle transactions and event history. Source-linked inputs: existing branching 47-node board, Central Roman annual appropriation, 1% hypothetical grain access as upfront stock, existing trial transport and movement capacities, four banners 22/6 SP. The opening forces, map control and resources match; G2's reserve home differs between branches (Osgiliath vs Minas Ithil), and orders, stockpiles and explicit referee outcomes differ. No historical claim for month/date, unit composition, casualties, levy policy, road alignment or actual strength. Not an automated combat prediction or balanced tabletop scenario.

Month 1: Gondor defends Minas Ithil; Mordor permanent 1 SP, Gondor temporarily removed 1 SP. Month 2: Gondorian G2 withdraws to Osgiliath in capture case; remains in fortress in hold case. Mordor invests from adjacent cell. Month 3 battery roll 5, bonus 2 carried to month 4. Month 4: capture case externally adjudicated storming of vacated fortress, no further losses, occupation transfers but ownership does not. Hold case assault repulsed, explicit Gondorian permanent loss 1 SP; besiegers lift investment in month 5 and return home month 6. Osgiliath remains Gondorian in both. Winter demobilization, physical/fiscal payment, recovery of 1 SP, no recruits. Six administrative actions explicitly deferred. Both reach 3430, no active siege. No actual winter siege or repeatable new-year renewal yet.

Hold case stockpile requires 300,000 kg extra month1 and 592,500 kg month2 before investment, covering months3/4 and defender turn of month5 before siege withdrawal. Initial draft failed due to insufficient stock and blockade; revised exercise funded without relaxing constraints. These are test logistics, not measured historical supplies.

| End of year | Capture | Hold |
|---|---:|---:|
| Active SP | 10 | 9 |
| Reserve SP | 17 | 17 |
| Permanent SP losses | 1 | 2 |
| Temporary removals | 0 | 0 |
| Grain consumed kg | 5444250 | 5236000 |
| Gondor maintenance tokens | 864 | 853 |
| Mordor maintenance tokens | 359 | 314 |
| Gondor remaining tokens | 383 | 394 |
| Mordor remaining tokens | 58 | 103 |

All 28 SP and initial 11,448,668 kg grain reconciled in both. No next-year resource renewal, WotR/SBG tabletop conversion, autonomous battle outcome, exact historical garrison, faction balance or full board validated. See run report and CI for audit.
# Two trial rules: replacements and great rivers (2026-12-28)

Both are off until ordered, apply to every people, and work in both starts. Each has its own switch, so test wars can tell their effects apart. Neither was tuned to an outcome.

## Replacements (`lb/replacements.cjs`, order `replacements`)
Each March a people gets back up to 4% of its opening foot soldiers (0.5% for Elves and Dwarves), never above its opening size, scaled by the share of its opening production that it still holds. Lowest grades come first. Prisoners keep their places. The men appear in one town that the people held at the start.

The 4% is a working choice from a Roman levy rate (Rosenstein; 4.3% by our own division). The figure for Elves and Dwarves is an extrapolation from their few children, not a source's number.

## Great rivers (`lb/great_rivers.cjs`, order `great-rivers`)
Crossing the Anduin, Lune, Gwathló or Isen away from a town or a known ford takes seven days more. An army that crosses into a battle on the Lost Battles board has the river there. Evidence: Henry II needed about a week at the Oder in 1005; Caesar's bridge over the Rhine took ten days (Gallic War 4.18).

## Not covered
- Supply trains are not slowed by rivers, and small bands wait as long as armies.
- A defended bank does not stop a crossing outright.
- Mounted men, heroes and crews are not replaced.
- There is no setting on the page yet.

## Checked
`browser/verify_replacements_rivers.cjs` (7 checks) and one 24-month war from each start with both rules on, without errors. Full wars are still to come.

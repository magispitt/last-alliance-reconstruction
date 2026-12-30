# Trial rule: crowded camps fall sick (2026-12-28)

Off until ordered (`camp-sickness`), one rule for every people and both starts, switched apart from the other trials.

Where 10,000 people or more of one side stand on a hex the whole month, away from a town of theirs, a tenth of the fit soldiers fall ill. A tenth of those die, so 1% of the army. The rest come back after a month with food. An army that marched that month is spared, and so are armies in their own or an ally's town. Elves and Dwarves don't fall ill.

## Evidence
- Harfleur 1415 (18 August to 22 September): sick lists show 1,330 sent home and 36 dead of about 11,300, about a tenth in a month (Curry). Other historians think far more died; chroniclers give up to 5,000. https://en.wikipedia.org/wiki/Siege_of_Harfleur
- Union army 1861-62: 104 of 1,000 sick on average, and 44.6 deaths per 1,000 a year from disease and accident, 0.4% a month. https://www.ncbi.nlm.nih.gov/pmc/articles/PMC5090731/ With the sick back in a month, a tenth a month settles at about that level.
- Mexico 1846-47: a surgeon counted far fewer sick on the march than after long stays in camp. https://www.ncbi.nlm.nih.gov/pmc/articles/PMC9911020/
- Dwarves were immune to human diseases (The Peoples of Middle-earth, IX, through https://tolkiengateway.net/wiki/Dwarves); Elves do not die of disease (https://en.wikipedia.org/wiki/Elves_in_Middle-earth).

Left out because hunger, cold or desertion are mixed in: Metz 1552, Dundalk 1689, Crimea, Russia 1812.

## Our choices
- The death rate, 1% of the army a month, lies between the Harfleur lists and the chroniclers.
- 10,000 people as "crowded": the camp with the best figures was of about that size.
- Orcs are taken like Men, since we found nothing about them.

## Hunger
Sickness applies whether or not the army ate. The separate hunger trial (PR 237) only adds what a hungry army loses beyond that. An army without food does not get its sick back until it eats.

Agreed for when both rules are in one branch (not built yet): sickness takes its tenth less what hunger already took from that army that month, never below zero, so that nobody is counted twice. A fed camp then loses 10%, a half-fed one 10% and a starving one 12%. Whichever PR is merged second adds this, with a test.

## Not covered
Crowded garrisons inside a fortress, neighbouring townspeople, seasons, and a line about the sick in the monthly report.

## Checked
`browser/verify_camp_sickness.cjs` (5 checks), and wars of 25 months (3429) and 16 months (1693) without errors. Full wars are still to come.

## With the hunger losses (2026-12-30)

The hunger losses (PR 237) take 12% of an army's fit soldiers in a month without food. An army can therefore not lose to both: sickness takes its tenth less what hunger has already taken from that army in the same month, never below zero, and a tenth of what sickness itself takes dies. Tested in `verify_camp_sickness.cjs`.

Ten wars in each start, without the hunger losses: 33,000 (1693) and 43,000 (3429) more dead a war, with no clear change in who holds what.

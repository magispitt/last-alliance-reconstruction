# How much are the armies of S.A. 3429 worth? (2026-12-24)

Angus chose the mix in section 2 for Gondor and Arnor on 25 December 2026. The army sizes here are older than LA1: the sizes and troop counts in use are in `evs/la3429/armies.json` and [LA3.md](LA3.md).

Analysis only. Nothing in the game was changed. Marks: **Source** = a text or rulebook says it; **Derived** = worked out from the game's own data and rules; **Guess** = a choice with no source. Army sizes are the derived ones in last-alliance-3429-setup.md, with Harondor neutral (good 358,604, evil 582,630).

## Short answer
- **Quality alone does not make up the gap.** Good's better troops beat Orcs, but Rhûn and Harad are as good man for man as good's average. On paper good has 358,000 of Lost Battles strength against 548,000.
- **Food closes it.** All of Sauron's peoples can reach Dagorlad within about seven months, but the land there can feed Mordor and only 24,000 to 124,000 men of Rhûn. Against that, good is stronger by 1.4 to 2.4 to 1.
- **The weak moment is the start.** Before Arnor and the Elves arrive, Gondor alone (89,000) faces Mordor (125,000) and lost 192 of 200 test battles.
- **One warning:** hunger is mild in the game (at most 2% of an army a month drops out, and recovers when fed). If the whole eastern host marched hungry to one battle, it would usually win.

## 1. Strength of each people
Lost Battles strength counts an ordinary foot soldier as 1 (the weights the game uses for its odds, measured in 8,587 computer battles). SBG and War of the Ring (WotR) are the points of the whole army in the project's 2018 and 2009 price lists, with command models, heroes and creatures. All Derived. Gondor, Arnor and Umbar use the recommended mix of section 2.

| People | Soldiers | LB strength | LB per man | SBG points per man | WotR points per man |
|---|---:|---:|---:|---:|---:|
| Gondor | 94,262 | 88,800 | 0.94 | 9.6 | 4.6 |
| Lindon | 89,698 | 110,600 | 1.23 | 12.8 | 9.5 |
| Greenwood | 78,762 | 66,200 | 0.84 | 12.3 | 6.9 |
| Arnor | 68,924 | 64,900 | 0.94 | 9.6 | 4.6 |
| Lórinand | 14,142 | 12,700 | 0.89 | 12.1 | 7.1 |
| Imladris (as Lindon) | 7,239 | 8,900 | 1.23 | 12.8 | 9.5 |
| Khazad-dûm | 5,577 | 6,100 | 1.09 | 11.0 | 6.5 |
| **Good** | **358,604** | **358,200** | **1.00** | **11.2** | **6.5** |
| Mordor, with trolls | 152,202 | 125,400 | 0.82 | 8.7 | 5.3 |
| Harad, with mûmakil | 99,154 | 101,700 | 1.03 | 11.0 | 8.1 |
| Umbar | 14,125 | 13,300 | 0.94 | 9.6 | 4.6 |
| Mountain and Iron Hills Orcs | 10,897 | 9,900 | 0.91 | 6.5 | 4.0 |
| Rhûn | 186,344 | 196,300 | 1.05 | 10.7 | 8.0 |
| Khand, with chariots | 119,908 | 101,600 | 0.85 | 10.6 | 8.5 |
| **Evil** | **582,630** | **548,200** | **0.94** | **10.1** | **7.3** |

| Whole side | Good | Evil | Good for each 1 of evil |
|---|---:|---:|---:|
| Soldiers | 358,604 | 582,630 | 0.62 |
| Lost Battles strength | 358,000 | 548,000 | 0.65 |
| SBG points | 4.0 million | 5.9 million | 0.68 |
| WotR points | 2.3 million | 4.2 million | 0.55 |

**Corrections to the quick estimate**
- "A third more strength per man" is too low against Mordor and too high against the whole alliance. Lindon is worth 1.5 times Mordor per man. Good as a whole is worth only 6% more per man than evil as a whole.
- Rhûn's and Khand's men cost about 10.6 SBG points, not 8. Their foot cost 9 to 10, and a fifth to a third of them ride.
- In WotR evil is worth more per man, because riders are dear there and good has very few.

**What quality looks like at the table.** In a 2018 SBG duel, one die each, a common Elf (Fight 5) beats a common Orc or Easterling (Fight 3) 21 times in 36, because ties go to the higher Fight. That is 58 to 42 before weapons and armour (Derived). The points limit applies to each side, so in SBG and WotR good's quality shows as fewer models, not as an easier game.

## 2. Gondor and Arnor

**What the texts support** (read through Tolkien Gateway, not the printed books)
- The Dúnedain were "far fewer in number than the lesser men" among whom they lived (LotR, Appendix F). So most soldiers cannot have been Dúnedain.
- Men of Eriador fought beside them in this war, and many of both died (*The Silmarillion*, Of the Rings of Power).
- Isildur's guard after the war was "two hundred knights and soldiers, stern, war-hardened men of Arnor", in armour that Orc arrows hardly hurt, with steel bows but no more than 20 archers (*Unfinished Tales*, The Disaster of the Gladden Fields). That is one picked escort.
- No text gives a troop mix, a grade or a number for either army.

**Recommended mix, the same for both kingdoms: a Roman legion's shares**

| Grade | Share | Troops in the engine | Gondor | Arnor |
|---|---:|---|---:|---:|
| Veteran | 1/7 | Guards of the Fountain Court (Dúnedain guards and households) | 13,466 | 9,846 |
| Ordinary | 4/7 | Númenórean Warriors 68%, Númenórean Archers 32% | 53,864 | 39,386 |
| Levy | 2/7 | Oathsworn Militia 69%, Oathsworn Bowmen 31% (native Men) | 26,932 | 19,692 |

- **The shares are a guess with a real parallel.** Polybius gives a legion of 4,200 as 600 veterans, 2,400 line and 1,200 young light troops. The project already uses it, and the Roman armies in *Lost Battles* are close (up to 29% veteran, 14 to 22% levy).
- **The foot-to-bow splits** are those of the 1693 Númenórean and western Men's armies (Derived).
- **Why not all militia, as in 1693?** Those Men have no kingdom. These armies serve two kingdoms founded in 3320 and are under 1% of the people, which is the rate of a Byzantine field army, not a general call-up.
- **Why not all veteran?** The Dúnedain were few, and none of the 16 armies in *Lost Battles* held here is above 29% veteran.
- No cavalry, following Angus's earlier decision for the 3429 rosters.

**How much the choice matters**

| Mix | Veteran / ordinary / levy | Strength per man | Gondor | Arnor | Good in all |
|---|---|---:|---:|---:|---:|
| As the western Men of 1693 | 14 / 2 / 84% | 0.47 | 44,000 | 32,000 | 281,000 |
| **Roman legion (recommended)** | 14 / 57 / 29% | 0.94 | 89,000 | 65,000 | 358,000 |
| As the mainland Númenóreans of 1693 | 5 / 95 / 0% | 1.06 | 100,000 | 73,000 | 377,000 |
| Most veterans in any *Lost Battles* army | 29 / 71 / 0% | 1.37 | 129,000 | 95,000 | 428,000 |

This choice moves good's total from 281,000 to 428,000. No choice reaches evil's 548,000.

## 3. Who can arrive and be fed
All Derived from the game's own roads, march costs and food output. The 3429 towns do not exist yet, so the 1693 towns stand in for them. The peoples in between are assumed to let the armies through, and depots to stand all along each road. No marches were played.

**Time is not the limit.** Days' march to Dagorlad from where each army starts:

| Mordor | Rhûn | Khand | Harad | Gondor | Arnor (from Eriador's towns) | Greenwood | Lindon |
|---:|---:|---:|---:|---:|---:|---:|---:|
| 20 to 96 | 140 to 170 | 174 | 131 to 211 | 32 to 111 | 138 to 175 | 72 to 125 | 208 to 252 |

If they set out in March 3429, Rhûn and Khand are there by August or September. In canon the battle comes in 3434.

**Food is the limit.** A supply train eats its whole load in 52 hexes. Rhûn starts 70 hexes from Dagorlad and Khand 75, so nothing from their homes arrives. They must eat what Mordor and its neighbours have to spare. They also eat more: 1.6 rations a man for Khand and 1.4 for Rhûn, because of their horses, against 1.1 for Mordor.

| Who feeds the evil army at Dagorlad | Rations a day | Left after Mordor's 168,000 | Men of Rhûn, **or** of Khand |
|---|---:|---:|---|
| Mordor's own land | 202,000 | 34,000 | 24,000 or 21,000 |
| And the Northmen of Rhovanion | 267,000 | 99,000 | 70,000 or 61,000 |
| And Dorwinion | 342,000 | 173,000 | 124,000 or 106,000 |
| Everyone comes, about 795,000 needed | | | stores cover the gap for about 12 days |

- So 8 to 40% of the 306,000 eastern men can be fed at the front at one time, and Harad's men compete for the same food.
- Inside Mordor, near its best farmland, about 357,000 rations a day are to hand. More easterners can wait there and replace losses.
- **Good has no such limit at Dagorlad.** Gondor's and the allies' land can bring about 500,000 rations a day there, against about 376,000 needed. That holds only while Gondor keeps Anórien and the lower Anduin. A siege inside Mordor would be much harder to feed; I did not work it out.

## 4. The balance

### Battles fought by the computer
Lost Battles, open plain, no generals, 200 battles each. Good wins / evil wins / no winner. Trolls, mûmakil and chariots count as the foot they are worth.

| Battle | Strength, recommended mix | Gondor and Arnor as 1693 militia | **Recommended** | Most veterans |
|---|---|---|---|---|
| Dagorlad: Mordor and 24,000 of Rhûn | 358 : 151 | 200/0/0 | **200/0/0** | 200/0/0 |
| Dagorlad: Mordor and 70,000 of Rhûn | 358 : 199 | 180/10/10 | **199/1/0** | 200/0/0 |
| Dagorlad: Mordor and 124,000 of Rhûn | 358 : 256 | 92/93/15 | **183/6/11** | 199/0/1 |
| Dagorlad: Mordor, Harad, Umbar, Orcs | 358 : 250 | 101/83/16 | **192/5/3** | 197/1/2 |
| Everyone on paper | 358 : 548 | 0/195/5 | **7/185/8** | 23/163/14 |
| 3429: Gondor alone, Mordor | 89 : 125 | 0/200/0 | **6/192/2** | 130/60/10 |
| 3429: Gondor alone, Mordor and 26,000 of Harad | 89 : 152 | 0/200/0 | **0/199/1** | 55/117/28 |

With Sauron leading one side and a general like Gil-galad the other, the recommended mix gives 174/20/6 against 124,000 of Rhûn, and 5/193/2 against everyone. Sauron's lead changes few results.

### Over the war
| When | Good | Evil | Who is ahead |
|---|---|---|---|
| Spring 3429 | Gondor, 44,000 to 129,000 | Mordor, 125,000 | Evil, clearly |
| From late 3429 | Gondor and Arnor, 76,000 to 224,000 | Mordor and up to 131,000 strength of Rhûn | Unclear: 154,000 with the recommended mix against 125,000 to 256,000 |
| Once the Elves have come | 281,000 to 428,000 | 151,000 to 256,000 | Good, 1.1 to 2.8 times |
| If everyone marches hungry to one battle | 281,000 to 428,000 | 548,000 | Evil, 1.3 to 2 times |

**Best single estimate for Dagorlad:** 358,000 against about 199,000, good stronger by 1.8 to 1. It rests on two guesses: the Roman mix, and Rhovanion feeding Mordor's side while Dorwinion does not.

## What this rests on
- Good is counted in full, with no garrisons left behind and no losses before the battle. With a quarter of it missing, the best estimate falls to about 1.35 to 1.
- Whether the neutral Northmen and Dorwinion let Mordor through is worth about 100,000 men of Rhûn. That will matter more than any troop grade.
- Hunger is the soft spot. A starving army loses at most 2% a month, so a player could bring far more men than can be fed for one battle.
- Harad, Rhûn and Khand taking part is itself a guess: I found no text that names them at Dagorlad.
- Nothing here was adjusted to make either side win.

## Sources
Tolkien Gateway: [Dúnedain](https://tolkiengateway.net/wiki/Dunedain), [Dúnedain of Arnor](https://irc.tolkiengateway.net/wiki/Arnorians), [Battle of the Gladden Fields](https://tolkiengateway.net/wiki/Battle_of_the_Gladden_Fields), [Battle of Dagorlad](https://tolkiengateway.net/wiki/Battle_of_Dagorlad), [War of the Last Alliance](https://tolkiengateway.net/wiki/War_of_Last_Alliance). Polybius 6.21 for the legion, from memory and the project's earlier notes. Repository: `evs/browser/suggest.js` (strength weights), `evs/reference/v46a_wotr_points_by_faction.csv`, `v46b_sbg_points_by_faction.csv`. Scripts and raw results: balance-harness/quality-3429/ in the project files.

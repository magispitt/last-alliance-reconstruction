# LA3: the armies and heroes of March S.A. 3429

Done by Claude on 26 December 2026. Data: `evs/la3429/armies.json`, made by `build_armies.cjs` and read by `evs/lb/ledger_data.cjs`. Every list carries its mark (source, derived, guess) and reason.

**Result.** 26 armies, 1,024,777 people. Heroes and engine crews are inside each size, not on top of it.

| People | Size | How the mix was found |
|---|---:|---|
| Gondor | 77,700 | Roman legion shares (Angus, 25 December): 10,787 guards, 43,148 regulars, 21,574 levy; 190 bolt throwers, 95 stone engines |
| Arnor | 68,663 | The same: 9,533, 38,132, 19,065; 168 and 84 |
| Umbar | 13,771 | The same: 1,911, 7,646, 3,823; 34 and 17. Guess |
| Imladris | 7,529 | Refugees of Eregion in Eregion's 1693 mix (6,912), Men of the valley in theirs (615) |
| Lórinand | 26,689 | Its own Elves, those of the southern forest and the refugees of Eregion (6,913), each in their 1693 mix |
| Greenwood | 72,634 | Its 1693 list, scaled |
| Men of the Mountains, Dunlendings, Eryn Vorn, Harondor | as in LA1 | Their 1693 lists, scaled |
| Hill-men of the North 753, Men of the Vales 4,453, Northmen of Rhovanion 2,005 | new sizes | 0.81% of the Men on their land, in the lists of the Eriador Men and the Northmen |
| Drúedain's lands | 5,962 | The same rate. Most people there are other Men, so the list is that of Eryn Vorn. Guess |
| Everyone else | as in 1693 | Unchanged. The Orcs of the Misty Mountains and the Iron Hills are one people |

**Umbar.** No text says how many were Black Númenóreans. It was a Númenórean realm over a native coast, like Gondor, so it gets the same shares. One check: at Raphia (217 BC) Ptolemy's settler kingdom had 20,000 Egyptians among 70,000 foot, also 2/7 (Polybius 5.65, read through Wikipedia). There are no Corsairs, who belong to the Third Age.

**Engines.** 3.7 for each 1,000 soldiers, as settled for the Númenóreans of 1700. Vespasian had 160 engines (Josephus, Jewish War 3.166, read directly) for about 60,000 men, or 2.7. Vegetius gives a legion 55 bolt throwers and 10 stone engines, about 13 (from memory).

**Heroes.** Gondor: Isildur, Anárion, Elendur, Aratan, Ciryon, Meneldil. Arnor: Elendil. Lindon: Gil-galad, Círdan. Imladris: Elrond, Glorfindel. Greenwood: Oropher, Thranduil. Lórinand: Amdír, Amroth, Galadriel, Celeborn. Khazad-dûm: an unnamed king. Mordor: Sauron and the nine Nazgûl. Umbar: none. Prices for new heroes: Elendil and Isildur from a 2022 article (SBG) and the repository's older list (WotR); Isildur or Faramir stands in for the rest of the family; the Ringwraith's 55 SBG points are from memory.

**Battles by the computer** (Lost Battles, open plain, no generals, 200 each: good wins, evil wins, no winner)

| Battle | Before | These armies |
|---|---|---|
| Gondor alone, Mordor | 0/100/0 | 0/200/0 |
| Gondor and Arnor, Mordor | 74/23/3 | 140/47/13 (70%) |
| Dagorlad: good, Mordor and 70,000 of Rhûn | 49/1/0 | 195/2/3 |
| Dagorlad: good, Mordor and 124,000 of Rhûn | 81/13/6 | 184/11/5 (92%) |

"Before" had LA1's draft sizes. Good does better at Dagorlad because Lórinand grew.

**Weakest numbers.** Umbar's shares; Galadriel, Celeborn and Glorfindel's whereabouts; the Drúedain's list, for which the game has no troop type (Wild Men stand in).

**For LA4.** The Forodwaith (about 74,000 people of their own) send no army, as in 1693. The creatures of single regions (Ents, eagles, spiders) are not in the lists yet. Herumor and Fuinur, Númenórean lords among the Haradrim, are left out because no text dates them to 3429.

**Check:** `node evs/la3429/verify_armies.cjs`.

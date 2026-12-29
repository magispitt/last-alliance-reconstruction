# LA4: where the armies stand in March S.A. 3429

Done by Claude on 26 December 2026. Data: `evs/la3429/opening.json`, made by `build_opening.cjs` in the form `evs/lb/opening_data.cjs` reads. The player cannot pick this war yet.

**Result.** The war opens in the engine: 178 armies in 102 towns, none above 10,000 people, animals and engines. Every town's own land feeds the armies that stand in it. No food was added.

**Placement.** As in 1693, a people's army is shared over its towns by the food each one's land gives (derived). One exception: Minas Ithil holds a full army of 9,038 instead of about 860. This is a guess, for the city that watched Mordor; its land feeds 13,000. Heroes stand at their seats: Isildur and his sons at Minas Ithil, Anárion and Meneldil at Minas Anor, Elendil at Annúminas, Gil-galad and Círdan at Mithlond, Elrond and Glorfindel at Imladris, Sauron and the Nazgûl at Barad-dûr. The others stand in their people's largest town.

**Who is with whom**

| Relation | Rests on |
|---|---|
| Gondor and Mordor at war, before the attack on Minas Ithil | Appendix B; opening chosen by Angus |
| Gondor and Arnor allied. Arnor not at war in la3429-v1, at war with Mordor from the first day since la3429-v2 | Angus, 24 and 28 December 2026. Elendil was High King of both realms (The Silmarillion; Appendix A) |
| Harad, Rhûn and Khand on Sauron's side | Angus |
| Umbar on Sauron's side; all of them allied to Mordor and to each other, but not yet at war with Gondor, so Mordor has to call them in | Reading, and Angus's wish of 28 December 2026. The Silmarillion has Sauron gather servants from the east and the south; it names neither Rhûn nor Khand |
| Harondor neutral | Angus |
| Lindon and Imladris allied | Unfinished Tales |
| Khazad-dûm allied to Lindon and Imladris, not at war | Reading. Angus wants it on call, not at war |
| Men of the Mountains allied to Gondor, by their oath | Reading. They can refuse a call |
| Mountain Orcs at war with the Northern Longbeards and the Iron Hills | Reading, as in 1693 |
| Lindon and Imladris neutral towards Gondor and Arnor, but with +1 goodwill | Angus, 26 December 2026 |
| Everyone else neutral, the Greenwood and Lórinand towards Gondor too | Reading: the Alliance was made in 3430 |
| Passage: Gondor and Arnor through Dunland and Enedwaith; Arnor with Lindon and with Imladris; Lórinand with the Vales of Anduin | Reading (the road and bridge of Tharbad: Unfinished Tales) |

**Marches** (days, if everyone on the way gives passage): Minas Ithil to Annúminas 199, Rhûn to the Morannon 154, Khand to southern Mordor 145, Near Harad to Minas Anor 86, Umbar to Pelargir 130, Lindon to Imladris 122. An army carries food for 60 days, so every one of these needs depots or friends on the way.

**Cut off from the rest of their people:** the Drúedain's three lands, and Gundabad from the other Orcs. That follows from the map.

**The five numbers that matter most if they are wrong** (shares of people who march: `evs/runs/p01r/reconciled/README.md`)

1. *Gondor's and Arnor's people* (9.6 and 8.5 million; Gondor's army could be 45,000 to 112,000). Better land records for comparable Mediterranean and English regions would settle it best.
2. *The quality of their troops* (Roman shares). It moves their strength per man from 0.47 to 1.37 (`army-quality.md`). Any text on Dúnedain and native Men in one army would help.
3. *The share of eastern peoples who march* (2.86%, 306,000 men of Rhûn and Khand). Household levies of steppe and Persian armies on long campaigns would test it.
4. *The share of Elves who march* (5.8%, from a Swiss militia). It carries Lindon, Greenwood and Lórinand, 189,000 soldiers. Tolkien gives no figure.
5. *Mordor's food* (its south feeds two thirds of it). It sets how many allies can stand at the front. The Núrn of the Third Age is the only text.

**Check:** `node evs/la3429/verify_all.cjs` runs the checks of all four steps and opens the war.

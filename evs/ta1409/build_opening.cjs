"use strict";
// Where every army stands in March T.A. 1409, who is at war or allied and who may cross whose land: opening.json, by the
// method of la3429/build_opening.cjs.
const fs=require("node:fs"),path=require("node:path"),O=require("../la3429/build_opening.cjs"),FILE=path.join(__dirname,"opening.json");
const A="The Lord of the Rings, Appendix A",B="Appendix B",EVIL=["Angmar","Rhudaur","Mountain Orcs","Dol Guldur"],pairs=a=>a.flatMap((x,i)=>a.slice(i+1).map(y=>[x,y]));
const RELATIONS=[
 ...["Arthedain","Cardolan"].flatMap(a=>["Angmar","Rhudaur"].map(b=>[a,b,"hostile",b==="Angmar"?"source":"reading",b==="Angmar"?"Angmar invades Arnor in 1409 ("+B+"). The start is set in the spring before; no text gives the month":"Rhudaur was in league with Angmar in 1356 and subject to it by 1409 ("+A+")"])),
 ["Arthedain","Cardolan","allied","source","After 1356 the two held the frontier along the Weather Hills, the Road and the lower Hoarwell together ("+A+")"],
 ["Arthedain","Lindon","allied","source","Lindon helped Arveleg after 1356 and Círdan helped Araphor in 1409 ("+A+"). Not at war on the first day: it has to be asked"],
 ["Cardolan","Lindon","allied","reading","Lindon helped both kingdoms after 1356"],
 ["Arthedain","Imladris","allied","reading","Elrond was besieged about 1356 and brought help from Lórien after 1409 ("+A+")"],
 ["Lindon","Imladris","allied","reading","As in 3429"],["Imladris","Lórinand","allied","reading","Elrond brought help over the mountains out of Lórien ("+A+")"],
 ...pairs(EVIL).map(([a,b])=>[a,b,"allied","reading",a==="Angmar"&&b==="Rhudaur"?"In secret league before 1356, subject to Angmar in 1409 ("+A+")":"All serve Sauron or his servants, so they let each other through. Not at war with Arthedain and Cardolan on the first day: Angmar has to call them in"]),
 ["Khazad-dûm","Mountain Orcs","hostile","source","Orcs multiplied in the Misty Mountains about 1300 and attacked the Dwarves ("+B+")"],
 ["Northern Longbeards","Mountain Orcs","hostile","reading","As in 3429"],["Iron Hills","Mountain Orcs","hostile","reading","As in 3429"],
 ["Gondor","Northmen of Rhovanion","allied","source","Valacar's queen was the daughter of Vidugavia, king of Rhovanion ("+A+")"],
 ["Gondor","Near Harad","allied","reading","The kings of Harad did homage to Gondor from 1050 on ("+A+")"]
];
// Both ways: how readily either says yes to the other (lb/opening_data.cjs). Without it Gondor, five times the size of all Arnor,
// offered the two kingdoms an alliance within months in three of three test wars.
const GOODWILL=["Arthedain","Cardolan"].map(a=>["Gondor",a,-1,"source","Gondor and Arnor first took counsel together again about 1940, \"after long silence and estrangement\" ("+A+"); Gondor sent no help in 1409. That this is Unfriendly (-1) and not Hostile (-2) is a reading"]);
const PASSAGE=[
 ...pairs(["Imladris","Lórinand","Khazad-dûm"]).filter(p=>p.includes("Khazad-dûm")).flatMap(([a,b])=>[[a,b],[b,a]]).map(([a,b])=>[a,b,"reading","The way over the mountains between Rivendell and Lórien leads past the gates of Khazad-dûm"]),
 ...["Imladris","Lórinand"].map(a=>[a,"Dunlendings","reading","The empty land of Eregion lies on the same way"]),
 ["Lórinand","Men of the Vales of Anduin","reading","As in 3429"],["Men of the Vales of Anduin","Lórinand","reading","As in 3429"]
];
const SEATS={
 Arthedain:{men:{"amon-sul":3000},heroes:{"amon-sul":["Arveleg I"],fornost:["Araphor"]}},Cardolan:{heroes:{"tyrn-gorthad":["The Prince of Cardolan"]}},Angmar:{men:{"ar-88,-24":13500,"carn-dum":2000},heroes:{"carn-dum":["The Witch-king of Angmar"]}},
 Lindon:{heroes:{"home-20":["Círdan"]}},Imladris:{heroes:{rivendell:["Elrond","Glorfindel"]}},Gondor:{heroes:{osgiliath:["Valacar","Eldacar"]}}
};
const WAR={dir:__dirname,people:"TA1409",assumption:"The war of Angmar and Arnor, March T.A. 1409: land, people, towns and armies worked out in evs/ta1409; every people is fully mustered at home. Tolkien gives no army sizes",start:{year:1409,month:3,era:"T.A."},
 land:{map:"v63a_recovered_map.json",regions:"ta1409_political_map.json"},relations:RELATIONS,goodwill:GOODWILL,passage:PASSAGE,seats:SEATS,
 placement:"By the food of each town's land, as in 1693 (derived). Amon Sûl holds 3,000 instead of the 480 its share gives: a guess, for the frontier the two kingdoms \"held in force\"; its land feeds 5,000. The great host of 1409 already stands on the side of Arnor: 13,500 on the western slopes of the mountains and 2,000 at Carn Dûm, about what their land feeds, instead of 7,869 there and two thirds at Gundabad and beyond (a guess; Appendix B: \"The Witch-king of Angmar invades Arnor\"). The king of Arthedain is at Amon Sûl because he was slain there in 1409"};
const text=()=>O.text(WAR),build=()=>O.build(WAR);
module.exports={build,text,FILE};
if(require.main===module)fs.writeFileSync(FILE,text());

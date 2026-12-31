"use strict";
// Draft political map for a start in T.A. 1409, before the Witch-king's host comes over the border. It takes the regions
// of the 3429 map (la3429_map.cjs) and divides them where the Third Age did.
//   node evs/scripts/ta1409_map.cjs          writes evs/reference/ta1409_political_map.json
//   node evs/scripts/ta1409_map.cjs --check  fails if that file is out of date
const fs=require("node:fs"),path=require("node:path"),L=require("./la3429_map.cjs"),FILE=path.join(__dirname,"../reference/ta1409_political_map.json");
const PEOPLES={
 "Arthedain":{side:"free",colour:"#2f62a3"},"Cardolan":{side:"free",colour:"#6f9fd8"},"Lindon":{side:"free",colour:"#2e8f9a"},"Imladris":{side:"free",colour:"#6a5fb0"},"Lórinand":{side:"free",colour:"#8cc063"},
 "Angmar":{side:"sauron",colour:"#7c2230"},"Rhudaur":{side:"sauron",colour:"#c2453c"},"Mountain Orcs":{side:"sauron",colour:"#59343f"},"Dol Guldur":{side:"sauron",colour:"#a9603a"},
 "Gondor":{side:"neutral",colour:"#b9c3d6"},"Greenwood":{side:"neutral",colour:"#7fae8b"},"Khazad-dûm":{side:"neutral",colour:"#8d95a8"},"Blue Mountains Dwarves":{side:"neutral",colour:"#b9a9cc"},"Iron Hills":{side:"neutral",colour:"#b7b3bd"},"Northern Longbeards":{side:"neutral",colour:"#a39fae"},
 "Dunlendings":{side:"neutral",colour:"#d3bb94"},"Men of Eryn Vorn":{side:"neutral",colour:"#a9b58a"},"Drúedain":{side:"neutral",colour:"#c3c484"},"Forodwaith":{side:"neutral",colour:"#e3e6ea"},"Fangorn":{side:"neutral",colour:"#93ab6d"},
 "Men of the Vales of Anduin":{side:"neutral",colour:"#bfe0d3"},"Northmen of Rhovanion":{side:"neutral",colour:"#d5e6c0"},"Dorwinion":{side:"neutral",colour:"#ead98a"},"Men of Núrn":{side:"neutral",colour:"#d9cfc0"},
 "Near Harad":{side:"neutral",colour:"#e3b98a"},"Far Harad":{side:"neutral",colour:"#d9a878"},"Khand":{side:"neutral",colour:"#dba5b2"},"Rhûn":{side:"neutral",colour:"#cda48f"}
};
const A="The Lord of the Rings, Appendix A",B="The Lord of the Rings, Appendix B",UT="Unfinished Tales",PM="The Peoples of Middle-earth, Of Dwarves and Men",TG="; read through Tolkien Gateway";
// [region, name, holder, basis, thin, why, the 3429 region it is part of]. basis and thin as in la3429_map.cjs.
const SAME="As on the 3429 map";
const REGIONS=[
 ["lindon","Lindon west of the Lune","Lindon","source",0,"Círdan's land since Gil-galad fell. "+B+TG],
 ["harlindon","Harlindon","Lindon","source",1,"Lindon south of the gulf. That few Elves were left there is a reading: many had fallen or sailed."],
 ["blue-mountains","Northern Blue Mountains","Blue Mountains Dwarves","reading",0,SAME+"."],
 ["arthedain","Arthedain","Arthedain","source",0,"The North-west, and the land north of the East Road from the Brandywine to the Weather Hills. "+A+TG,"arnor"],
 ["shire","The empty land between the Brandywine and the Far Downs","Arthedain","source",1,"Once tilled for the king, long deserted when the Hobbits came in 1601. The Lord of the Rings, Prologue"+TG,"arnor"],
 ["cardolan","Cardolan","Cardolan","source",0,"South of the East Road, between the Brandywine and the Hoarwell and Greyflood. "+A+TG,"arnor"],
 ["rhudaur","Rhudaur","Rhudaur","source",0,"The North-east, between the Ettenmoors, the Weather Hills and the Misty Mountains, with the Angle. "+A+TG+". By 1409 a lord of the Hill-men in league with Angmar ruled it.","arnor"],
 ["eryn-vorn","Eryn Vorn","Men of Eryn Vorn","reading",1,"The natives who hid here in the Second Age. That their descendants still did in 1409 is a reading."],
 ["angmar","Angmar west of the mountains","Angmar","source",0,"In the far north beyond the Ettenmoors, on both sides of the Misty Mountains; Carn Dûm was its seat. "+A+TG],
 ["angmar-mountains","The northern Misty Mountains and Gundabad","Angmar","reading",0,"Angmar lay on both sides of the mountains ("+A+"), so the mountains between are read as its own, with Gundabad.","orc-mountains"],
 ["angmar-east","The upper Vales of Anduin","Angmar","source",1,"The Éothéod drove the last of Angmar's people from the east side of the mountains after 1975. "+A+TG+". How far south they lived is a reading.","vales"],
 ["orc-mountains","The Misty Mountains round the High Pass, and the Grey Mountains","Mountain Orcs","reading",0,"Orcs multiplied in the Misty Mountains about 1300 ("+B+"). That they obeyed no one is a reading."],
 ["east-grey-mountains","Eastern Grey Mountains","Northern Longbeards","guess",1,SAME+". The Dwarves gathered in the Grey Mountains in numbers only from 2210."],
 ["iron-hills","Iron Hills","Iron Hills","reading",0,SAME+"."],
 ["erebor","Erebor, the mountain","Iron Hills","reading",1,SAME+". Its city came only in 1999."],
 ["imladris","East of the Bruinen, down to the ridge of Hollin","Imladris","reading",1,"Elrond's valley, besieged about 1356. How far his land reached is a reading."],
 ["eregion","Eregion","Dunlendings","guess",1,SAME+": empty since 1697 of the Second Age."],
 ["dunland","Dunland","Dunlendings","source",0,SAME+". Some Stoors lived here too (The Lord of the Rings, Prologue)."],
 ["enedwaith","Enedwaith","Dunlendings","reading",1,SAME+"."],
 ["enedwaith-coast","Coast of Enedwaith","Drúedain","source",1,SAME+"."],
 ["druwaith-iaur","Drúwaith Iaur and Andrast","Drúedain","source",1,SAME+"."],
 ["druadan","Drúadan Forest","Drúedain","source",1,SAME+"."],
 ["gondor","Gondor","Gondor","source",0,"King Valacar's realm, near the height of its power. "+A+TG],
 ["mountain-men","Valleys of the White Mountains","Gondor","reading",0,"The Oathbreakers hid in the hills and died out (The Return of the King, The Passing of the Grey Company). That Gondor's people settled their valleys is a reading."],
 ["calenardhon","Calenardhon","Gondor","source",1,"Gondor reached north to the Celebrant and west to the Greyflood. "+A+TG],
 ["emyn-muil","Emyn Muil","Gondor","source",1,SAME+"."],
 ["harondor","Harondor","Gondor","source",1,"South to the river Harnen since 1050. "+A+TG],
 ["umbar","Umbar","Gondor","source",0,"Taken by Eärnil I in 933 and held until the Kin-strife. "+A+TG],
 ["gorgoroth","Gorgoroth and the gates of Mordor","Gondor","reading",1,"Desolate since Sauron fell. Gondor held the passes until the plague of 1636 ("+A+"). That the plain inside counts as Gondor's is a reading.","mordor"],
 ["nurn","Núrn","Men of Núrn","guess",1,"No text says who lived here between Sauron's fall and his return. A few Men who stayed on Sauron's old fields.","mordor"],
 ["khazad-dum","Central Misty Mountains","Khazad-dûm","reading",0,"Durin's folk held Khazad-dûm until 1981 ("+B+"). How much of the mountains round it is a reading."],
 ["lorinand","Lórinand","Lórinand","source",0,"Amroth's people. "+UT+TG],
 ["celebrant","Field of Celebrant","Lórinand","reading",1,SAME+"."],
 ["south-greenwood","Mirkwood south of the old Dwarf-road","Dol Guldur","reading",1,"An evil power built Dol Guldur about 1100, and the shadow spread over the south of the forest. "+B+TG+". How far it reached by 1409 is a reading."],
 ["greenwood","Greenwood north of the Dwarf-road","Greenwood","source",0,"Thranduil drew back before the shadow to the north-east of the forest. "+B+TG],
 ["vales","Vales of Anduin","Men of the Vales of Anduin","reading",1,SAME+"."],
 ["rhovanion","Rhovanion","Northmen of Rhovanion","source",1,"The kingdom of Vidugavia's house, between Mirkwood and the Celduin, friends of Gondor. "+A+TG+". The land south of it down to Mordor is a reading."],
 ["gardens","The Brown Lands","Northmen of Rhovanion","reading",1,"Burnt by Sauron at the end of the Second Age. Gondor had given the Northmen lands beyond the Anduin south of Greenwood ("+A+")."],
 ["fangorn","Fangorn","Fangorn","source",0,"Ents."],
 ["dorwinion","Dorwinion","Dorwinion","guess",0,SAME+"."],
 ["forodwaith","Forodwaith","Forodwaith","guess",1,SAME+"."],
 ["near-harad","Near Harad","Near Harad","reading",0,"Its kings did homage to Gondor from 1050 on. "+A+TG],
 ["far-harad","Far Harad","Far Harad","guess",0,SAME+"."],
 ["khand","Khand","Khand","guess",0,SAME+"."],
 ["rhun","Rhûn","Rhûn","reading",0,"The Easterlings, beaten by Gondor in 1248 ("+A+"). Borders are those of the 1693 game."]
];
const PARTS={arnor:["arthedain","shire","cardolan","rhudaur"],"orc-mountains":["angmar-mountains","orc-mountains"],vales:["angmar-east","vales"],mordor:["gorgoroth","nurn"]};
const SOURCED=[["lindon","arthedain"],["lindon","shire"],["arthedain","cardolan"],["shire","cardolan"],["arthedain","rhudaur"],["cardolan","rhudaur"],["rhudaur","imladris"],["rhudaur","angmar"],["cardolan","enedwaith"],["cardolan","enedwaith-coast"],["cardolan","dunland"],["cardolan","eregion"],["calenardhon","enedwaith"],["calenardhon","dunland"],["calenardhon","celebrant"],["druwaith-iaur","enedwaith"],["druwaith-iaur","enedwaith-coast"],["harondor","near-harad"],["greenwood","south-greenwood"]];
function regions(){
 const map=L.read("v63a_recovered_map.json"),{col}=L.rivers(L.read("v63a_recovered_hydrography.json")),at=new Map(L.hexes(JSON.parse(fs.readFileSync(L.FILE,"utf8"))).map(h=>[h.q+","+h.r,h.region]));
 const ROAD=41.5,WEATHER=68; // the East Road's row between the Brandywine and the Last Bridge, and the column just east of the Weather Hills
 const arnor=(q,row)=>{
  if(Math.abs(q-57)<=1&&row>=ROAD&&row<ROAD+1)return "arthedain"; // Bree, at the meeting of the roads
  const hoarwell=row<56.3?col("Mitheithel",row):null,brandywine=col("Baranduin",row);
  if(row<ROAD?q>WEATHER:hoarwell!==null&&q>hoarwell)return "rhudaur";
  if(row>=ROAD&&q>(brandywine??(row<ROAD+4?52:34)))return "cardolan";
  return row>=37&&row<48&&q>=40&&q<=(brandywine??52)?"shire":"arthedain"};
 const ids=map.cells.map(([q,r])=>{const id=at.get(q+","+r)??null,row=r+q/2;
  if(id==="arnor")return arnor(q,row);
  if(id==="orc-mountains")return row<31&&q<112?"angmar-mountains":id;
  if(id==="vales")return row<27?"angmar-east":id;
  if(id==="mordor")return row<86||q<130?"gorgoroth":"nurn";
  return id});
 return L.tidy(map,ids,["erebor"]);
}
function build(){
 const index=new Map(REGIONS.map((x,i)=>[x[0],i+1])),runs=[];
 for(const id of regions()){const n=id?index.get(id):0,last=runs.at(-1);if(last&&last[0]===n)last[1]++;else runs.push([n,1])}
 return {status:"DRAFT for review; the start that reads it is hidden from the player",date:"March T.A. 1409, before the invasion from Angmar",geometry:"cells of v63a_recovered_map.json, in their order",peoples:PEOPLES,
  regions:REGIONS.map(([id,name,holder,basis,thin,why])=>({id,name,holder,basis,thin:!!thin,why})),sourcedBorders:SOURCED,choices:{},runs};
}
// For render_la3429_map.cjs: [text, column, row, size, kind], kind r realm at war or its friends, n neutral people, p place.
const DRAWING={title:"The political map in T.A. 1409 (draft)",legend:["Arthedain, Cardolan and their friends","Angmar and its side","Everyone else"],labels:view=>[
 ["LINDON",16,30,25,"r"],["ARTHEDAIN",54,28.5,27,"r"],["CARDOLAN",58,50.5,25,"r"],["RHUDAUR",77,33.5,18,"r"],["ANGMAR",79,17.4,20,"r"],["ANGMAR",103,24,11,"r"],["IMLADRIS",92,46.3,13,"r"],["LÓRINAND",100.5,57.7,11,"r"],["DOL GULDUR",126,49,20,"r"],["MOUNTAIN ORCS",126,16,15,"r"],["Orcs",103,34,12,"r"],
 ["Greenwood",124,31,23,"n"],["Khazad-dûm",92.5,49.6,12,"n"],["Gondor",99,91,34,"n"],["Gondor",94,71,17,"n"],["Gondor",136,82.5,17,"n"],["Gondor",118,107,17,"n"],["Men of Núrn",150,92,22,"n"],["Blue Mts",23,17.5,13,"n"],["Dwarves",23,19.8,13,"n"],["Eryn Vorn",37,62.5,12,"n"],["Dunlendings",73.5,54.6,13,"n"],["Dunlendings",66,65,16,"n"],["Drúedain",59.5,80.6,17,"n"],["Men of",104.5,40.8,12,"n"],["the Vales",104.5,43,12,"n"],
 ["Fangorn",90.5,63.8,12,"n"],["Northmen of Rhovanion",147,36,18,"n"],["Northmen",140,65,17,"n"],["Iron Hills Dwarves",154,26.6,12,"n"],["Longbeards",140,21.9,11,"n"],["Dorwinion",157,53,18,"n"],["Forodwaith",60,10.8,18,"n"],["Near Harad",146,113,24,"n"],["Rhûn",view==="all"?198:174.8,view==="all"?48:34,view==="all"?40:17,"n"],
 ...(view==="all"?[["Khand",201,98,40,"n"],["Far Harad",150,140,32,"n"],["Gondor (Umbar)",96,142,18,"n"],["Forodwaith",185,12,26,"n"]]:[]),
 ["Grey Havens",30,41,0,"p"],["Annúminas (deserted)",49,33.5,7,"p"],["Fornost",59,32.5,-7,"p"],["Bree",57,41.5,-6,"p"],["Amon Sûl",67,40.5,0,"p"],["Tyrn Gorthad",56,44,4,"p"],["Tharbad",63,56.5,0,"p"],["Carn Dûm",73,13.5,0,"p"],["Gundabad",98,20,0,"p"],["Rivendell",91,40.5,0,"p"],["Dol Guldur",115,53.5,0,"p"],["Isengard",82,65,0,"p"],["Minas Anor",119,85.5,0,"p"],["Minas Ithil",126,84,0,"p"],["Pelargir",113,94.5,0,"p"],["Erebor",136.5,27,0,"p"],["Morannon",126,75,0,"p"],...(view==="all"?[["Umbar",104,137,0,"p"]]:[])]};
module.exports={build,FILE,PARTS,DRAWING,hexes:L.hexes,read:L.read};
if(require.main===module){
 const text=L.text(build());
 if(process.argv.includes("--check")){if(fs.readFileSync(FILE,"utf8")!==text)throw Error("ta1409_political_map.json is out of date");console.log("Up to date")}
 else{fs.writeFileSync(FILE,text);const n={};for(const h of L.hexes(build()))n[h.region]=(n[h.region]??0)+1;console.log("Wrote "+FILE,n)}
}

"use strict";
// Draft political map for a start in March S.A. 3429, before Sauron attacks Minas Ithil. Same hexes as the 1693 game.
// Each land hex belongs to one region; each region has a holder, so a border choice is one entry in "choices" and not a
// redrawn map. Nothing in the game reads this yet: towns, armies and the start itself come later.
//   node evs/scripts/la3429_map.cjs          writes evs/reference/la3429_political_map.json
//   node evs/scripts/la3429_map.cjs --check  fails if that file is out of date
const fs=require("node:fs"),path=require("node:path"),REF=path.join(__dirname,"../reference"),FILE=path.join(REF,"la3429_political_map.json");
const read=n=>JSON.parse(fs.readFileSync(path.join(REF,n),"utf8")),SQ=Math.sqrt(3);
// side: how the people stands to Sauron. colour: Sauron's side warm, his enemies cool, everyone else pale.
const PEOPLES={
 "Gondor":{side:"free",colour:"#2f62a3"},"Arnor":{side:"free",colour:"#6f9fd8"},"Lindon":{side:"free",colour:"#2e8f9a"},
 "Imladris":{side:"free",colour:"#6a5fb0"},"Greenwood":{side:"free",colour:"#2f7a4d"},"Lórinand":{side:"free",colour:"#8cc063"},
 "Khazad-dûm":{side:"free",colour:"#4b5a78"},
 "Mordor":{side:"sauron",colour:"#7c2230"},"Umbar":{side:"sauron",colour:"#c2453c"},"Near Harad":{side:"sauron",colour:"#dd8f3d"},
 "Far Harad":{side:"sauron",colour:"#c9762b"},"Khand":{side:"sauron",colour:"#c85f77"},"Rhûn":{side:"sauron",colour:"#a9603a"},
 "Mountain Orcs":{side:"sauron",colour:"#59343f"},
 "Dunlendings":{side:"neutral",colour:"#d3bb94"},"Men of the Mountains":{side:"neutral",colour:"#b79a72"},"Drúedain":{side:"neutral",colour:"#c3c484"},
 "Men of Eryn Vorn":{side:"neutral",colour:"#a9b58a"},"Hill-men of the North":{side:"neutral",colour:"#d9cfc0"},"Forodwaith":{side:"neutral",colour:"#e3e6ea"},
 "Men of the Vales of Anduin":{side:"neutral",colour:"#bfe0d3"},"Northmen of Rhovanion":{side:"neutral",colour:"#d5e6c0"},"Dorwinion":{side:"neutral",colour:"#ead98a"},
 "Fangorn":{side:"neutral",colour:"#93ab6d"},"Entwives":{side:"neutral",colour:"#dfe58f"},"Blue Mountains Dwarves":{side:"neutral",colour:"#b9a9cc"},
 "Iron Hills":{side:"neutral",colour:"#b7b3bd"},"Northern Longbeards":{side:"neutral",colour:"#a39fae"},"Harondor Men":{side:"neutral",colour:"#e6cfa6"}
};
const APP_A="The Lord of the Rings, Appendix A",UT="Unfinished Tales",PM="The Peoples of Middle-earth, Of Dwarves and Men",RP="The Silmarillion, Of the Rings of Power and the Third Age",TG="; read through Tolkien Gateway";
// basis: "source" a text says who holds it, "reading" the border or holder is drawn from a text that is less exact, "guess" no text.
// thin: few people live there.
const REGIONS=[
 ["lindon","Lindon west of the Lune","Lindon","source",0,"West of the Lune was Lindon. "+APP_A+TG],
 ["harlindon","Harlindon","Lindon","source",0,"Lindon south of the gulf. The text gives the Lune as Arnor's border; here, south of the river, the foot of the Blue Mountains is a reading."],
 ["blue-mountains","Northern Blue Mountains","Blue Mountains Dwarves","reading",0,"Dwarves still live in the Blue Mountains ("+APP_A+"). The outline is that of the 1693 game."],
 ["arnor","Arnor","Arnor","source",0,"Eriador from the Lune to the Greyflood and Loudwater. "+APP_A+TG+". The northern edge is a reading."],
 ["eryn-vorn","Eryn Vorn","Men of Eryn Vorn","source",1,"Natives of Minhiriath hid in Eryn Vorn after the forests were felled and burnt. "+UT+", Appendix D"+TG],
 ["angmar","Angmar, before the Witch-king","Hill-men of the North","guess",1,"No text says who lived here before T.A. 1300. Hill-men are first named in Rhudaur in the Third Age."],
 ["imladris","East of the Bruinen, down to the ridge of Hollin","Imladris","reading",1,"Rivendell lies east of the Loudwater, outside Arnor ("+APP_A+"). How far Elrond's land reached is a reading."],
 ["eregion","Eregion","Dunlendings","guess",1,"Laid waste in 1697 and its people gone ("+UT+"). No text says who lives there. The Dunlendings are the nearest people without a lord, across the Glanduin."],
 ["dunland","Dunland","Dunlendings","source",0,"Natives driven from the forests fled to the foothills later called Dunland. "+UT+", Appendix D"+TG],
 ["enedwaith","Enedwaith","Dunlendings","reading",1,"Belonged to neither Arnor nor Gondor ("+UT+", Appendix D). Dunlendings roaming its empty plains is a reading."],
 ["enedwaith-coast","Coast of Enedwaith","Drúedain","source",1,"Drúedain lived as fishers and fowlers in the marshes by the river mouths. "+UT+", Appendix D"+TG],
 ["druwaith-iaur","Drúwaith Iaur and Andrast","Drúedain","source",1,"Never settled by Númenóreans and not counted as part of Gondor. "+UT+", The Drúedain"+TG],
 ["druadan","Drúadan Forest","Drúedain","source",1,"Drúedain lived in the forest until the War of the Ring. The Lord of the Rings, The Ride of the Rohirrim"],
 ["mountain-men","Valleys of the White Mountains","Men of the Mountains","reading",0,"They swore to Isildur and broke their oath. How far their land reached is a reading. Kept apart from Gondor by Angus, 2026-12-24."],
 ["gondor","Gondor","Gondor","source",0,"The Isen was its western border ("+UT+"); Ithilien with Minas Ithil its eastern land ("+RP+")"+TG],
 ["calenardhon","Calenardhon","Gondor","reading",1,"Isengard was built by the Exiles on the north-western tip of Gondor ("+RP+"). The Limlight as northern border is a reading, from later texts."],
 ["emyn-muil","Emyn Muil","Gondor","source",1,"East of the Anduin only the Emyn Muil and the marshes made a true northern border"+TG+", Gondor"],
 ["harondor","Harondor","Harondor Men","guess",1,"Its own neutral people, chosen by Angus, 2026-12-24. Tolkien Gateway thinks Gondor probably won it only in the Third Age. No text says who lived there."],
 ["khazad-dum","Central Misty Mountains","Khazad-dûm","reading",0,"Durin's folk held Khazad-dûm; how much of the mountains around it is a reading."],
 ["orc-mountains","Northern Misty Mountains, Gundabad and Grey Mountains","Mountain Orcs","reading",0,"Orcs took Gundabad soon after 1697, held it long and infested the Grey Mountains ("+PM+")"+TG+". That they still held it in 3429 is a reading. The Orcs called after the Iron Hills in the 1693 game are counted here."],
 ["east-grey-mountains","Eastern Grey Mountains","Northern Longbeards","guess",1,"A last home for the Longbeards driven from Gundabad."],
 ["iron-hills","Iron Hills","Iron Hills","reading",0,"Dwarves of the Iron Hills ("+PM+"). The outline is that of the 1693 game."],
 ["erebor","Erebor, the mountain","Iron Hills","reading",1,"Erebor belonged to the Longbeards from at least the early Second Age ("+PM+")"+TG+". Its city came only in T.A. 1999. Giving it to the Iron Hills, the nearest Longbeards, is a reading."],
 ["lorinand","Lórinand","Lórinand","source",0,"Amdír's people between the mountains and the Great River. "+UT+TG],
 ["celebrant","Field of Celebrant","Lórinand","reading",1,"Between the Celebrant and the Limlight, next to the forest."],
 ["south-greenwood","Greenwood south of the Dwarf-road","Lórinand","reading",1,"Early in the age Lórinand \"extended into the forests on both sides of the Great River, including the region where afterwards was Dol Guldur\" ("+UT+", The History of Galadriel and Celeborn). Oropher held it later and had moved north by the end of the age. That Lórinand took it back is a reading, chosen by Angus, 2026-12-24."],
 ["greenwood","Greenwood north of the Dwarf-road","Greenwood","source",0,"Oropher's people lived north of the ancient Dwarf-road and west to the Anduin. "+UT+", The Disaster of the Gladden Fields, note 14"+TG],
 ["vales","Vales of Anduin","Men of the Vales of Anduin","reading",1,"Men of the old alliance with the Dwarves, reduced and scattered by war ("+PM+")"+TG],
 ["rhovanion","Rhovanion","Northmen of Rhovanion","reading",1,"The same Men, on the plains between Greenwood and the Celduin ("+PM+")"+TG+". Their hold on Dagorlad is a guess."],
 ["gardens","Gardens of the Entwives","Entwives","source",0,"Not ruined until Sauron burnt them against the allies' advance in this war. Letters, 144"+TG],
 ["fangorn","Fangorn","Fangorn","source",0,"Ents."],
 ["dorwinion","Dorwinion","Dorwinion","guess",0,"Carried over from the 1693 game."],
 ["forodwaith","Forodwaith","Forodwaith","guess",1,"Carried over from the 1693 game."],
 ["mordor","Mordor","Mordor","source",0,"Sauron's land, inside its mountains."],
 ["umbar","Umbar","Umbar","reading",0,"Stronghold of the King's Men, who served Sauron still ("+APP_A+"; "+RP+")"+TG+". The inland border is that of the 1693 game."],
 ["near-harad","Near Harad","Near Harad","reading",0,"Sauron gathered servants from the south ("+RP+"). Borders are those of the 1693 game."],
 ["far-harad","Far Harad","Far Harad","reading",0,"As Near Harad."],
 ["khand","Khand","Khand","guess",0,"Khand is first dated in the Third Age, so its side is a guess. Borders are those of the 1693 game."],
 ["rhun","Rhûn","Rhûn","reading",0,"Sauron ruled in the East ("+RP+"). Borders are those of the 1693 game."]
];
// Borders between two regions that a text gives; every other border is a reading or a guess.
const SOURCED=[["lindon","arnor"],["arnor","imladris"],["arnor","eregion"],["arnor","enedwaith"],["arnor","enedwaith-coast"],["arnor","dunland"],["imladris","eregion"],["eregion","dunland"],["eregion","enedwaith"],["eregion","khazad-dum"],
 ["calenardhon","enedwaith"],["calenardhon","dunland"],["druwaith-iaur","enedwaith"],["druwaith-iaur","enedwaith-coast"],["gondor","mordor"],["harondor","mordor"],["rhovanion","mordor"],["emyn-muil","gardens"],
 ["greenwood","south-greenwood"],["greenwood","vales"]];
// Regions whose holder is still open. The first is the one drawn, and the one in REGIONS.
const CHOICES={harondor:{region:"harondor",holders:["Harondor Men","Gondor"]}};
const EREBOR=["136,-41","137,-42"]; // the two mountain hexes
const ISLAND=["water","outside"];
// Where a river runs: col(name, row) gives the column it crosses a row at, rowOf(name, q) the row it crosses a column at;
// null where it does neither.
function rivers(hydro){
 const lines=n=>hydro.rivers.filter(r=>r[0]===n).map(r=>r[2].map(([x,y])=>[x/1.5,y/SQ]));
 const mean=a=>a.reduce((x,y)=>x+y,0)/a.length;
 const cross=(names,v,i)=>{const out=[];for(const n of [].concat(names))for(const l of lines(n))for(let k=1;k<l.length;k++){const a=l[k-1],b=l[k];if((a[i]-v)*(b[i]-v)<=0&&a[i]!==b[i])out.push(a[1-i]+(v-a[i])*(b[1-i]-a[1-i])/(b[i]-a[i]))}return out.length?mean(out):null};
 const memo=new Map(),at=(names,v,i)=>{const k=names+"|"+v+"|"+i;if(!memo.has(k))memo.set(k,cross(names,v,i));return memo.get(k)};
 const col=(names,row)=>at(names,row,1),rowOf=(names,q)=>at(names,q,0);
 return {col,rowOf};
}
// Rivers are in map units; a hex centre is at x=1.5q, y=sqrt(3)(r+q/2). "row" below is r+q/2, "q" the column.
function regions(map,hydro){
 const {col,rowOf}=rivers(hydro);
 // The Lune down to the gulf, then the east side of the Grey Havens and the foot of the mountains.
 const lune=row=>row<16.5?30:row<=37.4?col("Lune",row)??31:row<44?32.6:34;
 const greyflood=row=>row<56.3?col("Mitheithel",row):col("Gwathló",row)??48.5;
 const dwarfRoad=q=>40+(q-110)*.08; // Old Ford, south of the Carrock, to the bend of the Celduin
 const sea=map.cells.filter(c=>map.terrains[c[3]]==="water"&&c[0]<60),near=(q,r)=>sea.some(([a,b])=>(Math.abs(a-q)+Math.abs(b-r)+Math.abs(a+b-q-r))/2<=4);
 const dist=(a,b,c,d)=>(Math.abs(a-c)+Math.abs(b-d)+Math.abs(a+b-c-d))/2;
 const west=(q,row)=>{ // Eriador and Enedwaith, whoever held them in 1693
  if(row>=58.2&&q<=40.5)return "eryn-vorn";
  if(q>=66+(row-12)*.95&&row<26)return "angmar";
  const g=row<27.7?999:greyflood(row);
  if(row>=36.4&&row<49.2){const b=col("Bruinen",row);if(b!==null&&q>b)return "imladris"}
  if(row<49.2||(g!==null&&q<=g)||row<56.3&&q<=(g??0))return "arnor";
  const south=q>=64&&q<=83?rowOf("Glanduin",q):q>83?59.2:null;
  if(south!==null&&row<south)return row<51&&q>75?"imladris":"eregion";
  return q+(row-64)*.7>=71?"dunland":"enedwaith";
 };
 const ids=map.cells.map(([q,r,,t,,a])=>{
  if(ISLAND.includes(map.terrains[t]))return null;const was=map.names[a];if(!was)return null;
  const row=r+q/2;
  if(EREBOR.includes(q+","+r))return "erebor";
  if(dist(q,r,82,24)<=2&&was!=="Fangorn Ents")return "calenardhon"; // Isengard
  switch(was){
   case "Lindon":return q>lune(row)?"arnor":row<41.5||q<30&&row<43.5?"lindon":"harlindon";
   case "Blue Mountains Dwarves":return "blue-mountains";
   case "Native Eriador Men":case "Eregion":case "Mainland Numenoreans":return west(q,row);
   case "Men of Minhiriath and Enedwaith":{const x=west(q,row);return x==="enedwaith"&&near(q,r)?"enedwaith-coast":x}
   case "Druedain":return q<=78?"druwaith-iaur":q>=111?"druadan":"mountain-men";
   case "White Mountains and Calenardhon":return row<74?"dunland":"mountain-men";
   case "Native Men of the Southern Westlands":{
    if(row<71&&q<118){const an=col("Anduin",row);if(an!==null&&q>an)return row>=65.5?"emyn-muil":"gardens"}
    if(row<61.5&&q>=88&&q<=107){const l=rowOf("Limlight",q);if(l===null||row<l)return "celebrant"}
    if(q>=104&&row>95){const p=q<111.5?97.4:q>127.5?95.9:rowOf("Poros",q);if(row>p)return "harondor"}
    return row<77&&q<=105||row<72?"calenardhon":"gondor"}
   case "Longbeard Dwarves":
    if(q>=144)return "iron-hills";if(q>=130)return "east-grey-mountains";
    if(row<42.7)return "orc-mountains";return row>=60?"dunland":"khazad-dum";
   case "Northern Orcs":return "orc-mountains";
   case "Greenwood":return row<dwarfRoad(q)?"greenwood":"south-greenwood";
   case "Lorinand":return q>=108?"south-greenwood":"lorinand";
   case "Northmen":{if(q<116){const an=col("Anduin",row);return an!==null&&q>an&&row<dwarfRoad(q)?"greenwood":"vales"}return "rhovanion"}
   case "Entwives of the gardens and Dagorlad":return row>=65.5&&q<=121?"emyn-muil":"gardens";
   case "Mordor":return q<=126&&row>=79.5&&row<=88?"gondor":"mordor"; // Ithilien up to Minas Ithil
   case "Harad":return r+Math.floor(q/2)+(q%2+2)%2>=130?"far-harad":"near-harad"; // as in evs_opening_v63a.cjs
   case "Native coastal Men of future Umbar":return "umbar";
   case "Fangorn Ents":return "fangorn";case "Dorwinion":return "dorwinion";case "Forodwaith":return "forodwaith";case "Khand":return "khand";case "Rhun":return "rhun"}
  throw Error("No 3429 region for "+was)});
 return tidy(map,ids,["erebor"])
}
// A scrap of one or two hexes cut off by a river's bend goes to the region around it; islands stay.
function tidy(map,ids,keep){
 const pos=new Map(map.cells.map((c,i)=>[c[0]+","+c[1],i])),around=i=>[[1,0],[0,1],[-1,1],[-1,0],[0,-1],[1,-1]].map(([a,b])=>pos.get((map.cells[i][0]+a)+","+(map.cells[i][1]+b))).filter(j=>j!==undefined&&ids[j]);
 const seen=new Set();
 ids.forEach((id,i)=>{if(!id||seen.has(i))return;const part=[i];seen.add(i);for(const x of part)for(const j of around(x))if(ids[j]===id&&!seen.has(j)){seen.add(j);part.push(j)}
  if(part.length>2||keep.includes(id))return;const n={};for(const x of part)for(const j of around(x))if(ids[j]!==id)n[ids[j]]=(n[ids[j]]??0)+1;const best=Object.entries(n).sort((a,b)=>b[1]-a[1])[0];if(best)for(const x of part)ids[x]=best[0]});
 return ids
}
function build(){
 const map=read("v63a_recovered_map.json"),ids=regions(map,read("v63a_recovered_hydrography.json")),index=new Map(REGIONS.map((x,i)=>[x[0],i+1])),runs=[];
 for(const id of ids){const n=id?index.get(id):0,last=runs.at(-1);if(last&&last[0]===n)last[1]++;else runs.push([n,1])}
 return {status:"DRAFT for review; not read by the game",date:"March S.A. 3429, before the attack on Minas Ithil",geometry:"cells of v63a_recovered_map.json, in their order",peoples:PEOPLES,
  regions:REGIONS.map(([id,name,holder,basis,thin,why])=>({id,name,holder,basis,thin:!!thin,why})),sourcedBorders:SOURCED,choices:CHOICES,runs}
}
// The region index is 1-based in "runs"; 0 is sea or off the map. Returns [{q,r,region,holder}] for every land hex.
function hexes(data,picks={}){
 const map=read("v63a_recovered_map.json"),holder=new Map(data.regions.map(x=>[x.id,x.holder]));
 for(const [k,v] of Object.entries(picks)){const c=data.choices[k];if(!c||!c.holders.includes(v))throw Error("Unknown choice "+k+": "+v);holder.set(c.region,v)}
 const out=[];let i=0;for(const [n,count] of data.runs)for(let k=0;k<count;k++,i++)if(n){const x=data.regions[n-1],[q,r]=map.cells[i];out.push({q,r,region:x.id,holder:holder.get(x.id)})}
 if(i!==map.cells.length)throw Error("Map and regions differ in length");return out
}
const text=data=>JSON.stringify(data,null,1).replace(/\[\s+(\d+),\s+(\d+)\s+\]/g,"[$1,$2]").replace(/(\[\d+,\d+\],)\s+(?=\[)/g,"$1")+"\n";
module.exports={build,hexes,read,rivers,tidy,text,FILE};
if(require.main===module){
 const now=text(build());
 if(process.argv.includes("--check")){if(fs.readFileSync(FILE,"utf8")!==now)throw Error("la3429_political_map.json is out of date");console.log("Up to date")}
 else{fs.writeFileSync(FILE,now);console.log("Wrote "+FILE)}
}

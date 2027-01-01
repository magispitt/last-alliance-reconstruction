"use strict";
// Towns, fortresses and depots of March 3429, in the form lb/opening_data.cjs reads: {id, name, owner, hex, fort, production}.
// Every town and depot gives the food of the land nearest to it. A stock and room are left out on purpose: the opening
// works them out from the soldiers who stand there.
//
// Where they are: the towns Tolkien's texts name; for a people that is the same in both wars, its places in the 1693
// game, and nothing more. The peoples whose land is new get as few more as their armies need to
// cross it: an army carries 60 days of food, so every settled hex has to lie within a month's march of a town or depot,
// there and back.
const fs=require("node:fs"),path=require("node:path"),zlib=require("node:zlib"),M=require("../scripts/la3429_map.cjs");
const FILE=path.join(__dirname,"places.json"),read=f=>JSON.parse(fs.readFileSync(path.join(__dirname,f),"utf8"));
const MOVE=30,COST={open:2,forest:3,hills:3,wetland:4,mountain:6,tundra:3,desolation:4,desert:4},SLIVER=8; // the march and terrain rules of the 1693 opening; a corner of fewer settled hexes gets no depot
const TG="https://tolkiengateway.net/wiki/";
// [id, name, owner, hex, fort, mark, source, reason]
const TOWNS=[
 ["osgiliath","Osgiliath","Gondor","122,23",1,"source","The Silmarillion, Of the Rings of Power and the Third Age; "+TG+"Osgiliath","Chief city, founded with the realm in 3320; Anárion held it against Sauron from 3429"],
 ["minas-ithil","Minas Ithil","Gondor","126,21",1,"source","The Lord of the Rings, Appendix B, 3320 and 3429; "+TG+"Minas_Morgul","Isildur's fortress; Sauron takes it in 3429"],
 ["minas-anor","Minas Anor","Gondor","119,26",1,"source","The Lord of the Rings, Appendix B, 3320; "+TG+"Minas_Tirith","Anárion's fortress"],
 ["pelargir","Pelargir","Gondor","113,38",0,"source","The Lord of the Rings, Appendix B, 2350; "+TG+"Pelargir","Chief haven of the Faithful"],
 ["angrenost","Angrenost","Gondor","82,24",1,"source","The Silmarillion, Of the Rings of Power and the Third Age; "+TG+"Isengard","Built by the Exiles on Gondor's north-western border"],
 ["aglarond","Aglarond","Gondor","82,31",1,"guess","The Lord of the Rings, Helm's Deep; "+TG+"Hornburg","Built by the sea-kings in the days of Gondor's glory; no text gives the year. Placed here because this corner needs a depot anyway"],
 ["belfalas","Stronghold of Belfalas","Gondor","88,51",1,"source","Unfinished Tales, Cirion and Eorl; "+TG+"Dol_Amroth","A family of the Faithful had a stronghold here before the Downfall. The name Dol Amroth is later"],
 ["annuminas","Annúminas","Arnor","47,11",0,"source","The Lord of the Rings, Appendix A; "+TG+"Annúminas","Elendil's city by Lake Nenuial. Its place on the southern shore is a reading of the map"],
 ["fornost","Fornost","Arnor","59,3",1,"derived",TG+"Fornost","Fortress of the north. The year is not known; probably founded with the realm in 3320"],
 ["amon-sul","Amon Sûl","Arnor","67,7",1,"source","The Lord of the Rings, A Knife in the Dark; "+TG+"Amon_Sûl","Elendil's tower, which held a palantír"],
 ["tharbad","Tharbad","Arnor","63,25",1,"source","Unfinished Tales, Appendix D, The Port of Lond Daer; "+TG+"Tharbad","A fort on both banks guarded the bridge, soon after the realms were founded"],
 ["bree","Bree","Arnor","57,13",0,"source","The Lord of the Rings, Prologue and At the Sign of the Prancing Pony; "+TG+"Bree","Older than Arnor"],
 ["rivendell","Imladris","Imladris","91,-5",1,"source","The Lord of the Rings, Appendix B, 1697; "+TG+"Rivendell","Elrond's refuge, which withstood a siege in the war of 1693"],
 ["umbar","Umbar","Umbar","104,85",1,"source","The Lord of the Rings, Appendix B, 2280; "+TG+"Umbar","Great fortress and haven of Númenor"],
 ["gundabad","Gundabad","Mountain Orcs","98,-29",1,"source","The Peoples of Middle-earth, Of Dwarves and Men; "+TG+"First_Sack_of_Gundabad","Taken by Orcs soon after 1697; that they still held it in 3429 is a reading"],
 ["home-28","Barad-dûr","Mordor","135,13",1,"source","The Lord of the Rings, Appendix B, 1600; "+TG+"Barad-dûr","On the spur of the Ered Lithui in Gorgoroth, beside Mount Doom, where the map marks it. Openings before v3 had it at 151,4, the 1693 home of the eastern Ered Lithui, about 190 miles too far east"]];
const SAME=["Lindon","Khazad-dûm","Mordor","Near Harad","Far Harad","Rhûn","Khand","Dorwinion","Iron Hills","Blue Mountains Dwarves","Mountain Orcs","Greenwood"]; // keep their 1693 places
const NONE=["Entwives","Fangorn","Forodwaith"]; // peoples without towns in the 1693 game
const NAMES={"home-20":"Mithlond","home-18":"Khazad-dûm","home-27":"Morannon"}; // what stands on or beside these 1693 places
const TAKEN=["home-10","p02d-dol-guldur"]; // the Greenwood's southern places, now Lórinand's
// The 1693 place that was called Barad-dûr is a plain town here, and the Dark Tower does the work of the two depots beside it.
const RENAMED={"home-28":"la-151,4"},REPLACED=["p02c-133,13","p02c-136,14"];
function ground(){
 const map=M.read("v63a_recovered_map.json"),land=JSON.parse(fs.readFileSync(M.FILE,"utf8")),of=new Map(M.hexes(land,{harondor:"Harondor Men"}).map(x=>[x.q+","+x.r,x])),shut=new Set(map.blocked.flatMap(([a,b,c,d])=>[a+","+b+"|"+c+","+d,c+","+d+"|"+a+","+b])),cells=new Map();
 for(const [q,r,,t,shown] of map.cells){const id=q+","+r,x=of.get(id),terrain=map.terrains[t]==="review"?map.terrains[shown]:map.terrains[t];if(x)cells.set(id,{id,q,r,owner:x.holder,region:x.region,terrain,cost:COST[terrain]??null,p:0,v:0})}
 for(const c of cells.values())c.near=[[1,0],[0,1],[-1,1],[-1,0],[0,-1],[1,-1]].map(([a,b])=>cells.get((c.q+a)+","+(c.r+b))).filter(n=>n&&n.owner===c.owner&&n.cost&&c.cost&&!shut.has(c.id+"|"+n.id));
 // Each hex keeps its share of its region's output, at the region's 3429 level.
 const people=read("people.json"),level=new Map(people.regions.map(r=>[r.id,r.scenarioValues.middle.outputTgve/r.baseline.outputTgve])),lines=zlib.gunzipSync(fs.readFileSync(path.join(__dirname,"../runs/p01r/reconciled/cohort-hex-register.csv.gz"))).toString("utf8").trimEnd().split("\n").map(l=>JSON.parse("["+l.trim()+"]")),head=lines.shift();
 for(const l of lines){const c=cells.get(l[head.indexOf("hex")]);c.v+=+l[head.indexOf("value_tgve")]*level.get(c.region)}
 return {cells,people};
}
// The land an army reaches from a hex within a month, and can return from within another.
function reach(from){
 const best=new Map([[from.id,[0,0]]]);let edge=[from];
 while(edge.length){const next=new Set();for(const c of edge){const [out,back]=best.get(c.id);for(const x of c.near){const o=out+x.cost,b=back+c.cost,had=best.get(x.id);if(o>MOVE||b>MOVE||had&&had[0]+had[1]<=o+b)continue;best.set(x.id,[o,b]);next.add(x)}}edge=[...next]}
 return best;
}
// The nearest place of every hex, by the march there and back.
function nearest(places,cells){
 const best=new Map(),todo=[];for(const p of places){best.set(p.hex,[0,p]);todo.push([0,p.hex])}
 while(todo.length){let i=0;for(let k=1;k<todo.length;k++)if(todo[k][0]<todo[i][0])i=k;const [d,id]=todo.splice(i,1)[0];if(best.get(id)[0]!==d)continue;const c=cells.get(id);for(const x of c.near){const e=d+x.cost+c.cost;if(!best.has(x.id)||best.get(x.id)[0]>e){best.set(x.id,[e,best.get(id)[1]]);todo.push([e,x.id])}}}
 return best;
}
function build(){
 const {cells,people}=ground(),old=read("sites_1693.json"),places=[],unreached=[],lost=[];
 for(const [id,name,owner,hex,fort,mark,source,reason] of TOWNS)places.push({id,name,owner,hex,fort,mark,source,reason});
 for(const d of old){const c=cells.get(d.hex);if(!c||REPLACED.includes(d.id)||places.some(p=>p.hex===d.hex))continue;const same=[...SAME,"Lórinand"].includes(c.owner)&&(d.owner===c.owner||c.owner==="Mountain Orcs"&&/Orcs$/.test(d.owner));if(same||TAKEN.includes(d.id))places.push({id:RENAMED[d.id]??d.id,...(NAMES[d.id]?{name:NAMES[d.id]}:{}),owner:c.owner,hex:d.hex,fort:RENAMED[d.id]?0:d.fort,mark:"derived",source:"evs/la3429/sites_1693.json",reason:"Its place in the 1693 game"})}
 for(const {people:owner} of people.peoples){if(NONE.includes(owner))continue;
  const own=[...cells.values()].filter(c=>c.owner===owner&&c.cost),settled=new Set(own.filter(c=>c.v).map(c=>c.id)),mine=()=>places.filter(p=>p.owner===owner),seen=new Set(mine().flatMap(p=>[...reach(cells.get(p.hex)).keys()])),fields=SAME.includes(owner)?[]:own.map(c=>[c,[...reach(c).keys()].filter(id=>settled.has(id))]);
  for(;;){let top=null,most=mine().length?SLIVER-1:0;for(const [c,r] of fields){const gain=r.reduce((n,id)=>n+(seen.has(id)?0:1),0);if(gain>most||gain===most&&top&&c.v>top[0].v){top=[c,r];most=gain}}
   if(!top)break;for(const id of top[1])seen.add(id);places.push({id:"la-"+top[0].id,owner,hex:top[0].id,fort:0,mark:"guess",source:"none",reason:"Needed to cross "+most+" more settled hexes of its land"})}
  // Taking away what later picks made needless keeps the number down.
  for(const p of mine().filter(p=>p.mark==="guess")){const rest=new Set(mine().filter(x=>x!==p).flatMap(x=>[...reach(cells.get(x.hex)).keys()]));if(mine().length>1&&own.filter(c=>settled.has(c.id)&&!rest.has(c.id)&&seen.has(c.id)).length===0)places.splice(places.indexOf(p),1)}
  if(!SAME.includes(owner))unreached.push(...own.filter(c=>settled.has(c.id)&&!seen.has(c.id)).map(c=>c.id));
  const at=nearest(mine(),cells),sum=new Map();for(const c of cells.values())if(c.owner===owner){const p=at.get(c.id)?.[1];if(p)sum.set(p,(sum.get(p)??0)+c.v);else if(c.v)lost.push([owner,c.v])}
  for(const p of mine())p.production=Math.floor(Math.floor((sum.get(p)??0)*0.0225/0.00085+1e-6)/12);
 }
 const gone={};for(const [o,v] of lost)gone[o]=(gone[o]??0)+v;
 return {schema:"LA3429-places-v1",status:"Working data for the 3429 start; the game does not read it yet",rules:{monthMarch:MOVE,terrain:COST,sliver:SLIVER},places:places.sort((a,b)=>a.owner.localeCompare(b.owner)||a.id.localeCompare(b.id)),beyondAMonth:unreached,outputWithoutPlaceTgve:Object.fromEntries(Object.entries(gone).map(([k,v])=>[k,Math.round(v)]))};
}
const text=()=>{const {places,...rest}=build();return JSON.stringify(rest,null,1).replace(/\n\}$/,",\n \"places\": [\n"+places.map(p=>"  "+JSON.stringify(p)).join(",\n")+"\n ]\n}\n")};
module.exports={build,text,FILE,ground,reach,TOWNS,SLIVER};
if(require.main===module){fs.writeFileSync(FILE,text());const b=build(),n={};for(const p of b.places)(n[p.owner]??=[]).push((p.name??p.id)+(p.fort?"*":"")+" "+p.production);for(const [k,v] of Object.entries(n))console.log(k,v.length,v.join("; "));console.log("beyond a month:",b.beyondAMonth.length,"without place:",b.outputWithoutPlaceTgve)}

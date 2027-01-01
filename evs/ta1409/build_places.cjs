"use strict";
// Towns, fortresses and depots of T.A. 1409, by the method of la3429/build_places.cjs: the towns a text names, the 1693
// places of peoples whose land is the same, and as few depots more as an army needs to cross the rest.
const fs=require("node:fs"),path=require("node:path"),P=require("../la3429/build_places.cjs"),M=require("../scripts/ta1409_map.cjs");
const FILE=path.join(__dirname,"places.json"),TG="https://tolkiengateway.net/wiki/",A="The Lord of the Rings, Appendix A";
const kept=new Map(P.TOWNS.map(t=>[t[0],t])),same=(id,owner,reason)=>{const [,name,own,hex,fort,mark,source,why]=kept.get(id);return [id,name,owner??own,hex,fort,mark,source,reason??why]};
const TOWNS=[
 same("fornost","Arthedain","The kings' seat since before 861; Araphor held it in 1409"),same("bree","Arthedain"),
 ["amon-sul","Amon Sûl","Arthedain","67,7",1,"source",A+"; "+TG+"Amon_Sûl","The tower on Weathertop with the chief palantír of the North; surrounded and burnt in 1409"],
 ["tyrn-gorthad","Tyrn Gorthad","Cardolan","56,16",1,"source",A+"; "+TG+"Barrow-downs","The Barrow-downs, where the Dúnedain of Cardolan held out in 1409. That it had walls is a reading"],
 same("tharbad","Cardolan","Fort and bridge on the North-South Road; a garrison of both kingdoms' soldiers until the plague of 1636 (Unfinished Tales)"),
 ["rhudaur-towers","Towers in the Trollshaws","Rhudaur","84,-2",1,"source","The Lord of the Rings, Flight to the Ford; "+TG+"Trollshaws","Old towers with an evil look, built by Men who \"fell under the shadow of Angmar\". The place on the map is a reading, and no text names a chief town of Rhudaur"],
 ["carn-dum","Carn Dûm","Angmar","73,-23",1,"source","The Lord of the Rings, Fog on the Barrow-downs; "+TG+"Carn_Dûm","Seat of the Witch-king"],
 same("gundabad","Angmar","Orcs held it, and Angmar lay on both sides of the mountains; that it obeyed the Witch-king is a reading"),
 same("rivendell",null,"Elrond's refuge, which held out against Angmar about 1356"),
 ["dol-guldur","Dol Guldur","Dol Guldur","115,-4",1,"source","The Lord of the Rings, Appendix B; "+TG+"Dol_Guldur","Built about 1100"],
 ...["osgiliath","minas-ithil","minas-anor","pelargir","angrenost","aglarond","belfalas"].map(id=>same(id)),same("umbar","Gondor","Gondor's great fortress and haven since 933 ("+A+")"),
 ["morannon","Towers of the Teeth","Gondor","126,13",1,"source","The Lord of the Rings, The Black Gate is Closed; "+TG+"Towers_of_the_Teeth","Built by Gondor after Sauron's fall to watch his land"]
].map(t=>{t[5]=t[5]==="reading"?"guess":t[5];return t});
const SAME=["Lindon","Khazad-dûm","Near Harad","Far Harad","Rhûn","Khand","Dorwinion","Iron Hills","Blue Mountains Dwarves","Greenwood","Mountain Orcs"];
const WAR={land:M.FILE,picks:{},people:()=>JSON.parse(fs.readFileSync(path.join(__dirname,"people.json"),"utf8")),towns:TOWNS,same:SAME,none:["Fangorn","Forodwaith"],names:{"home-20":"Mithlond","home-18":"Khazad-dûm"},prefix:"ar-",
 keeps:(d,owner)=>[...SAME,"Lórinand"].includes(owner)&&(d.owner===owner||owner==="Mountain Orcs"&&/Orcs$/.test(d.owner)),schema:"TA1409-places-v1",status:"Working data for the T.A. 1409 start, which is hidden from the player"};
const text=()=>P.text(WAR),build=()=>P.build(WAR),ground=()=>P.ground(WAR);
module.exports={build,text,ground,reach:P.reach,FILE};
if(require.main===module){fs.writeFileSync(FILE,text());const b=build(),n={};for(const p of b.places)(n[p.owner]??=[]).push((p.name??p.id)+(p.fort?"*":"")+" "+p.production);for(const [k,v] of Object.entries(n))console.log(k,v.length,v.join("; "));console.log(b.places.length,"beyond a month:",b.beyondAMonth.length,"without place:",b.outputWithoutPlaceTgve)}

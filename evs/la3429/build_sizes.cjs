"use strict";
// How many soldiers each people can send in March 3429, from people.json. Every resident is counted for one people:
// a realm of Men musters the Men on its own land, while Elves, Orcs and Haradrim who live on another's land serve their
// own people, as in the 1693 game. Peoples that are the same in both wars keep their 1693 size.
const fs=require("node:fs"),path=require("node:path");
const MEN=0.0081,ELVES=0.058,FILE=path.join(__dirname,"army_sizes.json");
const OWN=["Lindon","Greenwood","Lorinand","Mordor","Harad","Dorwinion"]; // source peoples who serve their own people wherever they live
const old=[["Lindon",89698],["Khazad-dûm",5577],["Mordor",152202],["Harad",99154],["Rhûn",186344],["Khand",119908],["Dorwinion",25484],["Iron Hills",5784],["Northern Longbeards",5642],["Blue Mountains Dwarves",4081],["Mountain Orcs",10897]];
// Whose Elves (and Men) make up Imladris and Lórinand in the middle scenario, for their troop mixes (build_armies.cjs).
function elves(p){
 const r=id=>p.regions.find(x=>x.id===id),group=(x,g)=>x.baseline.sourceGroups.find(y=>y.group===g)?.residents??0,south=r("south-greenwood"),im=r("imladris").ethnicity;
 const refugees=p.demographicLedgers.middle.filter(e=>e.to==="lorinand"&&["eregion","imladris"].includes(e.from)).reduce((n,e)=>n+e.residentsMicro/1e6,0);
 return {Imladris:{elves:im.elves.middle,men:im.men.middle},"Lórinand":{own:group(r("lorinand"),"Lorinand")+group(r("celebrant"),"Lorinand"),refugees,south:group(south,"Greenwood")*south.scenarioValues.middle.residents/south.baseline.residents}};
}
function build(p=JSON.parse(fs.readFileSync(path.join(__dirname,"people.json")))){
 const region=id=>p.regions.find(r=>r.id===id),group=(r,g)=>r.baseline.sourceGroups.find(x=>x.group===g)?.residents??0;
 const left=(r,k)=>r.scenarioValues[k].residents/r.baseline.residents,keys=["low","middle","high"],three=f=>Object.fromEntries(keys.map(k=>[k,Math.round(f(k))]));
 const rows=[],add=(people,f,share,reason)=>{const residents=three(f);rows.push({people,residents,share,soldiers:three(k=>residents[k]*share),mark:"derived",reason})};
 const men=people=>k=>p.regions.filter(r=>r.people===people).reduce((n,r)=>n+r.scenarioValues[k].residents-OWN.reduce((m,g)=>m+group(r,g),0)*left(r,k),0);
 for(const x of ["Gondor","Arnor","Harondor Men","Men of the Mountains","Dunlendings","Men of Eryn Vorn","Hill-men of the North","Drúedain","Men of the Vales of Anduin","Northmen of Rhovanion"])add(x,men(x),MEN,"Men on its own land");
 // Umbar's own people, those who live on Far Harad's land too: Harad's army already counts everyone of Harad.
 add("Umbar",k=>["umbar","far-harad"].reduce((n,id)=>n+group(region(id),"Native coastal Men of future Umbar")*left(region(id),k),0),MEN,"People of Umbar, wherever they live; the Haradrim on its land are in Harad's army");
 // Elves. The Greenwood keeps the Elves of its north and those who moved there; Lórinand has the south, its own and refugees.
 const flow=(k,from,to)=>p.demographicLedgers[k].filter(e=>e.to===to&&(from===undefined||e.from===from)).reduce((n,e)=>n+e.residentsMicro/1e6,0);
 const south=region("south-greenwood");
 add("Greenwood",k=>group(region("greenwood"),"Greenwood")+flow(k,"south-greenwood","greenwood"),ELVES,"Elves of the northern forest and those who moved there with Oropher");
 add("Lórinand",k=>group(region("lorinand"),"Lorinand")+group(region("celebrant"),"Lorinand")+flow(k,undefined,"lorinand")+group(south,"Greenwood")*left(south,k),ELVES,"Its own Elves, those left in the southern forest and the refugees of Eregion");
 const im=region("imladris").ethnicity,elves=three(k=>im.elves[k]),mortals=three(k=>im.men[k]);
 rows.push({people:"Imladris",residents:three(k=>im.elves[k]+im.men[k]),share:null,soldiers:three(k=>im.elves[k]*ELVES+im.men[k]*MEN),of:{elves,men:mortals},mark:"guess",reason:"Refugees of Eregion with Elrond, and the Men of the valley"});
 for(const [people,n] of old)rows.push({people,soldiers:{low:n,middle:n,high:n},mark:"derived",reason:"Same as in the 1693 game"});
 return {schema:"LA3429-army-sizes-v1",status:"Working sizes: the middle column. Angus chose LA1's sizes provisionally on 2026-12-25",shares:{men:MEN,elves:ELVES},peoples:rows};
}
const text=()=>JSON.stringify(build(),null,1)+"\n";
module.exports={build,elves,MEN,ELVES,text,FILE};
if(require.main===module){fs.writeFileSync(FILE,text());for(const r of build().peoples)console.log(r.people,r.residents?.middle??"",r.soldiers.low,r.soldiers.middle,r.soldiers.high)}

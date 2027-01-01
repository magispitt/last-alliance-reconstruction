"use strict";
// People and food of T.A. 1409, by region of ta1409_political_map.json. Every region starts from the project's register
// of people by hex at its 3429 level (la3429/people.json, middle) and changes only where LEVEL says why. low, middle and
// high belong together: they are three readings of the same evidence.
const fs=require("node:fs"),path=require("node:path"),zlib=require("node:zlib"),M=require("../scripts/ta1409_map.cjs"),{sp}=require("../la3429/build_people.cjs");
// Which of the three columns the game uses where it is not the middle: a choice for Angus, 1 January 2027. The appendices
// give Angmar a host that overran two kingdoms; its high number is the upper end of the Highlands of 1755.
const USE={Angmar:"high",Rhudaur:"high"};
const FILE=path.join(__dirname,"people.json"),KEYS=["low","middle","high"],HEX_KM2=323,WIKI="https://en.wikipedia.org/wiki/";
const EVIDENCE={
 britain:{mark:"derived",source:WIKI+"Anglo-Saxon_settlement_of_Britain (read directly): 2 to 4 million people in the fourth century, \"possibly declining to 1 million\"",reason:"A realm that broke up into smaller kingdoms and lived with war for centuries, as Arnor did after 861. Its people dwindled (The Lord of the Rings, Appendix A), but no text says by how much. 1 of 4, 1 of 3 and 1 of 2 million are left."},
 highlands:{mark:"derived",source:"Barry A. Vann, Glasgow thesis, p. 89, as in la3429/population_plan.cjs: 0 to 19 people a square mile in the Highlands in 1755; Durness 1801, 1,208 people on 570 km²",reason:"A poor, cold mountain land that could still raise armies. Low is Durness, middle half of 19 a square mile, high all of it. For Angmar and for Rhudaur, where the Dúnedain were few and the Hill-men ruled. The register has 1.7 people a km² in Angmar, from before the Witch-king filled the land with Men and Orcs."},
 empty:{mark:"derived",source:"Iceland, about 50,000 people on 103,000 km², as in la3429/population_plan.cjs; Norway about 1300, 350,000 on 350,000 km² ("+WIKI+"Black_Death_in_Norway, after Benedictow 2004); Durness 1801",reason:"Land that a text calls deserted, desolate or shunned."},
 growth:{mark:"derived",source:"la3429/population_plan.cjs, core: England 1086 to 1541 (Broadberry et al.)",reason:"Gondor near its height. The register is already a full medieval population, so the middle stays there; low and high are the 3429 range."},
 carry:{mark:"guess",source:"la3429/people.json",reason:"No text gives a reason to change it, so it keeps its 3429 level."}
};
const DURNESS=1208/570,HIGHLAND=19/2.58998811,ICELAND=50000/103000,NORWAY=1,share=(a,b,c)=>({times:[a,b,c]}),people=(a,b,c)=>({perKm2:[a,b,c]}),atMost=(a,b,c)=>({cap:[a,b,c]});
const LEVEL={
 arthedain:["britain",share(1/4,1/3,1/2)],cardolan:["britain",share(1/4,1/3,1/2)],rhudaur:["highlands",people(DURNESS,HIGHLAND/2,HIGHLAND)],
 shire:["empty",atMost(ICELAND,ICELAND,NORWAY)],
 angmar:["highlands",people(DURNESS,HIGHLAND/2,HIGHLAND)],"angmar-mountains":["highlands",people(DURNESS,HIGHLAND/2,HIGHLAND)],"angmar-east":["highlands",people(DURNESS,HIGHLAND/2,HIGHLAND)],
 "south-greenwood":["empty",atMost(ICELAND,NORWAY,DURNESS)],gorgoroth:["empty",atMost(ICELAND,ICELAND,NORWAY)],nurn:["empty",atMost(ICELAND,NORWAY,DURNESS)],
 ...Object.fromEntries(["gondor","mountain-men","umbar","calenardhon","harondor"].map(id=>[id,["growth",share(2.83/4.81,1,2.83/1.90)]]))
};
function build(){
 const data=JSON.parse(fs.readFileSync(M.FILE,"utf8")),old=JSON.parse(fs.readFileSync(path.join(__dirname,"../la3429/people.json"),"utf8")),was=new Map(old.regions.flatMap(r=>r.hexes.map(h=>[h,r]))),at=new Map(M.hexes(data).map(h=>[h.q+","+h.r,h.region]));
 const regions=new Map(data.regions.map(r=>[r.id,{id:r.id,name:r.name,people:r.holder,hexCount:0,base:{p:0,v:0},p:0,v:0,groups:{}}]));for(const id of at.values())regions.get(id).hexCount++;
 const lines=zlib.gunzipSync(fs.readFileSync(path.join(__dirname,"../runs/p01r/reconciled/cohort-hex-register.csv.gz"))).toString("utf8").trimEnd().split("\n").map(l=>JSON.parse("["+l.trim()+"]")),head=lines.shift(),ix=k=>head.indexOf(k);
 for(const l of lines){const hex=l[ix("hex")],r=regions.get(at.get(hex)),o=was.get(hex),k=o.scenarioValues.middle.residents/o.baseline.residents,p=+l[ix("population")],v=+l[ix("value_tgve")];r.base.p+=p;r.base.v+=v;r.p+=p*k;r.v+=v*k;const g=l[ix("source_group")];r.groups[g]=(r.groups[g]??0)+p*k}
 const row=(p,v)=>({residents:Math.round(p),outputTgve:Math.round(v*1000)/1000,monthlySupplyPoints:sp(Math.round(v*1e6)).monthly});
 const out=[...regions.values()].map(r=>{const [why,rule]=LEVEL[r.id]??["carry",share(1,1,1)],km2=r.hexCount*HEX_KM2,k=KEYS.map((_,i)=>rule.times?rule.times[i]:rule.perKm2?rule.perKm2[i]*km2/r.p:Math.min(1,rule.cap[i]*km2/r.p));
  return {id:r.id,name:r.name,people:r.people,...(USE[r.people]?{use:USE[r.people]}:{}),hexCount:r.hexCount,baseline:{residents:Math.round(r.base.p),outputTgve:r.base.v},level3429:Object.fromEntries(Object.entries(r.groups).filter(([,n])=>n>=.5).sort((a,b)=>b[1]-a[1]).map(([g,n])=>[g,Math.round(n)])),scenarioValues:Object.fromEntries(KEYS.map((key,i)=>[key,row(r.p*k[i],r.v*k[i])])),perKm2:Math.round(r.p*k[1]/km2*10)/10,evidence:why,mark:EVIDENCE[why].mark}});
 const peoples=Object.keys(data.peoples).map(name=>({people:name,regions:out.filter(r=>r.people===name).map(r=>r.id),scenarioValues:Object.fromEntries(KEYS.map(key=>[key,Object.fromEntries(["residents","outputTgve","monthlySupplyPoints"].map(f=>[f,out.filter(r=>r.people===name).reduce((n,r)=>n+r.scenarioValues[key][f],0)]))]))}));
 return {schema:"TA1409-people-v1",date:"March T.A. 1409",status:"Working figures for a hidden start; the middle column is used, or the one named by 'use'. Tolkien gives no populations",evidence:EVIDENCE,peoples,regions:out};
}
const text=()=>JSON.stringify(build(),null,1)+"\n";
module.exports={build,text,FILE,KEYS,USE};
if(require.main===module){fs.writeFileSync(FILE,text());for(const r of build().regions)console.log(r.id.padEnd(20),r.people.padEnd(24),r.hexCount,KEYS.map(k=>r.scenarioValues[k].residents).join(" "),r.perKm2,r.scenarioValues.middle.monthlySupplyPoints,r.evidence)}

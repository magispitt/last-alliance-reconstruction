"use strict";
// The draft start of T.A. 1409 (Angmar and Arnor): its map, its numbers, and that the game knows all of it and hides it.
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),{execFileSync}=require("node:child_process"),root={};let n=0;const t=(name,f)=>{f();n++;console.log("PASS "+name)};
for(const x of ["runtime.js","engine-tactical.js","engine-campaign.js","data-ledger.js","data-opening.js","data-geography.js","data-map.js","data-hydro.js","data-prices.js","map_model.js","strategic_orders.js","campaign_command.js","logistics.js","campaign_play.js","war_report.js","chronicle.js","ending.js"])new Function("globalThis",fs.readFileSync(path.join(__dirname,x),"utf8"))(root);
const E=root.EVS,X=root.EVSEnding,{of,offered,STARTS}=E.module("./starts.cjs"),D=E.module("./diplomacy.cjs"),P=E.module("./peoples.cjs"),M=root.EVSMapModel,L=require("../scripts/la3429_map.cjs");
const run=(f,...a)=>execFileSync(process.execPath,[path.join(__dirname,"..",f),...a],{stdio:"pipe"});
t("the map is what its script makes, no land is unclaimed, and known places are on the right side",()=>{
 run("scripts/ta1409_map.cjs","--check");const data=JSON.parse(fs.readFileSync(path.join(__dirname,"../reference/ta1409_political_map.json"),"utf8")),old=JSON.parse(fs.readFileSync(L.FILE,"utf8")),at=new Map(L.hexes(data).map(h=>[h.q+","+h.r,h.holder]));
 assert.deepEqual([...at.keys()].sort(),L.hexes(old).map(h=>h.q+","+h.r).sort());for(const [k,f] of at)assert.ok(data.peoples[f],k+" "+f);
 const want={"59,3":"Arthedain","30,26":"Lindon","91,-5":"Imladris","84,-2":"Rhudaur","88,10":"Khazad-dûm","122,23":"Gondor"};for(const [k,f] of Object.entries(want))assert.equal(at.get(k),f,k)});
t("people, armies, towns and opening are what their scripts make, and every army is fed",()=>assert.match(String(run("ta1409/verify_all.cjs")),/PASS/));
const x=E.open("ta1409-v1"),s=x.state,{ending}=of(s),at=(a,b)=>D.political(s,a,b);
t("the player is not offered it, and it opens, saves and loads as T.A. 1409",()=>{
 assert.equal(of(s).year,1409);assert.equal(of(s).hidden,true);assert.ok(STARTS.includes(of(s))&&!offered().includes(of(s)));assert.equal(M.yearOf(s),3441+1409);assert.equal(s.genesis.calendarStart.era,"T.A.");
 const saved=E.save(x);assert.equal(JSON.parse(saved).opening,"ta1409-v1");assert.equal(E.save(E.resume(saved)),saved)});
t("every people has a side and a colour, and what the start names is in the opening",()=>{
 for(const f of s.factions)assert.ok(P[f]?.is||f==="Forodwaith",f);for(const f of ["Angmar","Dol Guldur","Mountain Orcs"])assert.equal(D.camp(f),"evil",f);for(const f of ["Arthedain","Cardolan","Lindon","Imladris","Gondor"])assert.equal(D.camp(f),"good",f);
 for(const f of [ending.enemy,...ending.elves,...ending.kingdoms,...ending.west])assert.ok(s.factions.includes(f),f);assert.equal(s.sites.find(d=>d.id===ending.tower).name,"Carn Dûm");
 const m=M.make(x,E.context().S);assert.ok(m.restored);for(const f of ["Arthedain","Cardolan","Rhudaur","Angmar"])assert.ok(m.mapData.labels.some(l=>l[0]===f),f)});
t("the first day: the two kingdoms against Angmar and Rhudaur, friends to be called, Gondor estranged",()=>{
 for(const a of ["Arthedain","Cardolan"]){for(const b of ["Angmar","Rhudaur"])assert.equal(at(a,b),"hostile");assert.equal(at(a,"Lindon"),"allied");assert.equal(at("Lindon","Angmar"),"neutral");assert.equal(at("Gondor",a),"neutral");assert.equal(D.view(s).attitude("Gondor",a),-1)}
 for(const f of ["Mountain Orcs","Dol Guldur"]){assert.equal(at("Angmar",f),"allied");assert.equal(at(f,"Arthedain"),"neutral")}});
t("its endings are told in its own words",()=>{for(const k of ["tower-falls","kingdoms-fall","dies-down"])assert.equal(X.title(s,k),ending.kinds[k].title);assert.equal(X.due(x),null)});
console.log("PASS T.A. 1409: "+n+" checks");

"use strict";
// P02F-v7: v6 with room for a year's food in every fortress. Nothing but that room may differ.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");const root={};
for(const n of ["runtime.js","engine-tactical.js","engine-campaign.js","data-ledger.js","data-geography.js","data-map.js","data-hydro.js","data-prices.js","data-opening.js"])new Function("globalThis",fs.readFileSync(path.join(__dirname,n),"utf8"))(root);
const E=root.EVS,S=E.context().S,v6=E.open("p02f-v6").state,v7=E.open("p02f-v7");let s=v7.state,n=0;const t=(name,f)=>{f();n++;console.log("PASS "+name)};
const forts=x=>x.sites.filter(d=>d.fort>0),daily=(x,d)=>x.groups.filter(g=>g.hex===d.hex&&g.owner===d.owner).reduce((n,g)=>n+S.demand(x,g),0);
t("every fortress, whoever holds it, has room for a year's food for its garrison",()=>{assert.equal(s.genesis.openingVersion,"p02f-v7");assert.equal(forts(s).length,6);for(const d of forts(s))assert.equal(d.capacity,360*daily(s,d),d.name)});
t("nothing else differs from v6: no food, people or places added",()=>{
 for(const k of ["groups","roster","hexes","relations","military","food"])assert.deepEqual(s[k],v6[k],k);
 assert.deepEqual(s.sites.map(d=>d.fort>0?{...d,capacity:0}:d),v6.sites.map(d=>d.fort>0?{...d,capacity:0}:d))});
t("a storehouse fills from its own surplus and stops at the limit",()=>{
 const at=x=>x.sites.find(d=>d.name==="Khazad-dûm");let w=v7,last=0;for(let i=0;i<14;i++){w=E.order(w,{kind:"end-month",allowShort:true,reason:"storehouse test"});const d=at(w.state);assert.ok(d.stock<=d.capacity&&d.stock>=last);last=d.stock}
 assert.ok(last>at(v6).capacity);assert.ok(last>.9*at(s).capacity)});
t("the opening saves and resumes byte for byte",()=>{const b=E.save(v7);assert.equal(E.save(E.resume(b)),b)});
console.log(n+" P02F-v7 checks passed");

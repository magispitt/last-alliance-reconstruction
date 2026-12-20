"use strict";
// The owner-approved P02F restationed opening is selectable in the browser and identical to the
// conserved lb/evs_opening_p02f.cjs projection: 35 whole formations moved, totals unchanged.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
const root={};
for(const n of ["runtime.js","engine-tactical.js","engine-campaign.js","data-ledger.js","data-geography.js","data-map.js","data-hydro.js","data-prices.js","data-opening.js","map_model.js"])new Function("globalThis",fs.readFileSync(path.join(__dirname,n),"utf8"))(root);
const E=root.EVS,sum=(a,f)=>a.reduce((n,x)=>n+f(x),0);let n=0;const t=(name,f)=>{f();n++;console.log("PASS "+name)};
const f=E.open("p02f-v1"),e=E.open("p02e-v1");
t("the menu offers the P02F opening",()=>assert.match(fs.readFileSync(path.join(__dirname,"index.html"),"utf8"),/<option value="p02f-v1">P02F v1 \(restationed\)<\/option><option value="p02f-v2">P02F v2 \(full mobilisation, self-sufficient depots\)<\/option>/));
t("35 whole formations move within their own faction; nothing else changes",()=>{
 const moved=f.state.groups.filter(g=>e.state.groups.find(x=>x.id===g.id).hex!==g.hex);assert.equal(moved.length,35);assert.equal(f.state.groups.length,142);
 for(const g of moved)assert.equal(f.state.hexes.find(h=>h.id===g.hex).owner,g.owner);
 assert.equal(sum(f.state.sites,d=>d.stock),sum(e.state.sites,d=>d.stock));assert.equal(sum(f.state.groups,g=>g.stock),sum(e.state.groups,g=>g.stock));
 assert.equal(sum(f.state.roster.lots,l=>l.quantity),sum(e.state.roster.lots,l=>l.quantity));assert.equal(sum(f.state.military.accounts,a=>a.monthlySP),171111636)});
t("the opening saves and resumes byte-exactly",()=>{const s=E.serialize(f);assert.equal(E.serialize(E.resume(s)),s)});
t("P02F v2: 144 formations (two Greenwood splits), conserved totals, byte-exact save/resume",()=>{
 const v=E.open("p02f-v2");assert.equal(v.state.groups.length,144);assert.equal(sum(v.state.roster.lots,l=>l.quantity),sum(e.state.roster.lots,l=>l.quantity));
 assert.equal(sum(v.state.sites,d=>d.stock)+sum(v.state.groups,g=>g.stock),sum(e.state.sites,d=>d.stock)+sum(e.state.groups,g=>g.stock));assert.equal(sum(v.state.military.accounts,a=>a.monthlySP),171111636);
 const s=E.serialize(v);assert.equal(E.serialize(E.resume(s)),s)});
console.log(n+" P02F opening checks passed");

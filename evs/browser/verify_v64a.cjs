"use strict";
// Exact terrain adjudication, land connection and browser/native opening parity.
// Optional --opening performs actual campaign opening and month advancement.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict"),vm=require("node:vm");
const src=n=>fs.readFileSync(path.join(__dirname,n),"utf8"),source=n=>src("../reference/"+n);
const ledger=JSON.parse(source("v47a_lb_reconstruction.json")),S=require("../lb/strategic_campaign.cjs"),P=require("../lb/tabletop_roster.cjs"),C=require("../lb/campaign_player.cjs");
const A=require("../lb/evs_opening_v63b.cjs"),B=require("../lb/evs_opening_v64a.cjs");
const a=A.make(ledger,source),b=B.make(ledger,source),{hexes:ah,geographyRevision:ar,assumption:aa,...ao}=a.options,{hexes:bh,geographyRevision:br,assumption:ba,...bo}=b.options;
assert.deepEqual(a.alloc,b.alloc);assert.deepEqual(ao,bo);assert.equal(br,"v42-restored-v64a");
const old=new Map(ah.map(h=>[h.id,h])),ix=new Map(bh.map(h=>[h.id,h])),changed=bh.filter(h=>JSON.stringify(h)!==JSON.stringify(old.get(h.id)));
const imp=["water","review","outside"],pass=h=>h&&!imp.includes(h.terrain),counts={};
assert.equal(bh.length,31128);assert.equal(changed.length,659);
assert.equal(bh.filter(pass).length,26053);assert.equal(bh.filter(h=>h.terrain==="review").length,0);
assert.equal(bo.blocked.length,41);
for(const h of changed){
 const {terrain,owner,adjudication,...rest}=h,{terrain:pt,owner:po,displayTerrain:dt,...prior}=old.get(h.id);
 assert.equal(pt,"review");assert.equal(po,null);assert.equal(terrain,dt);assert.equal(owner,h.claim);
 assert(adjudication.includes("Owner-approved v64a"));assert.deepEqual(rest,prior);
 counts[terrain]=(counts[terrain]??0)+1;
}
assert.deepEqual(counts,{open:24,hills:6,mountain:23,desolation:34,forest:20,tundra:552});
const directions=[[1,0],[-1,0],[0,1],[0,-1],[1,-1],[-1,1]],blocked=new Set(bo.blocked.map(p=>p.slice().sort().join("|"))),remaining=new Set(changed.map(h=>h.id)),edges=new Set(),clusters=[];
while(remaining.size){
 const first=remaining.values().next().value,queue=[first],border=new Set();remaining.delete(first);
 for(const id of queue){const h=ix.get(id);for(const [dq,dr] of directions){
  const key=(h.q+dq)+","+(h.r+dr),n=ix.get(key),edge=[id,key].sort().join("|");
  if(!pass(n)||blocked.has(edge))continue;
  edges.add(edge);if(remaining.delete(key))queue.push(key);if(pass(old.get(key)))border.add(key);
 }}
 assert(border.size>0,"New land component isolated: "+first);clusters.push(queue.length);
}
assert.equal(clusters.length,74);assert.equal(Math.max(...clusters),552);assert.equal(edges.size,2406);
const root=vm.createContext({});for(const n of ["runtime.js","engine-tactical.js","engine-campaign.js","data-ledger.js","data-geography.js","data-map.js","data-hydro.js","data-prices.js","map_model.js"])vm.runInContext(src(n),root,{filename:n});
const E=root.EVS,ctx=E.context(),M=root.EVSMapModel;assert.equal(ctx.O, E.module("./evs_opening_v64a.cjs"));assert.equal(JSON.stringify(ctx.O.make(ctx.ledger,ctx.source)),JSON.stringify(b));
for(const h of changed)assert.equal(M.fill({restored:true,changed:new Set()},h,"terrain",h.owner),M.terrain[h.terrain]);
if(process.argv.includes("--opening")){
 const refs=P.references({SBG:source("v46b_sbg_points_by_model.csv"),WotR:source("v46a_wotr_points_by_profile.csv"),SBGIndependent:source("v46b_sbg_independent_points.csv"),WotRIndependent:source("v46a_wotr_independent_points.csv")});
 const s=B.opening(ledger,refs,source);assert(S.validate(s));assert.deepEqual(s.genesis.hexes,bh);
 assert.equal(s.sites.length,72);assert.equal(s.groups.length,31);
 const cc=new Map(s.roster.cohorts.map(c=>[c.id,c.domain]));assert.equal(s.roster.lots.filter(l=>l.status==="ready"&&cc.get(l.cohortId)==="personnel").reduce((n,l)=>n+l.quantity,0),185475);
 const m=M.make({state:s},S);assert(m.restored);assert.equal(m.changed.size,0);assert.equal(m.hexes.size,31128);
 const pick=changed.find(h=>h.terrain==="open"&&directions.some(([dq,dr])=>{const n=ix.get((h.q+dq)+","+(h.r+dr));return pass(n)&&n.owner===h.owner&&pass(old.get(n.id))}));
 const from=directions.map(([dq,dr])=>ix.get((pick.q+dq)+","+(pick.r+dr))).find(n=>pass(n)&&n.owner===pick.owner&&pass(old.get(n.id)));
 const route=S.route(s,pick.owner,from.id,pick.id);assert.equal(route.cost,2);assert.equal(route.path.length,2);
 const p=C.order(C.create(s),ledger,refs,{kind:"end-month",reason:"Disposable v64a terrain diagnostic"});assert.equal(p.state.turn,1);assert(S.validate(p.state));
}
console.log(JSON.stringify({status:"passed",cells:bh.length,changed:changed.length,passable:26053,counts,clusters:clusters.length,newEdges:edges.size,blocked:bo.blocked.length,nativeOpeningAndMonth:process.argv.includes("--opening")},null,2));

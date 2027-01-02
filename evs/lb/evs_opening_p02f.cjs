"use strict";
// Independent opening variant. Never modify the source P02E input or its genesis.
const P02E=require("./evs_opening_p02e.cjs"),S=require("./strategic_campaign.cjs");
// Browser-linkable checks (no node:assert); JSON plain data only, so key-ordered JSON equality is exact.
const assert=(v,m)=>{if(!v)throw Error(m||"P02F restationing check failed")};assert.equal=(a,b,m)=>assert(a===b,m||"P02F expected "+b+", got "+a);assert.deepEqual=(a,b,m)=>assert(JSON.stringify(a)===JSON.stringify(b),m||"P02F restationing changed protected data");
const sum=(a,f)=>a.reduce((n,x)=>n+f(x),0);
function project(base,manifest){
 assert.equal(base.schema,"EVS-P02E-input-v1");assert.equal(manifest.schema,"EVS-P02F-restationing-v1");
 const input=JSON.parse(JSON.stringify(base)),ds=new Map(input.depots.map(d=>[d.id,d])),gs=new Map(input.groups.map(g=>[g.id,g]));
 const original=new Map(input.depots.map(d=>[d.id,d.stock-60*sum(input.groups.filter(g=>g.owner===d.owner&&g.hex===d.hex),g=>g.dailySP)]));
 assert([...original.values()].every(n=>Number.isSafeInteger(n)&&n>=0));
 const seen=new Set();
 for(const m of manifest.moves){
  const g=gs.get(m.formation),a=ds.get(m.from),b=ds.get(m.to);
  assert(g&&a&&b&&!seen.has(g.id)&&a.id!==b.id&&g.owner===a.owner&&a.owner===b.owner&&g.hex===a.hex);
  assert(manifest.scope.includes(g.owner));assert.equal(g.dailySP*30,m.monthlyDemandSP);assert.equal(m.fromHex,a.hex);assert.equal(m.toHex,b.hex);
  seen.add(g.id);g.hex=b.hex;
 }
 for(const d of input.depots){
  const stock=original.get(d.id)+60*sum(input.groups.filter(g=>g.owner===d.owner&&g.hex===d.hex),g=>g.dailySP);
  assert(stock<=d.capacity,"restationing exceeds original depot capacity "+d.id);
  d.stock=stock;
 }
 assert.equal(sum(input.depots,d=>d.stock),sum(base.depots,d=>d.stock));
 assert.deepEqual(input.depots.map(({stock,...d})=>d),base.depots.map(({stock,...d})=>d));
 assert.deepEqual(input.groups.map(({hex,...g})=>g),base.groups.map(({hex,...g})=>g));
 return input;
}
function make(ledger,source){
 const base=JSON.parse(source("p02e_genesis_input.json")),manifest=JSON.parse(source("p02f_restationing.json"));
 const input=project(base,manifest),options=P02E.make(ledger,n=>n==="p02e_genesis_input.json"?JSON.stringify(input):source(n));
 options.openingVersion="p02f-v1";
 options.assumption+=" P02F: owner-approved whole-formation restationing within the same connected home territory; original local economic issue and capacity retained, unresolved shortages explicitly reported.";
 return options;
}
function opening(ledger,refs,source){return S.create(ledger,make(ledger,source))}
module.exports={project,make,opening};

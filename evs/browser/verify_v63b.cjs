"use strict";
// Verify the exact owner-approved difference, both territorial components and
// the shipped browser map. Supply --opening for the full native campaign test.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict"),vm=require("node:vm");
const src=n=>fs.readFileSync(path.join(__dirname,n),"utf8"),source=n=>src("../reference/"+n);
const ledger=JSON.parse(source("v47a_lb_reconstruction.json")),S=require("../lb/strategic_campaign.cjs"),P=require("../lb/tabletop_roster.cjs"),C=require("../lb/campaign_player.cjs");
const A=require("../lb/evs_opening_v63a.cjs"),B=require("../lb/evs_opening_v63b.cjs");
const a=A.make(ledger,source),b=B.make(ledger,source),{hexes:ah,geographyRevision:ar,assumption:aa,...ao}=a.options,{hexes:bh,geographyRevision:br,assumption:ba,...bo}=b.options;
assert.deepEqual(a.alloc,b.alloc);assert.deepEqual(ao,bo);assert.equal(bh.length,31128);
const old=new Map(ah.map(h=>[h.id,h])),changed=bh.filter(h=>JSON.stringify(h)!==JSON.stringify(old.get(h.id)));
const sea=changed.filter(h=>h.terrain==="water"),harad=changed.filter(h=>h.owner==="Far Harad");
assert.equal(changed.length,59);assert.equal(sea.length,49);assert.equal(harad.length,10);
for(const h of sea){const {terrain,adjudication,...rest}=h,{terrain:prev,...orig}=old.get(h.id);assert.equal(prev,"review");assert.equal(h.owner,null);assert.deepEqual(rest,orig)}
for(const h of harad){const {owner,claim,adjudication,...rest}=h,{owner:prev,claim:pc,...orig}=old.get(h.id);assert.equal(prev,"Near Harad");assert.equal(pc,"Near Harad");assert.equal(h.claim,"Far Harad");assert.deepEqual(rest,orig)}
const directions=[[1,0],[-1,0],[0,1],[0,-1],[1,-1],[-1,1]],blocked=new Set(b.options.blocked.map(p=>p.slice().sort().join("|")));
function components(field,name,legal){
 const remaining=new Map(bh.filter(h=>h[field]===name&&(!legal||!["outside","review","water"].includes(h.terrain))).map(h=>[h.id,h]));
 const sizes=[];while(remaining.size){const first=remaining.values().next().value,q=[first];remaining.delete(first.id);for(const h of q)for(const [dq,dr] of directions){const id=(h.q+dq)+","+(h.r+dr),n=remaining.get(id);if(n&&(!legal||!blocked.has([id,h.id].sort().join("|")))){remaining.delete(id);q.push(n)}}sizes.push(q.length)}return sizes.sort((a,b)=>b-a);
}
const componentsBy={};for(const f of ["Near Harad","Far Harad"])for(const k of ["claim","owner"])for(const legal of [false,true]){const sizes=components(k,f,legal);assert.equal(sizes.length,1,f+" "+k+" "+sizes);componentsBy[f+":"+k+(legal?":passable":"")]=sizes[0]}
const root=vm.createContext({});for(const n of ["runtime.js","engine-tactical.js","engine-campaign.js","data-ledger.js","data-geography.js","data-map.js","data-hydro.js","data-prices.js","map_model.js"])vm.runInContext(src(n),root,{filename:n});
const E=root.EVS;assert.equal(E.version,"v63b");const ctx=E.context();assert.equal(JSON.stringify(ctx.O.make(ctx.ledger,ctx.source)),JSON.stringify(b));
const M=root.EVSMapModel;
for(const h of sea)for(const mode of M.modes)assert.equal(M.fill({restored:true,changed:new Set()},h,mode,"Lindon"),M.terrain.water);
for(const h of harad)assert.equal(M.fill({restored:true,changed:new Set()},h,"political","Lindon"),M.factionColor("Far Harad"));
assert.equal(bh.filter(h=>!["water","review","outside"].includes(h.terrain)).length,25394);
if(process.argv.includes("--opening")){
 const refs=P.references({SBG:source("v46b_sbg_points_by_model.csv"),WotR:source("v46a_wotr_points_by_profile.csv"),SBGIndependent:source("v46b_sbg_independent_points.csv"),WotRIndependent:source("v46a_wotr_independent_points.csv")});
 const s=B.opening(ledger,refs,source);assert(S.validate(s));assert.deepEqual(s.genesis.hexes,bh);
 assert.equal(s.sites.length,72);assert.equal(s.groups.length,31);
 const cc=new Map(s.roster.cohorts.map(c=>[c.id,c.domain]));assert.equal(s.roster.lots.filter(l=>l.status==="ready"&&cc.get(l.cohortId)==="personnel").reduce((n,l)=>n+l.quantity,0),185475);
 const m=M.make({state:s},S);assert(m.restored);assert.equal(m.changed.size,0);assert.equal(m.hexes.size,31128);
 const p=C.order(C.create(s),ledger,refs,{kind:"end-month",reason:"Disposable v63b map correction diagnostic"});assert.equal(p.state.turn,1);assert(S.validate(p.state));
 if(process.env.EVS_SNAPSHOT)fs.writeFileSync(process.env.EVS_SNAPSHOT,JSON.stringify(s));
}
console.log(JSON.stringify({status:"passed",cells:bh.length,changed:changed.length,offshore:sea.length,harad:harad.length,componentsBy,nativeOpeningAndMonth:process.argv.includes("--opening")},null,2));

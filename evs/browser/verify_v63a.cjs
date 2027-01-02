"use strict";
// Focused restoration regression: source geography, exact inventory conservation,
// actual native opening and browser presentation. Optional native snapshot argument.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict"),vm=require("node:vm");
const src=n=>fs.readFileSync(path.join(__dirname,n),"utf8"),source=n=>src("../reference/"+n);
const ledger=JSON.parse(source("v47a_lb_reconstruction.json")),P=require("../lb/tabletop_roster.cjs"),S=require("../lb/strategic_campaign.cjs");
const refs=P.references({SBG:source("v46b_sbg_points_by_model.csv"),WotR:source("v46a_wotr_points_by_profile.csv"),SBGIndependent:source("v46b_sbg_independent_points.csv"),WotRIndependent:source("v46a_wotr_independent_points.csv")});
const O=require("../lb/evs_opening_v63a.cjs"),old=require("../lb/evs_opening_v55a.cjs"),previous=old.make(ledger,source),restored=O.make(ledger,source);
assert.deepEqual(restored.alloc,previous.alloc);
const strip=d=>{const {hex,sourceHexRestored,evidence,...v}=d;return v};
assert.deepEqual(restored.options.sites.map(strip),previous.options.sites.map(strip));
const s=process.argv[2]?JSON.parse(fs.readFileSync(process.argv[2],"utf8")):O.opening(ledger,refs,source);
assert(S.validate(s));const d=JSON.parse(source("v63a_recovered_map.json")),hydro=JSON.parse(source("v63a_recovered_hydrography.json"));
assert.deepEqual(s.genesis.hexes,restored.options.hexes);
assert.equal(s.hexes.length,31128);assert.equal(new Set(s.hexes.map(x=>x.sourceId)).size,31128);
assert.equal(s.hexes.filter(h=>s.rules.terrainCost[h.terrain]!==null).length,25394);
assert.equal(s.hexes.filter(h=>h.archiveOwner!==null).length,24916);
assert.equal(s.hexes.filter(h=>h.terrain==="desert").length,4968);
assert.equal(s.hexes.filter(h=>h.claimStatus==="disputed").length,484);
assert.equal(s.blocked.length,41);
assert.equal(hydro.rivers.length,1846);assert.equal(hydro.points.length,218);
assert.equal(new Set(s.sites.map(x=>x.hex)).size,72);assert.equal(s.groups.length,31);
assert.equal(s.factions.length,67);
const cc=new Map(s.roster.cohorts.map(c=>[c.id,c.domain]));
assert.equal(s.roster.lots.filter(l=>l.status==="ready"&&cc.get(l.cohortId)==="personnel").reduce((n,l)=>n+l.quantity,0),185475);
assert(s.sites.filter(x=>x.owner==="Far Harad").every(x=>s.hexes.find(h=>h.id===x.hex).claim==="Far Harad"));
assert.equal(s.sites.filter(x=>x.id.startsWith("home-")&&x.sourceHex!==x.sourceHexRestored).length,2);
const byId=new Map(restored.options.hexes.map(h=>[h.id,h]));for(const [q,r,ext,t,dt,a,o,c,alt,status,grade] of d.cells){const h=byId.get(S.hexId(q,r));assert(h);assert.equal(h.terrain,d.terrains[t]);assert.equal(h.archiveOwner,d.names[o]);assert.equal(h.archiveController,d.names[c]);assert.equal(h.claimStatus,d.statuses[status]);}
const root=vm.createContext({});for(const n of ["runtime.js","engine-tactical.js","engine-campaign.js","data-ledger.js","data-geography.js","data-map.js","data-hydro.js","data-prices.js","map_model.js"])vm.runInContext(src(n),root,{filename:n});
const M=root.EVSMapModel,m=M.make({state:s},S),v=M.fit(m.bounds,1100,700);
assert(m.restored);assert.equal(m.hexes.size,31128);
for(const h of m.hexes.values()){const p=M.screen(v,h);assert.equal(M.hit(m,v,p.x,p.y).id,h.id);if(h.terrain!=="outside")assert(p.x>0&&p.x<1100&&p.y>0&&p.y<700);for(const mode of M.modes)assert.equal(typeof M.fill(m,h,mode,"Lindon"),"string")}
assert.equal(m.changed.size,0);
const h=m.hexes.get("76,19");assert.equal(h.owner,"Eregion");
assert(M.search(m,"Ost-in-Edhil").some(x=>x.id==="home-06"));
const C=require("../lb/campaign_player.cjs"),w=C.create(s),input={kind:"end-month",reason:"Disposable restoration diagnostic"};
const next=C.order(w,ledger,refs,input);assert.equal(next.state.turn,1);assert.equal(w.state.turn,0);assert(S.validate(next.state));assert.equal(next.state.hexes.length,31128);
console.log(JSON.stringify({status:"passed",cells:m.hexes.size,land:d.counts.archivedLand,archiveAssigned:d.counts.archivedAssigned,disputed:d.counts.archivedDisputed,blocked:d.counts.blocked,rivers:hydro.rivers.length,anchors:hydro.points.length,sites:s.sites.length,groups:s.groups.length,factions:s.factions.length,ready:185475,month:next.state.turn}));

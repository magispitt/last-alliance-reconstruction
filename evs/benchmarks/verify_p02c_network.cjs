"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),zlib=require("node:zlib"),path=require("node:path"),crypto=require("node:crypto"),B=require("../scripts/build_p02c_network.cjs"),N=require("../lb/domestic_network_p02c.cjs");
const start=Date.now(),browser=process.argv[2]??path.join(__dirname,"../browser"),ref=path.join(__dirname,"../reference"),args=[browser,path.join(ref,"p02a_economic_input.json"),path.join(ref,"p02b_formation_manifest.json.gz"),path.join(ref,"p02c_dated_site_register.csv")];
const {result:r,s,g,S,m}=B.build(...args),raw=Buffer.from(JSON.stringify(r)+"\n");assert.deepEqual(raw,zlib.gunzipSync(fs.readFileSync(path.join(ref,"p02c_domestic_placement.json.gz"))),"stored graph exact regeneration");
assert.equal(r.factions.length,30);assert.equal(r.homes.length,42);assert.equal(r.map.livePoints,218);assert.equal(r.map.datedRows,215);
assert.equal(r.poi.filter(p=>p.sourceIndex!==null).length,218);assert.equal(new Set(r.poi.map(p=>p.archiveRow).filter(Boolean)).size,215);
assert.equal(new Set(r.homes.map(d=>d.id)).size,42);
assert.equal(r.homes.filter(d=>d.actualOwner===d.owner&&d.component).length,42);
assert.deepEqual(r.homes.flatMap(d=>d.formationIds).sort(),m.formations.map(f=>f.id).sort());
assert.equal(N.sum(r.homes,h=>h.mobilePersonnel),1039604);assert.equal(N.sum(r.factions,f=>f.activeDailySP),1282610);
assert.equal(N.sum(r.factions,f=>f.monthlyAllocation),168719984);
const nodes=new Map(r.nodes.map(n=>[n.id,n])),comps=new Map(r.components.map(c=>[c.owner+"|"+c.id,c])),poi=new Map(r.poi.map(p=>[p.id,p]));
assert.equal(nodes.size,r.nodes.length);assert.equal(new Set(r.nodes.map(n=>n.hex)).size,r.nodes.length);
const coverageChecks={homeAnchor:0,edges:0,links:0,spurs:0,components:0,allHome:0,poi:0,engineRoute:0};
for(const [id,n] of nodes){const h=g.hex.get(n.hex);assert.equal(h.owner,n.owner);assert(g.pass(h));assert(S.constructionFriend(s,n.owner,h.owner));assert(comps.get(n.owner+"|"+n.component).cells.includes(n.hex));assert.equal(n.sourceId,h.sourceId);
 if(n.type==="candidate-relay"){assert(!(g.sitesAt.get(n.hex)??[]).length);assert.equal(n.evidence,"Scenario infrastructure candidate; not an attested settlement")}else{assert(r.homes.find(d=>d.id===id&&d.hex===n.hex));coverageChecks.homeAnchor++}}
const adjacency=new Map([...nodes.keys()].map(id=>[id,new Set()]));
function checkLeg(leg,actor,component){assert.equal(leg.path.length,leg.edges+1);assert(leg.edges<=s.rules.freightRange);let out=0,back=0;for(let i=0;i<leg.path.length;i++){const h=g.hex.get(leg.path[i]);assert.equal(h.owner,actor);assert(comps.get(actor+"|"+component).cells.includes(h.id));if(i){out+=S.edge(s,leg.path[i-1],h.id);back+=S.edge(s,h.id,leg.path[i-1]);coverageChecks.edges+=2}}assert.equal(leg.outMP,out);assert.equal(leg.backMP,back);assert(out<=s.rules.movement&&back<=s.rules.movement)}
for(const l of r.links){assert.equal(l.path[0],nodes.get(l.from).hex);assert.equal(l.path.at(-1),nodes.get(l.to).hex);checkLeg(l,l.owner,l.component);adjacency.get(l.from).add(l.to);adjacency.get(l.to).add(l.from);coverageChecks.links++}
function networkHomes(id){const seen=new Set([id]),q=[id];for(let i=0;i<q.length;i++)for(const n of adjacency.get(q[i]))if(!seen.has(n)){seen.add(n);q.push(n)}return [...seen].filter(n=>nodes.get(n).type==="existing-home").sort()}
for(const n of r.nodes)assert.deepEqual(networkHomes(n.id),n.networkHomeIds.slice().sort());
for(const c of r.components){assert(c.cells.length);assert.equal(new Set(c.cells).size,c.cells.length);for(const hex of c.cells)assert.equal(g.hex.get(hex).owner,c.owner);for(const id of c.poiIds)assert.equal(poi.get(id).component,c.id);coverageChecks.components++}
for(const f of r.factions){const allowed=g.allowed(f.owner,true),cells=r.components.filter(c=>c.owner===f.owner).flatMap(c=>c.cells);assert.deepEqual(cells.sort(),[...allowed].sort());assert.equal(new Set(cells).size,cells.length)}
for(const v of r.accessTrips){if(v.status==="no-domestic-home-anchor"){assert.equal(comps.get(v.owner+"|"+v.component).homeIds.length,0);continue}assert(["colocated","visit-spur"].includes(v.status));assert.equal(v.leg.path[0],nodes.get(v.node).hex);assert.equal(v.leg.path.at(-1),v.hex);checkLeg(v.leg,v.owner,v.component);assert(v.leg.outMP+v.leg.backMP<=s.rules.movement);assert.deepEqual(networkHomes(v.node),v.networkHomeIds.slice().sort());coverageChecks.spurs++}
for(const p of r.poi.filter(p=>p.scope==="controlled-geographic-objective")){coverageChecks.poi++;const v=r.accessTrips.find(v=>v.owner===p.owner&&v.hex===p.hex);assert(v);assert.equal(v.status,p.coverage);if(p.allFactionHomesLinked){assert.equal(p.networkHomeIds.length,r.homes.filter(h=>h.owner===p.owner).length);coverageChecks.allHome++}}
assert.equal(r.factions.filter(f=>f.homeComponents>1).map(f=>f.owner).join("|"),"Hostile Mountain Men|Northmen");assert.deepEqual(r.poi.filter(p=>p.coverage==="no-domestic-home-anchor").map(p=>p.name),["Dol Guldur"]);
for(const name of ["Mordor","Near Harad","Far Harad","Lindon","Khazad-dûm","Northern Longbeards","Blue Mountains Dwarves","Lórinand","Native peoples of future Umbar"]){
 const l=r.links.find(l=>l.owner===name);if(!l)continue;
 const route=S.route(s,l.owner,l.path[0],l.path.at(-1),{freight:true});assert(route,"engine freight route failure "+name);assert(route.cost<=l.outMP);coverageChecks.engineRoute++;
 const march=S.route(s,l.owner,l.path.at(-1),l.path[0]);assert(march&&march.cost<=l.backMP);coverageChecks.engineRoute++;
}
const mt=r.poi.find(p=>p.name==="Mt Doom");assert.equal(mt.hex,"133,14");assert.equal(mt.owner,"Mordor");assert(mt.allFactionHomesLinked);
const um=r.poi.find(p=>p.name==="Umbar");assert.equal(um.owner,"Native peoples of future Umbar");assert(um.allFactionHomesLinked);
assert.equal(new Set(r.poi.filter(p=>p.attestedAtLocus).map(p=>p.archiveRow)).size,5);
assert.equal(r.homes.filter(h=>h.locationClass.startsWith("attested")).length,1);
// Synthetic graph: blocked adjacency, impassable cell, rights with transit but not supply,
// deterministic relay spacing and return-spur coverage. No game state is modified.
const fake={hexes:Array.from({length:20},(_,q)=>({id:q+",0",q,r:0,sourceId:"test-"+q,terrain:q===19?"water":"open",owner:q>=17?"B":"A"})),rules:{terrainCost:{open:2,water:null},movement:10,freightRange:3,roadCost:1},roads:[],blocked:[["14,0","15,0"]],factions:["A","B"],relations:[],permissions:[{actor:"A",owner:"B",transit:true,supply:false}],sites:[],groups:[],sieges:[],roster:{cohorts:[],lots:[]}};
const fg=N.graph(fake),allowed=fg.allowed("A",true);assert(!fg.allowed("A",false).has("17,0"));assert.equal(fg.components(allowed).comps.length,2);
const fc=fg.components(allowed).comps.find(c=>c.cells.includes("0,0"));
const test=N.place(fake,fg,new Set(fc.cells),[{id:"home-x",hex:"0,0",evidence:"fixture"}],["2,0","13,0"],"A");
assert.equal(test.visits.find(v=>v.hex==="2,0").status,"visit-spur");assert(test.nodes.length>1);assert(test.links.every(l=>l.edges<=3&&l.outMP<=10&&l.backMP<=10));assert(test.visits.every(v=>v.leg.outMP+v.leg.backMP<=10));
const summary={status:"PASS",checks:coverageChecks,deterministicRawSHA256:crypto.createHash("sha256").update(raw).digest("hex"),syntheticFixture:"PASS",seconds:(Date.now()-start)/1000};
console.log(JSON.stringify(summary,null,2));


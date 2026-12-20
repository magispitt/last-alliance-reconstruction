"use strict";
// P05 supply line schedules on the real openings (v81a default and P02E full mobilisation).
// Read-only planner: relays, builders, construction SP, month-by-month freight under the shared
// edge cap, commissioning and departure months.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
const root={};
for(const n of ["runtime.js","engine-tactical.js","engine-campaign.js","data-ledger.js","data-geography.js","data-map.js","data-hydro.js","data-prices.js","data-opening.js"])new Function("globalThis",fs.readFileSync(path.join(__dirname,n),"utf8"))(root);
const E=root.EVS,S=E.context().S,P=E.module("./supply_schedule.cjs");
const w=E.open("p02e-v1"),s=w.state,before=E.serialize(w),east=s.groups.filter(g=>g.hex==="151,4"),west=s.groups.filter(g=>g.hex==="126,13");
let n=0;const t=(name,f)=>{f();n++;console.log("PASS "+name)};
const line=p=>p.lines.find(l=>l.route===p.best);

t("uninterrupted route: west Mordor to Mount Doom needs no relay, no freight and leaves at once",()=>{
 const p=P.plan(s,{actor:"Mordor",from:"126,13",to:"133,14",groups:[west[0].id]}),l=line(p);
 assert.equal(p.best,"route-1");assert.equal(l.relaysToBuild,0);assert.equal(l.constructionSP,0);assert.equal(l.freight.length,0);
 assert.deepEqual(l.departure,{protected:0,staged:0});assert.equal(l.arrival.protected,Math.ceil(l.days/s.rules.movement))});
t("construction time: with 40 builders and 30 days per module, Mordor's only spare army cannot carry food for the march and the work",()=>{
 const p=P.plan(s,{actor:"Mordor",from:"126,13",to:"140,23",groups:[west[0].id]});
 assert.equal(p.best,null);assert.ok(p.lines.every(l=>l.problems.some(x=>x.kind==="self-build-starves")));assert.ok(p.notes.some(x=>x.includes("40 builders per module")))});
t("missing relay (instant-construction mechanics, buildDays 0): west Mordor to Nurn gets a forward depot, a real builder, module-priced construction and capped freight",()=>{
 const p=P.plan(s,{actor:"Mordor",from:"126,13",to:"140,23",groups:[west[0].id],buildDays:0}),l=line(p),r=l.stops.find(x=>!x.existing);
 assert.ok(l.feasible&&l.relaysToBuild===1&&r);
 const h=s.hexes.find(x=>x.id===r.hex);assert.equal(h.owner,"Mordor");assert.ok(!s.sites.some(d=>d.hex===r.hex));
 assert.ok(r.atDay<=l.carryDays,"relay within what the army can carry");assert.equal(r.capacity%100000,0);assert.ok(r.capacity>=r.need);
 assert.equal(r.costSP,15000*r.capacity/100000);assert.equal(l.constructionSP,r.costSP);
 const b=s.groups.find(g=>g.id===r.builder.builder);assert.equal(b.owner,"Mordor");assert.notEqual(b.id,west[0].id,"the marching army does not build");
 assert.ok(r.openMonth>=Math.ceil(r.builder.readyDay/s.rules.monthDays));
 const byMonth={};for(const m of l.freight){assert.equal(m.to,r.hex);byMonth[m.month]=(byMonth[m.month]??0)+m.quantity;assert.ok(m.month>=r.openMonth)}
 assert.ok(Object.values(byMonth).every(q=>q<=s.rules.edgeFreight),"never more than the edge cap per month");
 assert.equal(Object.values(byMonth).reduce((a,b)=>a+b,0),r.need);assert.equal(r.commissionedMonth,Math.max(...Object.keys(byMonth).map(Number)));
 assert.equal(l.departure.protected,r.commissionedMonth);assert.ok(l.departure.staged<=l.departure.protected)});
t("two lines competing for the same corridor: the second is staged later and the shared bottleneck is reported",()=>{
 const q={actor:"Mordor",from:"151,4",to:"133,14",buildDays:0},alone=P.plan(s,{...q,groups:east.slice(3,6).map(g=>g.id)});
 const [a,b]=P.planMany(s,[{...q,groups:east.slice(0,3).map(g=>g.id)},{...q,groups:east.slice(3,6).map(g=>g.id)}]);
 assert.ok(a.best&&b.best);assert.ok(line(b).departure.protected>line(alone).departure.protected,"competition delays the second line");
 assert.ok(line(b).sharedBottleneck);
 const builders=[a,b].flatMap(p=>line(p).stops.filter(x=>x.builder).map(x=>x.builder.builder)),armies=[...a.groups,...b.groups];
 assert.ok(builders.every(id=>!armies.includes(id)));assert.equal(new Set(builders).size,builders.length,"a builder serves one line");
 assert.throws(()=>P.planMany(s,[{...q,groups:[east[0].id]},{...q,groups:[east[0].id]}]),/already committed/)});
t("real infeasible case: v81a eastern Mordor army must build its own relay and would starve waiting for capped freight",()=>{
 const w0=E.open(),s0=w0.state,g=s0.groups.find(x=>x.owner==="Mordor"&&x.hex==="151,4"),p=P.plan(s0,{actor:"Mordor",from:g.hex,to:"133,14",groups:[g.id]});
 assert.equal(p.best,null);assert.equal(p.blockers[0].kind,"unsupplied");assert.ok(p.lines.length>0&&p.lines.every(l=>!l.feasible&&l.selfBuilt&&l.problems.some(x=>x.kind==="self-build-starves")));
 assert.ok(S.demand(s0,g)*s0.rules.monthDays>s0.rules.edgeFreight,"its monthly rations exceed what one corridor can carry");
 const strict=P.plan(s0,{actor:"Mordor",from:g.hex,to:"133,14",groups:[g.id],selfBuild:false});assert.ok(strict.lines.every(l=>l.problems.some(x=>x.kind==="no-builder")))});
t("with builders withheld, a P02E formation eating more than one corridor carries cannot self-build its relay",()=>{
 const g=east[0],p=P.plan(s,{actor:"Mordor",from:g.hex,to:"140,23",groups:[g.id],builders:[]});
 assert.ok(S.demand(s,g)*s.rules.monthDays>s.rules.edgeFreight);assert.ok(p.lines.every(l=>l.relaysToBuild===0||l.problems.some(q=>q.kind==="self-build-starves")))});
t("no lawful route passes P04's passage diagnosis through",()=>{
 const p=P.plan(s,{actor:"Mordor",from:"126,13",to:"76,19",groups:[west[0].id]});assert.equal(p.best,null);assert.equal(p.blockers[0].kind,"passage");assert.ok(p.permissionRoutes.length>0)});
t("construction time is a configurable assumption that delays commissioning",()=>{
 const q={actor:"Mordor",from:"126,13",to:"140,23",groups:[west[0].id]},a=line(P.plan(s,{...q,buildDays:0})),b=line(P.plan(s,{...q,buildDays:10}));
 // The builder must also carry food for the working days, so long build times can make it infeasible.
 assert.equal(P.plan(s,{...q,buildDays:30}).best,null);
 const ra=a.stops.find(x=>!x.existing),rb=b.stops.find(x=>!x.existing);assert.equal(rb.builder.readyDay,ra.builder.readyDay+10);assert.ok(rb.openMonth>=ra.openMonth);assert.ok(b.departure.protected>=a.departure.protected);
 assert.throws(()=>P.plan(s,{...q,buildDays:1.5}),/whole days/)});
t("P02E coverage: single formations to every own depot; failures are only armies that would starve building their own relay; state untouched",()=>{
 let pairs=0,ok=0;const kinds={},seen=new Set(),t0=performance.now();
 for(const g of s.groups){if(seen.has(g.owner+g.hex))continue;seen.add(g.owner+g.hex);for(const d of s.sites.filter(d=>d.owner===g.owner&&d.hex!==g.hex)){pairs++;const p=P.plan(s,{actor:g.owner,from:g.hex,to:d.hex,groups:[g.id]});if(p.best)ok++;else for(const l of p.lines)for(const x of l.problems)kinds[x.kind]=(kinds[x.kind]??0)+1}}
 console.log("  "+ok+"/"+pairs+" supplied; problems "+JSON.stringify(kinds)+" in "+Math.round(performance.now()-t0)+" ms");
 // 2026-12-20: with construction time (40 builders, ~30 days per module) 119/162 lines are supplied
 // (over 80% with instant relays): more armies would have to wait at their own relay and starve.
 assert.ok(ok/pairs>0.7);assert.ok(Object.keys(kinds).every(k=>["self-build-starves","horizon"].includes(k)),JSON.stringify(kinds));assert.equal(E.serialize(w),before)});
console.log(n+" P05 supply schedule checks passed");

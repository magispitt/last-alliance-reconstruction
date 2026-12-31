"use strict";
// Two trial rules, each off unless ordered and the same for every people and both starts: new soldiers take the places of
// the fallen each March, and the great rivers cost a week away from a town or an old ford.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");const root={};
for(const n of ["runtime.js","engine-tactical.js","engine-campaign.js","data-ledger.js","data-opening.js","data-geography.js","data-map.js","data-hydro.js","data-prices.js","map_model.js","strategic_orders.js","campaign_command.js","logistics.js","campaign_play.js","report_text.js"])new Function("globalThis",fs.readFileSync(path.join(__dirname,n),"utf8"))(root);
const E=root.EVS,S=E.context().S,P=root.EVSPlay,L=root.EVSLogistics,C=root.EVSCommand,note={evidence:"trial",reason:"trial"},sum=(a,f)=>a.reduce((n,x)=>n+f(x),0);
let n=0;const t=(name,f)=>{f();n++;console.log("PASS "+name)};
const NEW={kind:"replacements",policy:"replacements-2026-12-28",enabled:true,...note},rivers=w=>E.order(w,{...P.riverOrder(w),...note});
const people=(w,f,no=["dead","missing"])=>{const c=new Map(w.state.roster.cohorts.map(c=>[c.id,c]));return sum(w.state.roster.lots.filter(l=>c.get(l.cohortId).faction===f&&c.get(l.cohortId).domain==="personnel"&&!no.includes(l.status)),l=>l.quantity)};
// A tenth of each army's ordinary soldiers is dead.
const fallen=(w,fs)=>{const c=new Map(w.state.roster.cohorts.map(c=>[c.id,c]));return E.order(w,{kind:"disposition",...note,moves:w.state.roster.lots.filter(l=>fs.includes(l.owner)&&l.status==="ready"&&l.place?.startsWith("group:")&&c.get(l.cohortId).kind==="ordinary"&&l.quantity>=10).map(l=>({lotId:l.id,quantity:Math.floor(l.quantity/10),to:"dead"}))})};
const end=w=>E.order(w,{kind:"end-month",...note}),year=w=>{for(let i=0;i<12;i++)w=end(w);return w};
for(const [id,men,elves] of [["p02f-v9","Mordor","Lindon"],["la3429-v2","Gondor","Lindon"]])t(id+": in March 4% of the opening army comes back, 0.5% of an Elven one, and never without the order",()=>{
 const open=fallen(E.open(id),[men,elves]),off=year(open),on=year(E.order(open,NEW));
 for(const [f,k] of [[men,40],[elves,5]]){const all=people(open,f,[]);assert.equal(people(off,f),people(open,f));const got=people(on,f)-people(open,f);assert.ok(Math.abs(got-all*k/1000)<=all*.0005+1,f+" "+got+" of "+all)}
 assert.equal(on.state.replacements.raised,sum(on.state.factions,f=>people(on,f)-people(open,f)));
 const rows=on.state.roster.lots.filter(l=>l.raised&&l.owner===men);assert.ok(rows.length);assert.equal(new Set(rows.map(l=>l.place)).size,1);
 const c=new Map(on.state.roster.cohorts.map(c=>[c.id,c]));for(const l of rows)assert.ok(!["HC","LC"].includes(c.get(l.cohortId).code.slice(1)));
 assert.deepEqual(E.resume(E.save(on)).state,on.state)});
t("nobody is raised beyond the opening army, nor where nothing was lost, and a lost town raises nobody",()=>{
 const w=year(E.order(E.open("la3429-v2"),NEW));assert.equal(w.state.replacements.raised,0);
 const D=E.module("./replacements.cjs"),r=fallen(E.open("la3429-v2"),["Gondor"]).state.roster,q=s=>sum(D.due(r,"Gondor",40,s),x=>x.quantity);assert.ok(Math.abs(q(.5)*2-q(1))<=1);assert.equal(q(0),0);assert.equal(sum(D.due(r,"Gondor",1000,1),x=>x.quantity)<=people(fallen(E.open("la3429-v2"),["Gondor"]),"Gondor",["ready","inactive","missing"])+1,true)});
t("new soldiers join an army of theirs in the town, or form one",()=>{
 let w=L.configure(E.open("la3429-v2"),{enabled:true,build:true});w=E.order(fallen(w,["Gondor"]),NEW);for(let i=0;i<11;i++)w=end(w);w=end(w);
 assert.ok(w.state.roster.lots.some(l=>l.raised&&l.place.startsWith("site:")));const r=P.run(w,{idleMonth:true,allowShort:true,maxMonths:1,others:()=>true}).next;assert.ok(!r.state.roster.lots.some(l=>l.raised&&l.owner==="Gondor"&&l.place.startsWith("site:")))});
t("a step over the Anduin away from a town takes a week more, for marches, routes and plans alike",()=>{
 const off=E.open("la3429-v2"),on=rivers(off),s=on.state,cut=s.rivers.edges;assert.ok(cut.length>150&&cut.length<700,String(cut.length));
 for(const [a,b] of cut.slice(0,40))assert.equal(S.edge(s,a,b)-S.edge(off.state,a,b),7);
 const osg=s.sites.find(d=>d.name==="Osgiliath").hex;assert.ok(!cut.some(e=>e.includes(osg)));
 // From Ithilien to the west bank: through Osgiliath the river costs nothing, elsewhere a week.
 const r=S.route(s,"Mordor","126,21","119,24"),f=S.route(off.state,"Mordor","126,21","119,24");if(r&&f)assert.ok(r.cost>=f.cost);
 const own=S.route(s,"Gondor","124,22","120,24"),was=S.route(off.state,"Gondor","124,22","120,24");assert.ok(own.path.includes(osg));assert.ok(own.cost-was.cost<=2,own.cost+" "+was.cost);
 const g=s.groups.find(g=>g.owner==="Gondor");for(const [a,b] of cut){const h=s.hexes.find(h=>h.id===a),k=s.hexes.find(h=>h.id===b);if(h.owner==="Gondor"&&k.owner==="Gondor"){const at={...on,state:{...s,groups:s.groups.map(x=>x.id===g.id?{...x,hex:a,stock:x.capacity}:x)}},m=E.order(at,{kind:"march",group:g.id,path:[b],transportEvidence:"test",...note});assert.equal(m.state.groups.find(x=>x.id===g.id).marchDays,S.edge(off.state,a,b)+7);return}}assert.fail("no crossing inside Gondor")});
t("the line of a great river has no gap but towns and fords",()=>{
 for(const id of ["p02f-v9","la3429-v2"]){const s=rivers(E.open(id)).state,cut=new Set(s.rivers.edges.map(e=>[...e].sort().join("|"))),at=new Map(s.hexes.map(h=>[h.id,h])),towns=new Set([...E.module("./great_rivers.cjs").FORDS,...s.genesis.sites.filter(d=>d.fort||d.production>0).map(d=>d.hex)]);
  // East bank by the Dagorlad to the west bank by the Wold, inside a box around the middle Anduin, without a crossing.
  const box=h=>h&&h.q>=98&&h.q<=124&&1.5*h.q>0&&h.r+h.q/2>=48&&h.r+h.q/2<=80&&!["water","outside"].includes(h.terrain)&&!towns.has(h.id),from=at.get("120,8"),to=at.get("103,13");assert.ok(box(from)&&box(to));
  const seen=new Set([from.id]),q=[from];for(const h of q)for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1],[1,-1],[-1,1]]){const k=at.get((h.q+a)+","+(h.r+b));if(!box(k)||seen.has(k.id)||cut.has([h.id,k.id].sort().join("|")))continue;seen.add(k.id);q.push(k)}
  assert.ok(!seen.has(to.id),id+": a way round the river inside the box")}});
t("both switches are kept in a save and can be put off again",()=>{
 let w=E.order(rivers(E.open("p02f-v9")),NEW);assert.deepEqual(E.resume(E.save(w)).state,w.state);
 w=E.order(w,{...NEW,enabled:false});w=E.order(w,{kind:"great-rivers",policy:"great-rivers-2026-12-28",enabled:false,...note});assert.equal(w.state.rivers,undefined);assert.equal(w.state.replacements,undefined)});
console.log(n+" checks passed: new soldiers and great rivers");

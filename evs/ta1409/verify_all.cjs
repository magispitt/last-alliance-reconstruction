"use strict";
// Checks that every file of evs/ta1409 is up to date and adds up, then opens the war as the game would.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
const P=require("./build_people.cjs"),A=require("./build_armies.cjs"),T=require("./build_places.cjs"),B=require("./build_opening.cjs"),L=require("../lb/ledger_data.cjs"),O=require("../lb/opening_data.cjs"),S=require("../lb/strategic_campaign.cjs"),R=require("../lb/tabletop_roster.cjs"),U=require("../lb/unified_roster.cjs"),{STARTS}=require("../lb/starts.cjs");
const read=n=>fs.readFileSync(path.join(__dirname,"../reference",n),"utf8"),sum=(a,f)=>a.reduce((n,x)=>n+f(x),0),fresh=(file,text)=>assert.ok(fs.readFileSync(file,"utf8")===text,path.basename(file)+" is out of date");
fresh(P.FILE,P.text());fresh(A.SIZES,A.text(A.sizes));fresh(A.FILE,A.text(A.build));fresh(T.FILE,T.text());fresh(B.FILE,B.text());
// People: the regions hold everybody the register has, and low <= middle <= high.
const people=P.build();assert.ok(Math.abs(sum(people.regions,r=>r.baseline.residents)-53494037)<50);for(const r of people.regions){const [a,b,c]=P.KEYS.map(k=>r.scenarioValues[k].residents);assert.ok(a>0&&a<=b&&b<=c,r.id)}
// Armies: every army adds up to its size, with a horse for every rider and a price in both games for every troop and hero.
const start=STARTS.find(x=>x.year===1409),lists=A.build(),refs=R.references(Object.fromEntries(Object.entries(start.books.prices).map(([t,f])=>[t,read(f)]))),x=L.make(JSON.parse(read(start.books.ledger)),refs,lists),size=new Map(A.sizes().peoples.map(r=>[r.people,r.soldiers[r.use??"middle"]]));
const cohorts=U.partition(x.ledger,{baseline:"ready",assumption:"Check",grades:"one-grade-2026-12-23"}),mounted=c=>/[HLC][CA]$/.test(c.code??"");
for(const {faction:name} of x.ledger.factions){const mine=cohorts.filter(c=>c.faction===name),men=sum(mine.filter(c=>c.domain==="personnel"),c=>c.quantity),want=size.get(name),e=lists.peoples.find(p=>p.people===name);assert.ok(["source","derived","guess"].includes(e.mark)&&e.reason,name);
 if(e.troops)assert.equal(men,want,name);else if(want)assert.ok(Math.abs(men-want)<=want*.01,name+": "+men+" for "+want);
 assert.equal(sum(mine.filter(c=>c.kind==="pairedMount"),c=>c.quantity),sum(mine.filter(mounted),c=>c.quantity),name+": a horse for every rider");
 for(const c of mine.filter(c=>["ordinary","hero","artillery"].includes(c.kind)))for(const system of ["SBG","WotR"])assert.ok(x.refs.some(r=>r.system===system&&r.faction===name&&r.pool===c.profile&&r.points>0),name+" has no "+system+" price for "+c.profile)}
for(const [n] of size)assert.ok(n==="Harad"||x.ledger.factions.some(f=>f.faction===n),"no army for "+n);
// Towns and first relations, in the game itself.
const data=B.build(),s=O.opening(x.ledger,x.refs,read,{id:"ta1409-v1",data}),hungry=[];
for(const d of s.sites){const need=30*sum(s.groups.filter(g=>g.hex===d.hex),g=>S.demand(s,g));if(need>d.production)hungry.push((d.name??d.id)+" of "+d.owner+": eats "+need+", gets "+d.production)}
assert.deepEqual(hungry,[],"towns that cannot feed their armies");
for(const e of [...data.evidence.relations,...data.evidence.passage])assert.ok(["source","reading","decided"].includes(e.mark)&&e.why);
for(const f of ["Arthedain","Cardolan","Angmar","Rhudaur","Lindon","Imladris","Lórinand"]){const towns=s.sites.filter(d=>d.owner===f),seen=new Set([towns[0].id]),todo=[towns[0]];while(todo.length){const a=todo.pop();for(const b of towns)if(!seen.has(b.id)){const r=S.route(s,f,a.hex,b.hex);if(r?.edges&&r.cost<=60){seen.add(b.id);todo.push(b)}}}for(const b of towns)if(!seen.has(b.id))console.log("Out of 60 days' reach of the rest of "+f+": "+(b.name??b.id))}
console.log("PASS: T.A. 1409 has "+s.sites.length+" towns and depots, "+s.groups.length+" armies and "+sum(cohorts.filter(c=>c.domain==="personnel"),c=>c.quantity)+" people under arms, all fed by their own land.");

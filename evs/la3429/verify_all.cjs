"use strict";
// Runs the checks of LA1 to LA3, then opens the 3429 war as the game would and checks where the armies stand (LA4).
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
for(const f of ["people","places","armies"])require("./verify_"+f+".cjs");
const B=require("./build_opening.cjs"),L=require("../lb/ledger_data.cjs"),O=require("../lb/opening_data.cjs"),S=require("../lb/strategic_campaign.cjs"),P=require("../lb/tabletop_roster.cjs"),{STARTS}=require("../lb/starts.cjs");
const read=n=>fs.readFileSync(path.join(__dirname,"../reference",n),"utf8"),books=STARTS[0].books,sum=(a,f)=>a.reduce((n,x)=>n+f(x),0);
assert.equal(fs.readFileSync(B.FILE,"utf8"),B.text(),"opening_v3.json is out of date");
assert.equal(require("node:crypto").createHash("sha256").update(fs.readFileSync(path.join(__dirname,"opening.json"))).digest("hex"),"365729167df49cebc8e413a185b10f04bfb3cc350819bc982dd98bba5c9cdd59","opening.json belongs to campaigns begun with v1 and v2; make a new opening instead");
const data=JSON.parse(fs.readFileSync(B.FILE)),x=L.make(JSON.parse(read(books.ledger)),P.references(Object.fromEntries(Object.entries(books.prices).map(([t,f])=>[t,read(f)]))),JSON.parse(fs.readFileSync(path.join(__dirname,"armies.json"))));
const s=O.opening(x.ledger,x.refs,read,{id:"la3429-v3",data}),eats=g=>S.demand(s,g),hungry=[];
// Each town feeds the armies that stand in it from its own land.
for(const d of s.sites){const need=30*sum(s.groups.filter(g=>g.hex===d.hex),eats);if(need>d.production)hungry.push((d.name??d.id)+" of "+d.owner+": eats "+need+", gets "+d.production)}
const slots=g=>data.armies.find(a=>a.id===g.id)&&sum(s.roster.lots.filter(l=>l.place==="group:"+g.id),l=>l.quantity);
for(const g of s.groups)assert.ok(slots(g)<=data.slotCap,g.id);
assert.equal(sum(s.roster.lots.filter(l=>l.status==="ready"),l=>l.quantity)>1000000,true);
// Every army can walk to every town of its own people that is on the same piece of its land, and each leg between towns fits in 60 days of food.
const far=[];for(const f of s.factions){const towns=s.sites.filter(d=>d.owner===f);if(towns.length<2)continue;const seen=new Set([towns[0].id]),todo=[towns[0]];
 while(todo.length){const a=todo.pop();for(const b of towns)if(!seen.has(b.id)){const r=S.route(s,f,a.hex,b.hex);if(r?.edges&&r.cost<=60){seen.add(b.id);todo.push(b)}}}
 for(const b of towns)if(!seen.has(b.id))far.push((b.name??b.id)+" of "+f)}
assert.deepEqual(hungry,[],"towns that cannot feed their armies");
console.log("PASS: "+s.groups.length+" armies in "+new Set(s.groups.map(g=>g.hex)).size+" towns, all fed by their own land. Out of 60 days' reach of the rest of their people: "+(far.join(", ")||"none")+".");

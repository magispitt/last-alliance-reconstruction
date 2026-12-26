"use strict";
// Checks armies.json as the game would read it: it is up to date, every army adds up to its size, every rider has one
// horse, every troop, engine and hero has a price in both games, and nobody of 1693 who is dead by 3429 is in it.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
const A=require("./build_armies.cjs"),S=require("./build_sizes.cjs"),L=require("../lb/ledger_data.cjs"),U=require("../lb/unified_roster.cjs"),P=require("../lb/tabletop_roster.cjs"),{STARTS}=require("../lb/starts.cjs");
const read=n=>fs.readFileSync(path.join(__dirname,"../reference",n),"utf8"),books=STARTS[0].books,sum=(a,f)=>a.reduce((n,x)=>n+f(x),0);
assert.equal(fs.readFileSync(A.FILE,"utf8"),A.text(),"armies.json is out of date");
const lists=JSON.parse(fs.readFileSync(A.FILE)),refs=P.references(Object.fromEntries(Object.entries(books.prices).map(([t,f])=>[t,read(f)]))),x=L.make(JSON.parse(read(books.ledger)),refs,lists);
const cohorts=U.partition(x.ledger,{baseline:"ready",assumption:"Check",grades:"one-grade-2026-12-23"}),mounted=c=>/[HLC][CA]$/.test(c.code??"");let good=0;
for(const f of x.ledger.factions){const name=f.faction,mine=cohorts.filter(c=>c.faction===name),men=sum(mine.filter(c=>c.domain==="personnel"),c=>c.quantity),want=A.size.get(name),entry=lists.peoples.find(p=>p.people===name);
 assert.ok(["source","derived","guess"].includes(entry.mark)&&entry.reason,name);
 // The 1693 lists were rounded to whole companies, so they miss the size worked out from the people by a few men.
 if(entry.troops)assert.equal(men,want,name);else if(want)assert.ok(Math.abs(men-want)<=want*.01,name+": "+men+" for "+want);
 assert.equal(sum(mine.filter(c=>c.kind==="pairedMount"),c=>c.quantity),sum(mine.filter(mounted),c=>c.quantity),name+": a horse for every rider");
 for(const c of mine.filter(c=>["ordinary","hero","artillery"].includes(c.kind)))for(const system of ["SBG","WotR"])assert.ok(x.refs.some(r=>r.system===system&&r.faction===name&&r.pool===c.profile&&r.points>0),name+" has no "+system+" price for "+c.profile);
 good+=men}
const harad=sum(["Near Harad","Far Harad"],n=>x.ledger.factions.find(f=>f.faction===n).audit.grossPeople);assert.ok(Math.abs(harad-A.size.get("Harad"))<=10);
const names=x.ledger.factions.flatMap(f=>f.heroes.map(h=>h.role));assert.equal(new Set(names).size,names.length-1,"only the King's Champions stand in two lists");
for(const dead of ["Celebrimbor","Ciryatur","Durin III"])assert.ok(!names.some(n=>n.startsWith(dead)),dead);
const p=JSON.parse(fs.readFileSync(path.join(__dirname,"people.json"))),e=S.elves(p).Lórinand,all=S.build(p).peoples.find(r=>r.people==="Lórinand").residents.middle;assert.ok(Math.abs(e.own+e.refugees+e.south-all)<2,"the Elves of Lórinand");
for(const [n] of A.size)assert.ok(n==="Harad"||x.ledger.factions.some(f=>f.faction===n),"no army for "+n);
console.log("PASS: "+x.ledger.factions.length+" armies, "+good+" people, "+names.length+" kinds of hero; sizes, horses, prices and heroes check out.");

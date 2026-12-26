"use strict";
// Army lists as plain numbers (ledger_data.cjs), checked by building the peoples of 1693 again from their numbers.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
const L=require("./ledger_data.cjs"),U=require("./unified_roster.cjs"),P=require("./tabletop_roster.cjs"),{STARTS}=require("./starts.cjs");
const read=n=>fs.readFileSync(path.join(__dirname,"../reference",n),"utf8"),books=STARTS[0].books,old=JSON.parse(read(books.ledger)),before=JSON.stringify(old);
const refs=P.references(Object.fromEntries(Object.entries(books.prices).map(([t,f])=>[t,read(f)]))),options={baseline:"ready",assumption:"Check",grades:"one-grade-2026-12-23"};
const total=(ledger,name,by)=>{const out={};for(const c of U.partition(ledger,options).filter(c=>c.faction===name&&!c.conditional)){const k=by(c);out[k]=(out[k]??0)+c.quantity}return out};
const ordered=o=>Object.fromEntries(Object.entries(o).sort(([a],[b])=>a<b?-1:1));
// Plain numbers say nothing of trolls, wolves, chariots, mûmakil, scribes or the Dwarf king's champions.
const plain=f=>!f.nativeAssets.length&&f.specialAssets.every(a=>a.unit==="engine")&&f.heroes.every(h=>h.id!=="king")&&!f.remainderPeople.some(r=>/scribe|marauder/.test(r.id));
const entry=f=>({people:f.faction,troops:Object.fromEntries(Object.values(f.sourceGroups).map(g=>[g.id,g.quantity])),engines:Object.fromEntries(f.specialAssets.map(a=>[a.id,a.quantity])),heroes:f.heroes.map(h=>h.role)});
const some=old.factions.filter(plain);assert.ok(some.length>=20);let n=0;const t=(name,f)=>{f();n++;console.log("PASS "+name)};
t("1693 peoples kept as they are come out the same",()=>{const x=L.make(old,refs,{peoples:old.factions.map(f=>({people:f.faction,as1693:true}))});
 assert.deepEqual(x.ledger.factions,old.factions);assert.deepEqual(x.ledger.auditSum,old.auditSum);const lines=a=>a.map(r=>JSON.stringify(r)).sort().join();assert.ok(lines(x.refs)===lines(refs.filter(r=>!r.independent)),"the prices changed")});
t(some.length+" peoples of 1693 built again from their numbers: the same soldiers, horses, crews, engines and heroes",()=>{const x=L.make(old,refs,{peoples:some.map(entry)});
 for(const f of some){const by=c=>[c.profile,c.code??"",c.domain,["embedded","magic","ordinary"].includes(c.kind)?"soldiers":c.kind].join("|");
  assert.deepEqual(ordered(total(x.ledger,f.faction,by)),ordered(total(old,f.faction,by)),f.faction);
  const mine=x.ledger.factions.find(y=>y.faction===f.faction);for(const k of Object.keys(old.auditSum))assert.equal(mine.audit[k],f.audit[k],f.faction+" "+k);
  // Officers follow the share of the largest army with that troop, so a small one may differ by a man or two.
  const officers=c=>c.profile+"|"+c.label,a=total(x.ledger,f.faction,officers),b=total(old,f.faction,officers);
  for(const k of Object.keys(b))if(/Captain|Banner|Musician/.test(k))assert.ok(Math.abs((a[k]??0)-b[k])<=Math.max(2,b[k]*.03),f.faction+" "+k+": "+a[k]+" for "+b[k])}});
t("a new people has names, prices and a general of its own",()=>{const x=L.make(old,refs,{peoples:[{people:"A new people",troops:{num:7200,westknight:300},engines:{avenger:4},heroes:["Elrond",{name:"A new captain",general:"AC",note:"Check",SBG:{profile:"Captain of Numenor",points:60},WotR:{profile:"Captain",points:125}}]}]});
 const cohorts=U.partition(x.ledger,options);assert.equal(x.ledger.auditSum.grossPeople,7200+300+40+2);assert.equal(x.ledger.auditSum.grossAnimals,300);
 for(const c of cohorts.filter(c=>!["crew","pairedMount"].includes(c.kind)))for(const system of ["SBG","WotR"])assert.ok(x.refs.some(r=>r.system===system&&r.faction==="A new people"&&r.pool===c.profile&&r.points>0),c.profile+" "+system);
 assert.equal(new Set(x.refs.map(r=>r.table+":"+r.line)).size,x.refs.length);assert.ok(x.ledger.generals.some(g=>g[0]==="A new captain"&&g[2]===6))});
t("1693 peoples can be joined under a new name, and can have the heroes of another year",()=>{const orcs=["Northern mountain Orcs","Iron Hills Orcs"],x=L.make(old,refs,{peoples:[{people:"Mountain Orcs",as1693:orcs},{people:"Mordor",as1693:true,heroes:["Sauron",{name:"Nazgûl",count:9,SBG:{profile:"Ringwraith",points:55},WotR:{profile:"Ringwraith",points:50}}]},{people:"Khazad-dûm",as1693:true,heroes:[{name:"King",like:"Durin III (Dáin stand-in)",general:"AL"}]}]});
 const by=c=>[c.profile,c.label,c.kind].join("|"),both={};for(const o of orcs)for(const [k,n] of Object.entries(total(old,o,by)))both[k]=(both[k]??0)+n;assert.deepEqual(ordered(total(x.ledger,"Mountain Orcs",by)),ordered(both));
 const heroes=f=>total(x.ledger,f,c=>c.kind==="hero"?c.profile:"others"),gross=f=>old.factions.find(y=>y.faction===f).audit.grossPeople;assert.equal(heroes("Mordor")["named:Nazgûl"],9);assert.equal(heroes("Mordor")["named:Sauron"],1);
 assert.equal(heroes("Khazad-dûm")["named:King"],1);assert.equal(heroes("Khazad-dûm").king,1);assert.equal(x.ledger.auditSum.grossPeople,gross("Mordor")+9+gross("Khazad-dûm")+orcs.reduce((n,o)=>n+gross(o),0));
 for(const [f,p] of [["Mordor","named:Nazgûl"],["Khazad-dûm","named:King"],["Mountain Orcs","gob"]])for(const system of ["SBG","WotR"])assert.ok(x.refs.some(r=>r.system===system&&r.faction===f&&r.pool===p&&r.points>0),p+" "+system)});
t("what the books do not know is refused",()=>{const bad=(p,m)=>assert.throws(()=>L.make(old,refs,{peoples:[p]}),m);
 bad({people:"A",troops:{nobody:5}},/no troop type nobody/);bad({people:"A",troops:{num:1.5}},/whole number/);bad({people:"A",troops:{num:100},engines:{orc:1}},/no engine orc/);
 bad({people:"A",troops:{num:100},heroes:["Nobody"]},/no prices for Nobody/);bad({people:"A",as1693:true},/no 1693 list/);bad({people:"A",troops:{}},/no soldiers/)});
assert.equal(JSON.stringify(old),before,"the 1693 ledger is left alone");console.log("PASS army lists: "+n+" checks");

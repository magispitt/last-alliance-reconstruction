"use strict";
// The war overview reads sides, losses, land and events from a small hand-made campaign, and from the real opening.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");const root={};
for(const n of ["runtime.js","engine-tactical.js","engine-campaign.js","data-ledger.js","data-geography.js","data-map.js","data-hydro.js","data-prices.js","data-opening.js","war_report.js"])new Function("globalThis",fs.readFileSync(path.join(__dirname,n),"utf8"))(root);
const W=root.EVSWars,E=root.EVS;let n=0;const t=(name,f)=>{f();n++;console.log("PASS "+name)};
const names={realm:f=>f,place:h=>"hex "+h,date:t=>"month "+t};
// A and B fight C from the opening. D joins C in month 2 by agreement. E and F are at peace again; G is on its own.
const lot=(id,cohortId,owner,status,quantity,origin="genesis",battleId)=>({id,cohortId,owner,custodian:owner,status,quantity,origin,...(battleId?{battleId}:{})});
const site=(id,owner,production)=>({id,hex:id,owner,production}),opening=[site("a1","A",60),site("a2","A",40),site("c1","C",50),site("c2","C",0),site("d1","D",10)];
const fixture=()=>({
 turn:4,day:120,rules:{monthDays:30},factions:["A","B","C","D","E","F","G"],
 genesis:{relations:[{a:"A",b:"C",kind:"hostile"},{a:"B",b:"C",kind:"hostile"},{a:"E",b:"F",kind:"neutral"}],sites:opening,releaseTurn:{B:9}},
 relations:[{a:"A",b:"C",kind:"hostile"},{a:"B",b:"C",kind:"hostile"},{a:"D",b:"A",kind:"hostile"},{a:"E",b:"F",kind:"neutral"}],
 // c-old took a2 and has since merged into c-army; A has lost a1 to D and won c1.
 sites:[site("a1","D",0),site("a2","C",0),site("c1","A",0),site("c2","C",0),site("d1","D",10)],
 groups:[{id:"a-army",owner:"A"},{id:"c-army",owner:"C"},{id:"d-army",owner:"D"}],
 engagements:[{id:"x1",hex:"5,5",status:"settled",field:1},{id:"x2",hex:"6,6",status:"cancelled"}],
 events:[
  {id:"1",kind:"capture-site",turn:1,site:"a2",group:"c-old"},{id:"2",kind:"capture-site",turn:1,site:"c1",group:"a-army"},
  {id:"3",kind:"relation",turn:1,a:"E",b:"F",relation:"hostile"},{id:"4",kind:"diplomacy",action:"negotiate",request:"truce",turn:2,a:"E",b:"F",result:{agreement:true}},
  {id:"5",kind:"diplomacy",action:"negotiate",request:"join-war",turn:2,a:"C",b:"D",opponent:"A",result:{agreement:true}},
  {id:"6",kind:"merge",turn:2,group:"c-old",into:"c-army"},{id:"7",kind:"capture-site",turn:3,site:"a1",group:"d-army"}],
 roster:{cohorts:[..."ABCDEFG"].map(f=>({id:f,domain:"personnel"})).concat({id:"horse",domain:"creature"}),
  battles:[{id:"x1",manifest:{day:30},sides:[["A"],["C"]]}],
  events:[{id:"e0",day:0},{id:"fight",day:30}],
  lots:[lot("1","A","A","ready",800),lot("2","A","A","dead",150,"fight","x1"),lot("3","A","A","captured",50,"fight","x1"),lot("4","B","B","ready",300),lot("5","C","C","wounded",90),lot("6","C","C","dead",40,"fight","x1"),lot("7","C","C","inactive",999),lot("8","D","D","ready",500),lot("9","D","D","dead",7,"e0"),lot("10","horse","A","dead",60,"fight","x1")]}});
const side=(w,f)=>w.sides.find(x=>x.realms.includes(f));

t("sides follow who fights whom, and peace ends a war",()=>{const all=W.wars(fixture());assert.equal(all.length,1);const w=all[0];
 assert.deepEqual(w.sides.map(x=>x.realms.slice().sort()),[["A","B"],["C","D"]]);assert.equal(w.since,0)});
t("losses count people killed, captured or missing since the realm went to war",()=>{const w=W.wars(fixture())[0];
 assert.equal(side(w,"A").lost,200);assert.equal(side(w,"C").lost,40,"D's 7 dead fell before it joined");});
t("under arms leaves out civilians and forces that have not arrived",()=>{const w=W.wars(fixture())[0];assert.equal(side(w,"A").arms,800);assert.equal(side(w,"C").arms,590)});
t("land is the change in yield since each realm went to war",()=>{const w=W.wars(fixture())[0];
 // A went from 100 to 50 (c1); C from 50 to 40 (a2) and D from 10 to 70 (a1).
 assert.equal(side(w,"A").gained,-50);assert.equal(W.landText(side(w,"A")),"50% lost");assert.equal(side(w,"C").gained,50);assert.equal(W.landText(side(w,"C")),"83% gained");assert.equal(W.landText({land:0,gained:0}),"unchanged");assert.equal(W.landText({land:0.001,gained:1}),"under 1% gained")});
t("events name the winner and the captor, even one merged away since",()=>{const w=W.wars(fixture())[0];assert.equal(w.battles,1);assert.equal(w.captures,3);
 assert.deepEqual(w.events.map(x=>W.eventText(x,names)).sort(),["month 1: A took hex c1 from C.","month 1: C beat A at hex 5,5. Lost 40 and 200 soldiers.","month 1: C took hex a2 from A.","month 3: D took hex a1 from A."])});
t("a side is named after whoever has been at war longest, however large its later allies are",()=>{const s=fixture();s.roster.lots.find(l=>l.id==="8").quantity=5000;
 s.events.find(e=>e.id==="5").turn=0;const w=W.wars(s)[0];assert.equal(side(w,"D").realms[0],"C");assert.equal(side(w,"A").realms[0],"A")});
t("three realms each fighting the other two stand alone",()=>{const s=fixture();s.relations.push({a:"C",b:"D",kind:"hostile"});s.relations=s.relations.filter(r=>r.b!=="C"||r.a!=="B");assert.deepEqual(W.wars(s)[0].sides.map(x=>x.realms),[["A"],["C"],["D"]])});
t("no wars, no entries",()=>{const s=fixture();s.relations=[];assert.deepEqual(W.wars(s),[])});
t("the real opening has its wars, all quiet, and reading them changes nothing",()=>{const s=E.open("p02f-v4").state,before=JSON.stringify(s),all=W.wars(s);assert.equal(JSON.stringify(s),before);
 const w=all.find(w=>side(w,"Mordor"));assert.ok(side(w,"Lindon")&&side(w,"Eregion")&&side(w,"Lindon")!==side(w,"Mordor"));assert.ok(all.every(w=>w.since===0&&!w.events.length&&w.sides.every(x=>!x.lost&&!x.gained)))});
console.log("PASS wars: "+n+" checks");

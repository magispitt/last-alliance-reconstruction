"use strict";
// P12 encounter classification (owner-approved P09 design, DAW p.67 27-cell matrix): when hostile
// formations meet, side stance and current reports select the encounter class and the default ruleset;
// No battle steps the avoiding side back; the referee may override with a recorded reason.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
const root={};
for(const n of ["runtime.js","engine-tactical.js","engine-campaign.js","data-ledger.js","data-geography.js","data-map.js","data-hydro.js","data-prices.js","map_model.js","strategic_orders.js","campaign_command.js","logistics.js","campaign_play.js"])new Function("globalThis",fs.readFileSync(path.join(__dirname,n),"utf8"))(root);
const E=root.EVS,C=root.EVSCommand,P=root.EVSPlay,S=E.context().S,R=E.module("./reconnaissance.cjs"),X=E.module("./encounter_matrix.cjs");
const source=JSON.parse(fs.readFileSync(path.join(__dirname,"..","runs","p09","encounter-matrix.json"),"utf8"));
let n=0;const t=(name,f)=>{f();n++;console.log("PASS "+name)};

t("all 27 cells and every class's default ruleset match the transcribed DAW matrix",()=>{
 assert.deepEqual(source.stanceOrder,X.STANCES);
 for(const table of ["mutualAware","mutualUnaware","unilateralAware"])assert.deepEqual(X.TABLES[table],source.matrix[table],table);
 for(const [id,c] of Object.entries(source.classes))assert.equal(X.CLASSES[id].system,c.system,id);
 const cells=X.cells();assert.equal(cells.length,27);
 assert.equal(cells.filter(c=>c.id==="no-battle").length,13);assert.equal(cells.filter(c=>c.id!=="no-battle").length,14)});
t("unilateral awareness: the aware side is always the row, whichever side it is",()=>{
 for(const a of X.STANCES)for(const b of X.STANCES){
  const one=X.classify([{stance:a,aware:true},{stance:b,aware:false}]),two=X.classify([{stance:b,aware:false},{stance:a,aware:true}]);
  assert.equal(one.id,source.matrix.unilateralAware[X.STANCES.indexOf(a)][X.STANCES.indexOf(b)]);assert.equal(two.id,one.id);
  assert.equal(one.rowSide,0);assert.equal(two.rowSide,1);if(one.surprised!==null)assert.equal(two.surprised,0)}
 assert.equal(X.classify([{stance:"offensive",aware:false},{stance:"defensive",aware:true}]).id,"ambush");
 assert.throws(()=>X.classify([{stance:"bold",aware:true},{stance:"defensive",aware:true}]),/stance and awareness/)});

let war=E.open();
war=E.order(war,{kind:"relation",a:"Dunlending ancestors",b:"Eregion",relation:"hostile",evidence:"P12 regression only"});
war=E.order(war,{kind:"permission",actor:"Eregion",owner:"Men of Minhiriath and Enedwaith",transit:true,supply:false,evidence:"P12 regression only"});
let w=C.add(war,{name:"Dunland raid",kind:"attack",ids:["army-home-05"],target:{type:"hex",id:"75,21"},radius:0,autoLoad:true});
w=C.add(w,{name:"Eregion screen",kind:"assemble",ids:["army-home-06"],target:{type:"hex",id:"74,23"},radius:0,autoLoad:true});
const ic=P.respond(P.advance(w).next,{group:"army-home-06",target:"army-home-05",choice:"intercept"});
let met=P.run(ic.next,{maxMonths:2});for(let i=0;i<4&&met.event.kind==="spotted";i++)met=P.run(met.next,{maxMonths:2});
const hex=met.event.hex,cw=met.next;

t("an interception that both sides saw coming is a pitched battle, fought with Lost Battles by default",()=>{
 assert.equal(met.event.kind,"contact");assert.equal(hex,"74,24");assert.match(met.event.text,/Pitched battle \(LB\)/);
 const e=P.encounter(cw,hex);assert.equal(e.classification.id,"pitched-battle");assert.equal(e.classification.table,"mutualAware");assert.equal(e.recommended,"LB");
 assert.deepEqual(e.sides.map(x=>[x.groups[0],x.stance,x.aware]),[["army-home-05","offensive",true],["army-home-06","offensive",true]]);
 assert.match(P.encounterSummary(e),/^Encounter at 74,24 on march day \d+: Pitched battle \(LB\)/)});
t("stances set by the referee change the class: offensive against evasive is a rearguard action (WotR)",()=>{
 const e=P.encounter(R.posture(cw,"army-home-06",{stance:"evasive"}),hex);assert.equal(e.classification.id,"rearguard-action");assert.equal(e.recommended,"WotR")});
t("a side with no current report on the enemy counts as unaware",()=>{
 const blind={...cw,recon:JSON.parse(JSON.stringify(P.encounter(cw,hex).recon))};assert.equal(blind.recon.cursor,16);delete blind.recon.intel.Eregion["army-home-05"];
 const e=P.encounter(blind,hex);assert.equal(e.sides[1].aware,false);assert.equal(e.classification.table,"unilateralAware");assert.equal(e.classification.rowSide,0);assert.equal(e.classification.id,"deep-envelopment");assert.equal(e.classification.surprised,1)});
t("two defensive armies do not fight: No battle steps the second side back, pauses its orders and leaves no contact",()=>{
 const calm=R.posture(R.posture(cw,"army-home-05",{stance:"defensive"}),"army-home-06",{stance:"defensive"});
 const e=P.encounter(calm,hex);assert.equal(e.classification.id,"no-battle");assert.equal(e.recommended,null);
 const r=P.settleEncounter(calm,hex);assert.match(r.summary,/No battle: army-home-06 to /);
 assert.equal(r.next.state.groups.find(g=>g.id==="army-home-05").hex,hex);assert.notEqual(r.next.state.groups.find(g=>g.id==="army-home-06").hex,hex);
 assert.equal(S.contacts(r.next.state).length,0);assert.ok(C.data(r.next).operations.filter(o=>o.members.some(m=>m.id==="army-home-06")).every(o=>o.paused));
 assert.deepEqual(r.record.matrix,{table:"mutualAware",rowSide:0,id:"no-battle"});assert.equal(r.record.resolution,"separated");assert.ok(S.validate(r.next.state))});
t("the evasive side is the one that steps back",()=>{
 const x=R.posture(R.posture(cw,"army-home-05",{stance:"evasive"}),"army-home-06",{stance:"defensive"}),r=P.settleEncounter(x,hex);
 assert.notEqual(r.next.state.groups.find(g=>g.id==="army-home-05").hex,hex);assert.equal(r.next.state.groups.find(g=>g.id==="army-home-06").hex,hex)});
t("a referee override needs a reason and is recorded with it; save and resume keep the record",()=>{
 assert.throws(()=>P.settleEncounter(cw,hex,{override:{system:"SBG"},reason:""}),/reason/);
 assert.throws(()=>P.settleEncounter(cw,hex,{override:{id:"siege"},reason:"walls"}),/Unknown class/);
 const r=P.settleEncounter(cw,hex,{override:{system:"SBG"},reason:"Small table; play the vanguard clash"});
 assert.equal(r.record.class,"pitched-battle");assert.equal(r.record.system,"SBG");assert.equal(r.record.reason,"Small table; play the vanguard clash");assert.match(r.summary,/Referee override/);
 assert.equal(S.contacts(r.next.state).length,1,"a battle class leaves the armies in contact for the battle desk");
 const back=E.resume(E.serialize(r.next));assert.deepEqual(back.recon.encounters,r.next.recon.encounters);assert.equal(back.recon.encounters.length,1);
 const plain=P.settleEncounter(cw,hex);assert.equal(plain.record.system,"LB");assert.ok(!("override" in plain.record))});
t("a classification needs every formation on a side to share one stance; otherwise the referee rules",()=>{
 const e={hex:"x",day:1,sides:[{side:0,owners:["A"],groups:["a1","a2"],people:1,stance:null,aware:true},{side:1,owners:["B"],groups:["b"],people:1,stance:"defensive",aware:true}],classification:null,unresolved:["Side 0 (A) has mixed stances: a1 offensive, a2 evasive"]};
 assert.match(P.encounterSummary(e),/needs a referee ruling[\s\S]*mixed stances/)});
console.log(n+" P12 encounter checks passed");

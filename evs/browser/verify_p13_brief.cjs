"use strict";
// P13 battle brief: from a generated encounter, list the participating formations on each side with
// commanders, ready troops, food and stance; possible reinforcements with arrival days (never
// auto-involved); bystanders; terrain, garrison, objectives and exceptions; and a guided roster request
// that reserves every ready troop of the participants without hand-picking lots.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
const root={};
for(const n of ["runtime.js","engine-tactical.js","engine-campaign.js","data-ledger.js","data-geography.js","data-map.js","data-hydro.js","data-prices.js","map_model.js","strategic_orders.js","campaign_command.js","logistics.js","campaign_play.js"])new Function("globalThis",fs.readFileSync(path.join(__dirname,n),"utf8"))(root);
const E=root.EVS,C=root.EVSCommand,P=root.EVSPlay,K=E.context(),S=K.S,R=E.module("./reconnaissance.cjs");
let n=0;const t=(name,f)=>{f();n++;console.log("PASS "+name)};
const lotOf=(w,g,re)=>w.state.roster.lots.find(l=>l.place==="group:"+g&&l.status==="ready"&&re.test(String(w.state.roster.cohorts.find(c=>c.id===l.cohortId).stockId)));
function scenario(split){
 let war=E.open();
 war=E.order(war,{kind:"relation",a:"Dunlending ancestors",b:"Eregion",relation:"hostile",evidence:"P13 regression only"});
 war=E.order(war,{kind:"permission",actor:"Eregion",owner:"Men of Minhiriath and Enedwaith",transit:true,supply:false,evidence:"P13 regression only"});
 if(split){const g=war.state.groups.find(g=>g.id==="army-home-06"),l=lotOf(war,"army-home-06",split.stock),q=split.half?Math.floor(l.quantity/2):l.quantity;
  war=E.order(war,{kind:"split",group:"army-home-06",newGroup:"army-p13-detached",capacity:Math.floor(g.capacity*.3),stock:Math.floor(g.stock*.3),moves:[{lotId:l.id,quantity:q}],reason:"P13 synthetic fixture"})}
 let w=C.add(war,{name:"Dunland raid",kind:"attack",ids:["army-home-05"],target:{type:"hex",id:"75,21"},radius:0,autoLoad:true});
 w=C.add(w,{name:"Eregion screen",kind:"assemble",ids:["army-home-06"],target:{type:"hex",id:"74,23"},radius:0,autoLoad:true});
 if(split)w=C.add(w,{name:"Eregion detachment",kind:"assemble",ids:["army-p13-detached"],target:{type:"hex",id:"74,22"},radius:0,autoLoad:true});
 const ic=P.respond(P.advance(w).next,{group:"army-home-06",target:"army-home-05",choice:"intercept"});
 let r=P.run(ic.next,{maxMonths:2});for(let i=0;i<5&&r.event.kind==="spotted";i++)r=P.run(r.next,{maxMonths:2});
 assert.equal(r.event.kind,"contact");return {w:r.next,hex:r.event.hex};
}
const ready=(w,g)=>w.state.roster.lots.filter(l=>l.place==="group:"+g&&l.status==="ready");
const base=scenario(null),b=P.brief(base.w,base.hex);
t("the actual Dunland interception produces a brief with both forces, context, objectives and a ready roster request",()=>{
 assert.equal(b.hex,"74,24");assert.equal(b.terrain,"open");assert.equal(b.encounter.id,"pitched-battle");assert.equal(b.system,"LB");
 assert.deepEqual(b.sides.map(x=>x.groups.map(g=>g.id)),[["army-home-05"],["army-home-06"]]);
 assert.equal(b.sides[0].groups[0].troops.reduce((n,x)=>n+x.quantity,0),9924);assert.equal(b.sides[1].groups[0].troops.reduce((n,x)=>n+x.quantity,0),2337);
 assert.ok(b.sides.every(x=>x.groups.every(g=>g.foodDays>0&&g.stance==="offensive")));
 assert.match(b.objectives[0],/hold the field/);assert.match(b.objectivesNote,/gameplay parameters/);
 assert.deepEqual(b.reinforcements,[]);assert.deepEqual(b.exceptions,[]);assert.deepEqual([...b.request.groups].sort(),["army-home-05","army-home-06"]);
 const text=P.briefText(b);assert.match(text,/^Battle brief: 74,24, March S\.A\. 1693, march day 16/);assert.match(text,/Ready to reserve: \d+ roster component\(s\) from 2 formation\(s\)/)});
t("reserving the brief's request commits every ready troop of both armies in one engine-validated battle",()=>{
 const q=K.C.battleOrder(base.w,K.ledger,K.refs,b.request.request,b.request.groups,b.request.componentGroups);
 const res=q.trial.state.engagements.find(e=>e.id===b.request.request.reservation?.id||e.id===b.request.request.id);assert.equal(res?.status,"reserved");assert.equal(res.hex,"74,24");
 const before=["army-home-05","army-home-06"].reduce((n,g)=>n+ready(base.w,g).reduce((m,l)=>m+l.quantity,0),0),after=["army-home-05","army-home-06"].reduce((n,g)=>n+ready(q.trial,g).reduce((m,l)=>m+l.quantity,0),0);
 assert.equal(before,12261);assert.ok(after<before,"committed troops leave the ready pool")});
t("the ruleset can be switched: an SBG request is built from the same participants",()=>{
 const s=P.brief(base.w,base.hex,{system:"SBG",id:"brief-sbg"});assert.equal(s.system,"SBG");assert.equal(s.recommended,"LB");assert.equal(s.request.request.id,"brief-sbg");assert.match(P.briefText(s),/Ruleset: SBG \(recommended LB\)/)});
t("an allied formation nearby is a possible reinforcement with arrival days, not a participant",()=>{
 const x=scenario({stock:/^\["Eregion","ha"/}),bb=P.brief(x.w,x.hex);
 assert.deepEqual(bb.sides[1].groups.map(g=>g.id),["army-home-06"]);assert.equal(bb.reinforcements.length,1);
 const r=bb.reinforcements[0];assert.equal(r.id,"army-p13-detached");assert.equal(r.side,1);assert.equal(r.distance,2);assert.ok(r.days>0&&r.days<=10);
 assert.ok(!bb.request.groups.includes("army-p13-detached"));assert.match(P.briefText(bb),/Possible reinforcements \(not committed\):[\s\S]*army-p13-detached[\s\S]*day\(s\) to arrive/)});
t("three armies in one hex: both allied formations join their side; mixed stances are flagged for the referee",()=>{
 const x=scenario({stock:/^\["Eregion","ha"/}),y=JSON.parse(JSON.stringify(x.w));y.state.groups.find(g=>g.id==="army-p13-detached").hex=x.hex;assert.ok(S.validate(y.state));
 const bb=P.brief(y,x.hex);assert.deepEqual(bb.sides[1].groups.map(g=>g.id),["army-home-06","army-p13-detached"]);assert.equal(bb.encounter,null);
 assert.ok(bb.exceptions.some(e=>/mixed stances/.test(e)));assert.deepEqual([...bb.request.groups].sort(),["army-home-05","army-home-06","army-p13-detached"]);
 const aligned=R.posture(y,"army-p13-detached",{stance:"offensive"}),ab=P.brief(aligned,x.hex);assert.equal(ab.encounter.id,"pitched-battle");assert.deepEqual(ab.exceptions,[]);
 const q=K.C.battleOrder(aligned,K.ledger,K.refs,ab.request.request,ab.request.groups,ab.request.componentGroups);assert.ok(q.trial.state.engagements.some(e=>e.status==="reserved"))});
t("one troop source split across two armies on a side is an exception, not a silent merge",()=>{
 const x=scenario({stock:/^\["Eregion","he"/,half:true}),y=JSON.parse(JSON.stringify(x.w));y.state.groups.find(g=>g.id==="army-p13-detached").hex=x.hex;
 const bb=P.brief(R.posture(y,"army-p13-detached",{stance:"offensive"}),x.hex);assert.equal(bb.request,null);assert.ok(bb.exceptions.some(e=>/Automatic roster request failed[\s\S]*merge them first/.test(e)),bb.exceptions.join("|"))});
t("bystanders on neither side are listed, never involved",()=>{
 const bb=P.brief(base.w,base.hex,{reach:8});assert.ok(bb.nonparticipants.some(x=>x.id==="army-home-40"));assert.ok(!bb.reinforcements.some(x=>x.id==="army-home-40"));assert.ok(bb.exceptions.some(e=>/neither side[\s\S]*army-home-40/.test(e)))});
t("No battle gives no reservation",()=>{
 const calm=R.posture(R.posture(base.w,"army-home-05",{stance:"defensive"}),"army-home-06",{stance:"defensive"}),bb=P.brief(calm,base.hex);
 assert.equal(bb.request,null);assert.ok(bb.exceptions.some(e=>/^No battle/.test(e)));assert.deepEqual(bb.objectives,[])});
t("setup sheets carry the brief: encounter, objectives, each side's stance and awareness, reinforcements (P14 polish)",()=>{
 const q=K.C.battleOrder(base.w,K.ledger,K.refs,b.request.request,b.request.groups,b.request.componentGroups),after=P.brief(q.trial,base.hex,{request:false});
 assert.equal(after.request,null);assert.equal(after.encounter.id,"pitched-battle");
 const c=P.packetContext(after);assert.match(c.encounter,/Pitched battle/);assert.equal(c.objectives.length,1);assert.match(c.sideNotes[0],/offensive, aware of the enemy; army-home-05, 44 days of food/);
 const T=E.module("./tabletop_packet.cjs"),html=T.html(T.packet(q.manifest,null,{context:{sides:["Dunland","Eregion"],...c}}));
 assert.match(html,/<h2>Objectives<\/h2><ul><li>Both sides: hold the field/);assert.match(html,/Encounter: <b>Pitched battle \(all vs all\)<\/b>/);assert.match(html,/<h2>Eregion<\/h2><p class=note>offensive, aware of the enemy; army-home-06/)});
console.log(n+" P13 brief checks passed");

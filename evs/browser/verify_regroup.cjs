"use strict";
// Armies of one people that joined for a battle part again afterwards: who gets what, what is conserved, and when.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");const root={};
for(const n of ["runtime.js","engine-tactical.js","engine-campaign.js","data-ledger.js","data-opening.js","data-geography.js","data-map.js","data-hydro.js","data-prices.js","map_model.js","strategic_orders.js","campaign_command.js","logistics.js","campaign_play.js"])new Function("globalThis",fs.readFileSync(path.join(__dirname,n),"utf8"))(root);
const E=root.EVS,C=root.EVSCommand,P=root.EVSPlay,L=root.EVSLogistics,S=E.context().S;
let n=0;const t=(name,f)=>{f();n++;console.log("PASS "+name)};
const base=L.configure(E.open("p02f-v4"),{enabled:true,build:true}),group=(w,id)=>w.state.groups.find(g=>g.id===id),A="p02b-home-27-003",B="p02b-home-27-004",X="p02b-home-27-005",hex=group(base,A).hex;
const has=(w,id)=>{const m={};for(const l of w.state.roster.lots)if(l.place==="group:"+id)m[l.cohortId+"|"+l.status]=(m[l.cohortId+"|"+l.status]??0)+l.quantity;return Object.fromEntries(Object.entries(m).sort())};
const soldiers=new Set(base.state.roster.cohorts.filter(c=>c.domain==="personnel").map(c=>c.id));
const people=(w,ids,st)=>w.state.roster.lots.filter(l=>soldiers.has(l.cohortId)&&ids.some(id=>l.place==="group:"+id)&&(!st||l.status===st)).reduce((n,l)=>n+l.quantity,0);
const names=w=>{const m=root.EVSMapModel.make(w,S);return w.state.groups.filter(g=>g.owner==="Mordor").map(g=>g.id+"="+m.armyName(g.id)).sort()};
const march=C.add(base,{name:"March",kind:"reinforce",ids:[A,B],target:{type:"hex",id:"133,13"},radius:0,autoLoad:true,finiteMarch:true,transportEvidence:"regression"}),op=C.data(march).operations[0].id;
const join=(w,...ids)=>ids.reduce((w,id)=>{const o=C.data(w).operations.find(o=>o.members.some(m=>m.id===id))?.id??null;return P.joinFor(C.release(w,[id]).next,id,A,hex,o)},w);
t("three armies that join and part unharmed are exactly as they were, names, food and orders included",()=>{
 const one=join(march,B,X);assert.ok(!group(one,B)&&!group(one,X));const r=P.regroup(one);assert.deepEqual(r.parted.map(x=>x.id).sort(),[B,X]);
 for(const id of [A,B,X]){assert.deepEqual(has(r.next,id),has(base,id));assert.equal(group(r.next,id).capacity,group(base,id).capacity);assert.ok(Math.abs(group(r.next,id).stock-group(base,id).stock)<=2)}
 assert.equal([A,B,X].reduce((n,id)=>n+group(r.next,id).stock,0),[A,B,X].reduce((n,id)=>n+group(base,id).stock,0));
 assert.deepEqual(names(r.next),names(base));assert.deepEqual(C.data(r.next).operations.find(o=>o.id===op).members.map(m=>m.id).sort(),[A,B]);
 assert.deepEqual(P.regroup(r.next).parted,[]);const back=E.resume(E.save(r.next));assert.deepEqual(has(back,B),has(base,B));assert.deepEqual(P.regroup(back).parted,[])});
// Losses as a battle leaves them: some of every lot scattered (test fixture, never saved).
const hurt=(w,share,to)=>{let k=0;const lots=w.state.roster.lots.flatMap(l=>{if(l.place!=="group:"+A||l.status!=="ready"||!soldiers.has(l.cohortId))return [l];const q=Math.floor(l.quantity*share);return q?[...(l.quantity>q?[{...l,quantity:l.quantity-q}]:[]),{...l,id:l.id+"#"+k++,quantity:q,status:to}]:[l]});return {...w,state:{...w.state,roster:{...w.state.roster,lots}}}};
t("scattered troops are shared in the proportion each army brought, and nobody is made or lost",()=>{
 const one=hurt(join(base,B),.5,"regrouping"),r=P.regroup(one);assert.equal(r.parted.length,1);
 for(const st of ["ready","regrouping"])assert.equal(people(r.next,[A,B],st),people(one,[A],st));
 for(const id of [A,B]){const f=people(r.next,[id],"regrouping")/people(r.next,[id]);assert.ok(Math.abs(f-.5)<.02,id+" "+f)}
 assert.equal(group(r.next,A).stock+group(r.next,B).stock,group(one,A).stock);assert.ok(group(r.next,B).stock<=group(r.next,B).capacity)});
t("an army whose troops are all gone is not brought back",()=>{
 const one=join(base,B),e=one.state.events.at(-1),gone={...one,state:{...one.state,events:[...one.state.events.slice(0,-1),{...e,joined:{...e.joined,group:{...e.joined.group,troops:{}}}}]}},r=P.regroup(gone);
 assert.deepEqual(r.parted,[]);assert.equal(r.next,gone)});
t("armies stay joined while the enemy is still there, and part when Continue finds the ground clear",()=>{
 const one=join(base,B),foe="p02b-home-06-001",met={...one,state:{...one.state,groups:one.state.groups.map(g=>g.id===foe?{...g,hex}:g)}};
 assert.equal(P.contacts(met).length,1);assert.equal(P.regroup(met).next,met);
 const r=P.run(one,{maxMonths:1,idleMonth:true});assert.ok(group(r.next,B));assert.ok(r.monthly[0].results.some(x=>/separate again/.test(x)))});
t("an ordinary merge the referee orders is left alone",()=>{const w=E.order(base,{kind:"merge",group:B,into:A,reason:"regression"});assert.equal(P.regroup(w).next,w)});
console.log(n+" regroup checks passed");

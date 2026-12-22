"use strict";
// A force under one attack order meets the enemy together: contact by its first army does not leave the rest of
// the force a hex behind when they reach the same hex on the same march day. Nobody else moves after contact.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");const root={};
for(const n of ["runtime.js","engine-tactical.js","engine-campaign.js","data-ledger.js","data-opening.js","data-geography.js","data-map.js","data-hydro.js","data-prices.js","map_model.js","strategic_orders.js","campaign_command.js","logistics.js","campaign_play.js"])new Function("globalThis",fs.readFileSync(path.join(__dirname,n),"utf8"))(root);
const E=root.EVS,C=root.EVSCommand,S=E.context().S,evidence="attack-together regression";
let w=E.open("p02f-v4");const s=w.state,find=id=>s.groups.find(g=>g.id===id);
const force=["p02b-home-06-003","p02b-home-07-001"],from=find(force[0]).hex;assert.equal(find(force[1]).hex,from);
const foe=s.groups.filter(g=>g.owner==="Dunlending ancestors").sort((a,b)=>C.distance(a.hex,from)-C.distance(b.hex,from))[0];
w=E.order(w,{kind:"relation",a:"Eregion",b:"Dunlending ancestors",relation:"hostile",evidence});
for(const owner of root.EVSOrders.passageOwners(w.state,"Eregion",from,foe.hex))w=E.order(w,{kind:"permission",actor:"Eregion",owner,transit:true,supply:false,evidence});
const attack=ids=>{let x=w;for(const [i,m] of ids.entries())x=C.add(x,{name:"Attack "+i,kind:"attack",ids:m,target:{type:"hex",id:foe.hex},radius:0,autoLoad:true,transportEvidence:evidence});return C.execute(x,null,null,{stopOnContact:true})};
const at=(r,id)=>r.next.state.groups.find(g=>g.id===id);
const r=attack([force]);
assert.ok(r.contact);assert.equal(r.contact.hex,foe.hex);assert.equal(r.calendar.mode,"day by day");
for(const id of force){assert.equal(at(r,id).hex,foe.hex,id+" was left behind");assert.equal(at(r,id).marchDays,r.calendar.meeting.day,"a later day was used");assert.ok(r.contact.groups.includes(id))}
assert.ok(S.validate(r.next.state)!==false);
const split=attack([[force[0]],[force[1]]]);
assert.equal(split.contact.hex,foe.hex);assert.equal(split.contact.groups.filter(id=>force.includes(id)).length,1,"armies under separate orders still stop at first contact");
console.log("PASS one force, one arrival: both armies met the enemy at "+foe.hex+" on march day "+r.calendar.meeting.day);

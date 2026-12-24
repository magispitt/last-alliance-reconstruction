"use strict";
// P02F-v9: v8 with only Lindon and Eregion at war with Mordor at the start; Khazad-dûm and the mainland Númenóreans can
// be called in by their allies, and with Erebor in the hands of the Iron Hills Dwarves. Nothing else may differ.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");const root={};
for(const n of ["runtime.js","engine-tactical.js","engine-campaign.js","data-ledger.js","data-opening.js","data-geography.js","data-map.js","data-hydro.js","data-prices.js","map_model.js","strategic_orders.js","diplomacy_ui.js","campaign_command.js","logistics.js","campaign_play.js","suggest_diplomacy.js"])new Function("globalThis",fs.readFileSync(path.join(__dirname,n),"utf8"))(root);
const E=root.EVS,S=E.context().S,v8=E.open("p02f-v8").state,w=E.open("p02f-v9"),s=w.state,ALLIES=["Khazad-dûm","Mainland Númenóreans"];let n=0;const t=(name,f)=>{f();n++;console.log("PASS "+name)};
const foes=x=>x.relations.filter(r=>r.kind==="hostile"&&[r.a,r.b].includes("Mordor")).map(r=>r.a==="Mordor"?r.b:r.a).sort();
t("only Lindon, Eregion and the relief still at sea are at war with Mordor",()=>{assert.equal(s.genesis.openingVersion,"p02f-v9");assert.deepEqual(foes(s),["Eregion","Lindon","Númenórean relief (1700)"]);assert.equal(foes(v8).length,5)});
t("those who can be called in are still allies of the Elves",()=>{for(const a of ALLIES){assert.equal(S.relation(s,a,"Mordor"),"neutral");for(const b of ["Lindon","Eregion"])assert.equal(S.relation(s,a,b),"allied")}});
const LAND=["136,-41","137,-42"],IRON="Iron Hills",DEPOT="p02c-139,-39",site=(x,id)=>x.sites.find(d=>d.id===id),people=(x,f)=>{const kind=new Map(x.roster.cohorts.map(c=>[c.id,c.domain]));return x.roster.lots.filter(l=>l.owner===f&&kind.get(l.cohortId)==="personnel").reduce((n,l)=>n+l.quantity,0)};
t("Erebor belongs to the Iron Hills Dwarves, without a town, with its soldiers and food",()=>{for(const id of LAND){const h=s.hexes.find(h=>h.id===id);assert.equal(h.owner,IRON);assert.equal(h.claim,IRON);assert.equal(h.archiveOwner,"Northmen");assert.ok(!s.sites.some(d=>d.hex===id))}
 assert.equal(people(v8,IRON),5646);assert.equal(people(s,IRON),5784);assert.equal(people(s,"Northmen"),people(v8,"Northmen"));
 const home=site(s,"home-15"),army=s.groups.find(g=>g.owner===IRON),{stock,capacity,production,recruitCap,referenceReserve}=home;assert.deepEqual({stock,capacity,production,recruitCap,referenceReserve},{stock:347040,capacity:725237,production:378197,recruitCap:5784,referenceReserve:5784});assert.equal(army.stock,60*S.demand(s,army));
 assert.equal(site(s,DEPOT).production,335394);assert.equal(site(s,DEPOT).capacity,335394)});
t("nothing else differs from v8",()=>{const mine=x=>x.owner===IRON;
 assert.deepEqual(s.groups.filter(g=>!mine(g)),v8.groups.filter(g=>!mine(g)));assert.deepEqual(s.sites.filter(d=>!mine(d)&&d.id!==DEPOT),v8.sites.filter(d=>!mine(d)&&d.id!==DEPOT));
 assert.deepEqual(s.hexes.filter(h=>!LAND.includes(h.id)),v8.hexes.filter(h=>!LAND.includes(h.id)));assert.deepEqual(s.permissions,v8.permissions);
 const rest=x=>x.roster.lots.filter(l=>l.owner!==IRON);assert.deepEqual(rest(s),rest(v8));const pay=x=>x.military.accounts.filter(a=>!["home-15",DEPOT].includes(a.site));assert.deepEqual(pay(s),pay(v8));
 assert.deepEqual(s.relations,v8.relations.filter(r=>!(r.kind==="hostile"&&[r.a,r.b].includes("Mordor")&&ALLIES.some(a=>[r.a,r.b].includes(a)))));
 const D=E.module("./dwarf_size.cjs"),{ledger}=E.context();assert.equal(ledger.factions.find(f=>f.faction===IRON).audit.grossPeople,5646);assert.throws(()=>D.sized(ledger,"no-such-rule"),/Unknown Iron Hills size/)});
t("an ally that agrees to join is at war with Mordor, and the campaign saves and loads",()=>{for(const b of ALLIES){
 const e={kind:"diplomacy",action:"negotiate",reason:"test",evidence:"test",a:"Eregion",b,request:"join-war",opponent:"Mordor",coercion:false,circumstances:[],method:"direct",dice:null,direct:"agreement",acceptCounteroffer:true,terms:"Join the war against Mordor",level:0,expires:null,changedCircumstance:""};
 const x=E.order(w,{...e,result:E.module("./diplomacy.cjs").preview(s,e)});assert.equal(S.relation(x.state,b,"Mordor"),"hostile");assert.equal(E.save(E.resume(E.save(x))),E.save(x))}});
console.log(n+" P02F-v9 checks passed");

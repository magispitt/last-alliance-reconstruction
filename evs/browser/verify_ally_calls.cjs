"use strict";
// Allies of an attacked faction are put to the referee when a war starts, on the real opening. Rule only; the tray is
// covered in a real browser by evs/benchmarks/playtest_ally_calls.cjs.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
const root={};
for(const n of ["runtime.js","engine-tactical.js","engine-campaign.js","data-ledger.js","data-geography.js","data-map.js","data-hydro.js","data-prices.js","data-opening.js","map_model.js","strategic_orders.js","diplomacy_ui.js"])new Function("globalThis",fs.readFileSync(path.join(__dirname,n),"utf8"))(root);
const E=root.EVS,Dip=root.EVSDiplomacy,D=E.module("./diplomacy.cjs");
let n=0;const t=(name,f)=>{f();n++;console.log("PASS "+name)};
const relation=(w,a,b,kind)=>E.order(w,{kind:"relation",a,b,relation:kind,evidence:"test"}),calls=(a,b)=>Dip.allyCalls(a.state,b.state);
const w=E.open(),elves=["Eregion","Khazad-dûm","Mainland Númenóreans","Númenórean relief (1700)"];

t("attacking Lindon asks each of its four allies, against the attacker",()=>{
 const rows=calls(w,relation(w,"Dorwinion","Lindon","hostile"));
 assert.deepEqual(rows.map(r=>r.ally).sort(),[...elves].sort());assert.ok(rows.every(r=>r.attacker==="Dorwinion"&&r.targets[0]==="Lindon"&&!r.alsoAllied));
 assert.ok(rows.find(r=>/relief/.test(r.ally)).releaseTurn>0,"the relief force is marked as arriving later")});
t("the attacker's own allies are not asked",()=>assert.deepEqual(calls(w,relation(w,"Lindon","Dorwinion","hostile")),[]));
t("nothing is asked for an existing war, a peace or an unrelated order",()=>{
 assert.deepEqual(calls(w,relation(w,"Mordor","Lindon","hostile")),[]);assert.deepEqual(calls(w,relation(w,"Mordor","Lindon","neutral")),[]);
 assert.deepEqual(calls(w,E.order(w,{kind:"permission",actor:"Lindon",owner:"Dorwinion",transit:true,supply:false,evidence:"test"})),[])});
t("allies already fighting the attacker are left out; one attacked beside its ally is not asked twice",()=>{
 const one=relation(w,"Dorwinion","Eregion","hostile");assert.ok(!calls(one,relation(one,"Dorwinion","Lindon","hostile")).some(r=>r.ally==="Eregion"));
 const both=calls(w,relation(relation(w,"Dorwinion","Lindon","hostile"),"Dorwinion","Eregion","hostile"));
 assert.deepEqual(both.map(r=>r.ally).sort(),elves.slice(1).sort());assert.ok(both.every(r=>r.targets.join()==="Lindon,Eregion"))});
t("an ally of both sides is flagged",()=>{
 const x=relation(w,"Dorwinion","Eregion","allied"),r=calls(x,relation(x,"Dorwinion","Lindon","hostile")).find(r=>r.ally==="Eregion");assert.equal(r.alsoAllied,true)});
t("a negotiated 'join a war' asks the allies of the faction it is aimed at",()=>{
 const e={kind:"diplomacy",action:"negotiate",evidence:"test",a:"Mordor",b:"Dorwinion",request:"join-war",opponent:"Lindon",coercion:false,circumstances:[],method:"direct",dice:null,direct:"agreement",acceptCounteroffer:false,terms:"test",level:0,expires:null,changedCircumstance:""};
 e.result=D.preview(w.state,e);const rows=calls(w,E.order(w,e));assert.equal(rows.length,4);assert.ok(rows.every(r=>r.attacker==="Dorwinion"));
 const no={...e,direct:"refusal",terms:""};no.result=D.preview(w.state,no);assert.deepEqual(calls(w,E.order(w,no)),[])});
t("an ally that joins is at war with the attacker only, keeps its alliance, starts no further round and survives a save",()=>{
 const war=relation(w,"Dorwinion","Lindon","hostile"),row=calls(w,war).find(r=>r.ally==="Eregion"),j=E.order(war,Dip.allyJoins(row));
 assert.equal(D.political(j.state,"Eregion","Dorwinion"),"hostile");assert.equal(D.political(j.state,"Eregion","Lindon"),"allied");assert.equal(D.political(j.state,"Khazad-dûm","Dorwinion"),"neutral");
 assert.deepEqual(calls(war,j),[]);const back=E.resume(E.save(j));assert.equal(D.political(back.state,"Eregion","Dorwinion"),"hostile")});
console.log(n+" ally-call checks passed");

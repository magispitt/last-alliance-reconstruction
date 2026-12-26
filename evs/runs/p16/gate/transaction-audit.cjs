"use strict";
// Preload in the one P16 acceptance run; observe successful engine transactions, never edit
// inputs, returned state, engine modules on disk, or runner. Forecast and committed paths both
// pass through these public methods. Ignore child processes and non-logistics rows.
if(require("node:path").basename(process.argv[1]??"")==="run.cjs"){
const H=require("../../m3-m4-gate/common.cjs"),{assert,S,sum}=H;
let row=0;
const names=["opening","Mordor","Umbar","18,000","Dwarves"];
const audits=Object.fromEntries(names.slice(1).map(n=>[n,{orders:0,freight:0,grossSP:0,freightLossSP:0,overOldCap:0,relays:0,constructionSP:0,months:0,monthTrainLossSP:0,permissions:[],finals:[],errors:[]}]));
const scope=()=>audits[names[row]];
const stock=s=>sum(s.sites,d=>d.stock)+sum(s.groups,g=>g.stock);
const credit=s=>sum(s.military.accounts,a=>a.convertedSP);
const build=s=>sum(s.military.accounts,a=>a.constructionSP);
const delta=(a,b,k)=>b.food[k]-a.food[k];
function inspect(a,b,events){
 const r=scope();if(!r)return;
 try{
  r.orders+=events.length;
  assert.equal(stock(b)-stock(a),delta(a,b,"produced")-delta(a,b,"consumed")-delta(a,b,"discarded"));
  assert.equal(credit(b)-credit(a),delta(a,b,"produced"));
  const lost=b.trains.consumedByTrainsSP-a.trains.consumedByTrainsSP;
  assert(lost>=0&&lost<=delta(a,b,"consumed"));
  if(events.every(e=>["freight","load","unload"].includes(e.kind))){
   const dep=new Map(a.sites.map(d=>[d.id,d.stock])),gr=new Map(a.groups.map(g=>[g.id,g.stock]));
   let gross=0,losses=0;
   for(const e of events){if(e.kind==="freight"){
    assert(a.trains.haulage===true);const n=Math.floor(e.quantity*a.trains.lossPermillePer100km*(e.path.length-1)*a.trains.metresPerHex/1e8);
    assert(dep.get(e.from)>=e.quantity,"gross freight must be available");
    dep.set(e.from,dep.get(e.from)-e.quantity);dep.set(e.to,dep.get(e.to)+e.quantity-n);
    gross+=e.quantity;losses+=n;r.freight++;if(e.quantity>100000)r.overOldCap++;
   }else{const sign=e.kind==="load"?1:-1;gr.set(e.group,gr.get(e.group)+sign*e.quantity);dep.set(e.site,dep.get(e.site)-sign*e.quantity)}}
   for(const d of b.sites)assert.equal(d.stock,dep.get(d.id),"resource depot "+d.id);
   for(const g of b.groups)assert.equal(g.stock,gr.get(g.id),"resource group "+g.id);
   assert.equal(lost,losses);assert.equal(delta(a,b,"consumed"),losses);assert.equal(delta(a,b,"produced"),0);assert.equal(delta(a,b,"discarded"),0);
   r.grossSP+=gross;r.freightLossSP+=losses;
  }else for(const e of events){
   if(e.kind==="permission"){
    assert.equal(e.reason,"P16 scenario assumption");assert.match(e.evidence,/test passage grant, not historical/);
    assert(e.transit&&e.supply&&e.construction);r.permissions.push([e.actor,e.owner]);
   }
   if(e.kind==="depot"){
    const d=b.sites.find(d=>d.id===e.site),g0=a.groups.find(g=>g.id===e.group),g1=b.groups.find(g=>g.id===e.group);
    assert.equal(d.production,0);assert.equal(d.stock,e.stock??0);assert.equal(g0.stock-g1.stock,d.stock);
    const cost=H.E.module("./economic_allocation_p02e.cjs").constructionCost(e.capacity);
    assert.equal(build(b)-build(a),cost);assert.equal(delta(a,b,"produced"),0);assert.equal(delta(a,b,"consumed"),0);assert.equal(lost,0);
    r.relays++;r.constructionSP+=cost;
   }
   if(e.kind==="end-month"){
    const ration=sum(b.sites,d=>d.lastSupply.need-d.lastSupply.deficit)+sum(b.groups,g=>g.lastSupply.need-g.lastSupply.deficit+(a.groups.find(x=>x.id===g.id)?.shortage??0));
    assert.equal(delta(a,b,"consumed"),ration+lost,"month rations plus train consumption");r.months++;r.monthTrainLossSP+=lost;
   }else assert.equal(delta(a,b,"produced"),0,"non-month provision issue");
  }
 }catch(e){r.errors.push({turn:a.turn,event:events.map(e=>e.kind+":"+(e.id??"")),message:e.message});}
}
const apply=S.apply,batch=S.applyResourceBatch;
S.apply=function(a,ledger,refs,e){const b=apply.call(this,a,ledger,refs,e);inspect(a,b,[e]);return b};
S.applyResourceBatch=function(a,events){const b=batch.call(this,a,events);inspect(a,b,events);return b};
const conserved=H.conserved;
H.conserved=function(w){conserved(w);const r=scope();if(r){const s=w.state;r.finals.push({turn:s.turn,trainLossSP:s.trains.consumedByTrainsSP,consumedSP:s.food.consumed,producedSP:s.food.produced,stockSP:stock(s),relays:s.sites.length-H.base.state.sites.length,deficits:s.groups.filter(g=>g.lastSupply?.deficit>0).map(g=>[g.id,g.lastSupply.deficit]),permissionEvents:s.events.filter(e=>e.kind==="permission").map(e=>[e.actor,e.owner,e.reason])})}};
const log=console.log;
console.log=function(...args){log.apply(console,args);if(typeof args[0]==="string"&&/^(PASS|FAIL|BLOCKER|PARTIAL|NOT RUN)\s*$/.test(args[0])&&typeof args[1]==="string")row++};
process.on("exit",()=>{log("TRANSACTION AUDIT "+JSON.stringify(audits));if(Object.values(audits).some(r=>r.errors.length||!r.orders||!r.finals.length))process.exitCode=1});
}

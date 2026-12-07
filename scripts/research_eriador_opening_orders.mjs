// Pre-intervention campaign order and demographic bridge. Reference infantry only.
// A force is a batch of models, NOT a legal WotR formation. No combat engine.
import {initialize,audit,apply} from "./research_second_age_population_ledger.mjs";

function nat(x){if(!Number.isSafeInteger(x)||x<0)throw Error("nonnegative integer required");return x}
function clone(x){return JSON.parse(JSON.stringify(x))}
const allowed=["Lindon","Eregion","Lorinand","Khazad-dum","Mordor","Numenor-mainland","Numenor-fleet","Sauron-support"];
function init(seed,preset){
  const row=seed.rows.find(x=>x.preset===preset);
  if(!row)throw Error("unknown preset");
  const pools={},batches=[];
  for(const p of row.pools.filter(x=>x.faction!=="Numenor")){
    const f=p.faction,c=nat(p.full_reference_companies),n=c*8;
    pools[f]={budget:nat(p.integer_points_floor),spent:0,price:nat(p.infantry_company_cost),availableYear:["Lorinand","Khazad-dum"].includes(f)?1695:1695};
    // Only reference field-capacity cohort is represented here, not entire resident census.
    if(n)batches.push({id:"reserve:"+f,origin:f,residence:f,location:f,status:"home",trained:true,count:n,birthYear:null});
  }
  return {year:1695,stage:"main",preset,pools,demography:initialize(1695,batches),detachments:{},orders:[]};
}
function verify(s){
  const a=audit(s.demography);
  for(const [f,p] of Object.entries(s.pools)){
    if(!allowed.includes(f)||nat(p.spent)>nat(p.budget)||!p.price||!Number.isSafeInteger(p.price))throw Error("budget");
    const paid=Object.values(s.detachments).filter(x=>x.origin===f).reduce((z,x)=>z+x.purchaseCost,0);
    if(paid!==p.spent)throw Error("paid conservation");
  }
  let field=0;
  for(const [id,d] of Object.entries(s.detachments)){
    if(nat(d.alive)>nat(d.bought)||nat(d.killed)+d.alive+d.settled!==d.bought)throw Error("detachment conservation");
    const b=s.demography.batches.find(x=>x.id===d.batchId);
    if(d.alive&&(!b||b.count!==d.alive||b.status!=="field"||b.origin!==d.origin||b.location!==d.location))throw Error("field batch mismatch");
    if(!d.alive&&b)throw Error("empty detachment batch");
    field+=d.alive;
  }
  if(field!==a.field)throw Error("field count");
  return {population:a,unspent:Object.fromEntries(Object.entries(s.pools).map(([f,p])=>[f,p.budget-p.spent])),activePoints:Object.values(s.detachments).reduce((z,d)=>z+d.alive*s.pools[d.origin].price/8,0)};
}
function order(state,o){
  verify(state);
  const s=clone(state);if(typeof o.id!=="string"||!o.id||s.orders.some(x=>x.id===o.id)||!Number.isSafeInteger(o.year)||o.year<s.year||o.year>1701||typeof o.basis!=="string"||!o.basis)throw Error("invalid order");
  if(s.stage==="closed")throw Error("closed");
  if(o.year>=1700&&s.stage==="main"&&o.type!=="deadline")throw Error("evaluate deadline before post-intervention play");
  if(s.stage==="deadline"&&o.type!=="openEpilogue"&&o.type!=="close")throw Error("deadline reached");
  const emit=(ev)=>{s.demography=apply(s.demography,{id:o.id+":"+ev.type,year:o.year,basis:o.basis,...ev})};
  if(o.type==="deadline"){
    if(s.stage!=="main"||o.year!==1700)throw Error("deadline timing");
    s.stage="deadline";
  }else if(o.type==="openEpilogue"){
    if(s.stage!=="deadline"||o.year!==1700)throw Error("epilogue timing");
    s.stage="epilogue";
  }else if(o.type==="close"){
    if(s.stage==="main")throw Error("deadline first");
    s.stage="closed";
  }else if(o.type==="buy"){
    const p=s.pools[o.faction];if(!p||o.year<p.availableYear||Object.hasOwn(s.detachments,o.detachment)||typeof o.detachment!=="string"||!o.detachment||["__proto__","constructor","prototype"].includes(o.detachment))throw Error("unavailable purchase");
    const companies=nat(o.companies);if(!companies)throw Error("empty purchase");
    const n=companies*8,cost=companies*p.price;
    if(p.spent+cost>p.budget)throw Error("budget exceeded");
    const batchId="field:"+o.detachment+":"+o.id;
    emit({type:"mobilise",sourceId:"reserve:"+o.faction,targetId:batchId,count:n,location:o.location});
    p.spent+=cost;s.detachments[o.detachment]={origin:o.faction,bought:n,alive:n,killed:0,settled:0,purchaseCost:cost,batchId,location:o.location};
  }else{
    const d=s.detachments[o.detachment];if(!d||!d.alive)throw Error("no living detachment");
    if(o.type==="move"){
      const batchId="field:"+o.detachment+":"+o.id;
      emit({type:"move",sourceId:d.batchId,targetId:batchId,count:d.alive,location:o.location});
      d.batchId=batchId;d.location=o.location;
    }else if(o.type==="battleDeaths"){
      const n=nat(o.count);if(!n||n>d.alive)throw Error("invalid deaths");
      emit({type:"death",sourceId:d.batchId,count:n,cause:"battle"});
      d.alive-=n;d.killed+=n;
    }else if(o.type==="settle"){
      const n=d.alive,demob="demob:"+o.detachment+":"+o.id;
      emit({type:"demobilise",sourceId:d.batchId,targetId:demob,count:n});
      if(d.location!==d.origin)emit({type:"settle",sourceId:demob,targetId:"settled:"+o.detachment+":"+o.id,count:n});
      d.settled+=n;d.alive=0;
    }else throw Error("unknown order");
  }
  s.year=o.year;s.orders.push(clone(o));verify(s);return s;
}
function runFixture(seed){
  let s=init(seed,"Central");
  const start=verify(s);
  // Explicitly synthetic opening split; no historical deployment is inferred.
  const orders=[
    {id:"e1",year:1695,type:"buy",faction:"Eregion",detachment:"city",companies:2108,location:"Eregion"},
    {id:"e2",year:1695,type:"buy",faction:"Eregion",detachment:"sortie",companies:1405,location:"Eregion"},
    {id:"l1",year:1695,type:"buy",faction:"Lindon",detachment:"Elrond",companies:1244,location:"Eregion"},
    {id:"m1",year:1695,type:"buy",faction:"Mordor",detachment:"siege",companies:8000,location:"Eregion"},
    {id:"m2",year:1695,type:"buy",faction:"Mordor",detachment:"screen",companies:10000,location:"Eregion"},
  ].map(o=>({...o,basis:"SYNTHETIC_TEST"}));
  for(const o of orders)s=order(s,o);
  const opening=verify(s),openingDet=clone(s.detachments);
  let rejected=0;
  const bad=o=>{const before=JSON.stringify(s);let failed=false;try{order(s,{basis:"SYNTHETIC_TEST",year:s.year,...o})}catch{failed=true}if(!failed||JSON.stringify(s)!==before)throw Error("negative control failed");rejected++};
  bad({id:"bad1",type:"buy",faction:"Lindon",detachment:"over",companies:20000,location:"Eregion"});
  bad({id:"bad2",type:"buy",faction:"Numenor-fleet",detachment:"fleet",companies:1,location:"Lindon"});
  bad({id:"bad3",type:"buy",faction:"Numenor-mainland",detachment:"mainland",companies:1,location:"Lindon"});
  bad({id:"bad4",type:"buy",faction:"Sauron-support",detachment:"support",companies:1,location:"Eregion"});
  bad({id:"bad5",type:"battleDeaths",detachment:"Elrond",count:9953});
  bad({id:"bad6",type:"buy",faction:"Eregion",detachment:"extra",companies:1,location:"Eregion"});
  bad({id:"l1",type:"move",detachment:"Elrond",location:"Imladris"});
  for(const o of [
    {id:"loss1",year:1697,type:"battleDeaths",detachment:"Elrond",count:160},
    {id:"loss2",year:1697,type:"battleDeaths",detachment:"sortie",count:240},
    {id:"loss3",year:1697,type:"battleDeaths",detachment:"siege",count:480},
    {id:"move1",year:1697,type:"move",detachment:"Elrond",location:"Imladris"},
    {id:"move2",year:1697,type:"move",detachment:"sortie",location:"Imladris"},
    {id:"kd1",year:1697,type:"buy",faction:"Khazad-dum",detachment:"reliefD",companies:706,location:"Eregion"},
    {id:"lo1",year:1697,type:"buy",faction:"Lorinand",detachment:"reliefL",companies:547,location:"Eregion"}
  ])s=order(s,{...o,basis:"SYNTHETIC_TEST"});
  bad({id:"bad7",year:1700,type:"move",detachment:"siege",location:"Lindon"});
  s=order(s,{id:"deadline",year:1700,type:"deadline",basis:"SYNTHETIC_TEST"});const deadline=verify(s);
  bad({id:"bad8",type:"move",detachment:"siege",location:"Lindon"});
  s=order(s,{id:"epilogue",year:1700,type:"openEpilogue",basis:"SYNTHETIC_TEST"});
  for(const d of ["Elrond","sortie"])s=order(s,{id:"settle:"+d,year:1701,type:"settle",detachment:d,basis:"SYNTHETIC_TEST"});
  const end=verify(s);s=order(s,{id:"close",year:1701,type:"close",basis:"SYNTHETIC_TEST"});
  bad({id:"bad9",type:"move",detachment:"siege",location:"Lindon"});
  if(end.population.deaths!==880||end.population.byResidence.Imladris!==20792||end.population.living!==start.population.living-880||end.unspent.Lindon!==opening.unspent.Lindon||end.population.byOrigin.Lindon!==99568-160||end.population.byOrigin.Eregion!==28104-240)throw Error("fixture totals "+JSON.stringify(end));
  return {start,opening,openingDet,deadline,end,rejected,orders:s.orders.length};
}
export {init,verify,order,runFixture};

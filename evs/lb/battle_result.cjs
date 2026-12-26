"use strict";
// Quick tabletop result (roadmap P15). The referee enters per-side totals from the table: personnel
// dead, wounded, captured and missing, mounts/creatures killed, hardware destroyed, and what the
// rest of each side's engaged troops become (ready or regrouping). These totals are allocated to the
// engaged campaign components in proportion to what each still has (largest remainder, by id), and
// returned as the explicit per-component reports the existing battle-fates pipeline records. Nothing
// is estimated: every count comes from the referee's totals, and anything not entered stays as the
// referee's chosen survivor status. Reserves are handled by the existing reserve assessment.
const B=require("./battle_components.cjs");
const ok=(v,m)=>{if(!v)throw Error(m)},nat=n=>Number.isSafeInteger(n)&&n>=0,sum=(a,f)=>a.reduce((n,x)=>n+f(x),0);
const LOSSES={personnel:["dead","wounded","captured","missing"],creature:["dead","wounded","captured","missing"],hardware:["destroyed","damaged","captured","missing"],nonfield:[]};
const FIELDS={personnel:{dead:"dead",wounded:"wounded",captured:"captured",missing:"missing"},creature:{dead:"creaturesDead"},mount:{dead:"mountsDead"},beast:{dead:"beastsDead"},hardware:{destroyed:"hardwareDestroyed",damaged:"hardwareDamaged"}};

function parts(manifest,roster){
 const comp=new Map(manifest.components.map(c=>[c.id,c]));
 const out=[...roster.lines.flatMap(l=>l.members.map(m=>({lineId:l.id,componentId:m.componentId,quantity:m.quantity}))),...roster.residuals.map(r=>({lineId:null,componentId:r.componentId,quantity:r.quantity}))];
 return out.filter(p=>p.quantity>0).map(p=>{const c=comp.get(p.componentId);ok(c,"unknown component "+p.componentId);return {...p,side:c.side,domain:c.domain,kind:c.kind}});
}
// Mounts and beasts can be entered apart from each other, or together as creatures.
const within=(p,domain)=>domain==="mount"?p.kind==="pairedMount":domain==="beast"?p.domain==="creature"&&p.kind!=="pairedMount":p.domain===domain;
// Largest-remainder split of n over capacities, ties by key; never exceeds a capacity.
function allocate(n,items){
 const total=sum(items,x=>x.cap);ok(n<=total,"more losses entered than engaged ("+n+" > "+total+")");if(!n)return items.map(()=>0);
 const raw=items.map(x=>n*x.cap/total),base=raw.map(Math.floor);let left=n-sum(base,x=>x);
 const order=items.map((x,i)=>i).sort((a,b)=>(raw[b]-base[b])-(raw[a]-base[a])||items[a].key.localeCompare(items[b].key));
 for(const i of order){if(!left)break;if(base[i]<items[i].cap){base[i]++;left--}}ok(!left,"allocation failed");return base;
}
function totals(manifest,roster){
 const ps=parts(manifest,roster),t=[0,1].map(()=>({}));for(const p of ps)t[p.side][p.domain]=(t[p.side][p.domain]??0)+p.quantity;return t;
}
// fates: {componentId: status} for named heroes, whose end the table decides. They take no share of the totals.
function quick(manifest,roster,{sides,survivors=["ready","ready"],fates={},evidence="Quick tabletop result: referee totals allocated in proportion to engaged quantity"}={}){
 ok(Array.isArray(sides)&&sides.length===2&&survivors.length===2&&survivors.every(x=>["ready","regrouping","unassessed"].includes(x)),"two sides of totals and survivor statuses required");
 const ps=parts(manifest,roster),reports=[],residualReports=[];
 for(const [id,status] of Object.entries(fates)){const p=ps.find(p=>p.componentId===id);ok(p&&B.allowed(p.domain).includes(status),"unknown fate for "+id)}
 for(const side of [0,1]){const given=sides[side]??{};
  for(const [domain,map] of Object.entries(FIELDS))for(const [status,field] of Object.entries(map))ok(given[field]===undefined||nat(given[field]),"whole numbers only: "+field);
  const mine=ps.filter(p=>p.side===side),left=new Map(mine.map(p=>[p,p.quantity])),counts=new Map(mine.map(p=>[p,{}]));
  for(const [domain,map] of Object.entries(FIELDS)){const pool=mine.filter(p=>within(p,domain)&&!fates[p.componentId]);
   for(const [status,field] of Object.entries(map)){const n=given[field]??0;if(!n)continue;ok(pool.length,"side "+side+" has no engaged "+domain+" for "+field);
    const share=allocate(n,pool.map(p=>({cap:left.get(p),key:(p.lineId??"~")+"|"+p.componentId})));pool.forEach((p,i)=>{if(share[i]){counts.get(p)[status]=(counts.get(p)[status]??0)+share[i];left.set(p,left.get(p)-share[i])}})}}
  for(const p of mine){const c=counts.get(p),rest=left.get(p),s=fates[p.componentId]??survivors[side];
   if(rest&&s!=="unassessed"){const status=fates[p.componentId]||B.allowed(p.domain).includes(s)?s:"ready";c[status]=(c[status]??0)+rest}
   if(!Object.keys(c).length)continue;const r={componentId:p.componentId,counts:c,evidence};if(p.lineId)reports.push({lineId:p.lineId,...r});else residualReports.push(r)}
 }
 return {reports,residualReports};
}
// A table game gives one number, the models lost. Of those, the shares killed, wounded and missing follow the rates
// given (the estimate a Lost Battles game uses for a side that held the field or was routed); the rest is the caller's.
function share(lost,rates){const keys=["dead","wounded","missing"],n=allocate(lost,keys.map(key=>({cap:Math.round(rates[key]*1e9),key})));return Object.fromEntries(keys.map((k,i)=>[k,n[i]]))}
module.exports={quick,totals,parts,allocate,share};

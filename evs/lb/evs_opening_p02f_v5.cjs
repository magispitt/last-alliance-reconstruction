"use strict";
// P02F-v5 (2026-12-23): the P02F-v4 opening with each army's officers serving beside their own troops.
// The P02B formation packing placed whole role lots (captains, banner bearers, musicians) round-robin across a
// faction's armies, so about half of all role personnel opened in an army holding none, or fewer, of the men they
// lead (for example 114 Dunlending horse captains, with their 114 horses, in an army with no Dunlending riders).
// v5 re-apportions every role cohort placed in armies among the armies holding that cohort's ordinary troops, in
// proportion to those troops (largest remainder), and moves paired mounts with their riders. Faction totals, lots
// in garrisons and reserves, depots, borders and military accounts are unchanged; each army's carried food follows
// its new headcount and the total carried is unchanged. P02F-v4 and earlier openings remain untouched.
const V4=require("./evs_opening_p02f_v4.cjs"),U=require("./unified_roster.cjs"),S=require("./strategic_campaign.cjs");
const ok=(v,m)=>{if(!v)throw Error(m||"Invalid P02F-v5 regrouping")},sum=(xs,f)=>xs.reduce((n,x)=>n+f(x),0);
// Split total among weights by largest remainder; ties go to the earlier entry.
function apportion(total,weights){
 const w=sum(weights,x=>x),raw=weights.map(x=>total*x/w),out=raw.map(Math.floor);let left=total-sum(out,x=>x);
 for(const i of raw.map((x,i)=>[x-Math.floor(x),i]).sort((a,b)=>b[0]-a[0]||a[1]-b[1]).map(x=>x[1])){if(!left)break;out[i]++;left--}
 return out;
}
// Hand out a pool of [refIndex, quantity] pieces to groups in order, filling each group's target exactly.
function deal(pool,targets){
 const out=targets.map(()=>[]);let k=0,rest=pool.length?pool[0][1]:0;
 targets.forEach((t,g)=>{while(t>0){ok(k<pool.length,"role pool exhausted");const n=Math.min(t,rest);out[g].push([pool[k][0],n]);t-=n;rest-=n;if(!rest&&++k<pool.length)rest=pool[k][1]}});
 return out;
}
function regroup(options,ledger){
 const dep=options.roster.openingDeployment,refs=dep.refs,cohorts=new Map(U.partition(ledger,options.roster).map(c=>[c.id,c]));
 const C=i=>cohorts.get(refs[i][0]),dom=i=>refs[i][0]===dep.draft.stockId?"creature":C(i).domain,rules=options.rules,food={personnel:rules.personFood,creature:rules.creatureFood,hardware:rules.hardwareFood};
 const groups=dep.groups,meta=new Map(options.p02e.groups.map(g=>[g.id,g])),parts=groups.map(g=>g.parts.map(([i,n])=>[i,n]));
 const before=sum(groups,g=>meta.get(g.id).stock);let moved=0;
 const owners=[...new Set(groups.map(g=>g.owner))];
 for(const owner of owners){
  const ix=groups.map((g,k)=>k).filter(k=>groups[k].owner===owner);
  // Role cohorts follow their ordinary troops.
  const roles=new Map();
  for(const k of ix)for(const [i] of parts[k]){const c=C(i);if(c&&c.domain==="personnel"&&c.kind==="embedded")roles.set(c.id,c)}
  for(const r of roles.values()){
   const weights=ix.map(k=>sum(parts[k].filter(([i])=>{const c=C(i);return c&&c.kind==="ordinary"&&c.domain==="personnel"&&c.stockId===r.stockId}),x=>x[1]));
   if(!sum(weights,x=>x))continue;
   const pool=[];for(const k of ix)for(const p of parts[k])if(C(p[0])?.id===r.id)pool.push(p);
   const was=ix.map(k=>sum(parts[k].filter(([i])=>C(i)?.id===r.id),x=>x[1])),targets=apportion(sum(pool,x=>x[1]),weights),dealt=deal(pool,targets);
   moved+=sum(was.map((n,j)=>Math.max(0,n-targets[j])),x=>x);
   ix.forEach((k,j)=>{parts[k]=parts[k].filter(([i])=>C(i)?.id!==r.id).concat(dealt[j])});
  }
  // Paired mounts follow their riders: each army keeps exactly one mount per rider of the mount's profile.
  const pools=new Map();
  for(const k of ix)for(const [i] of parts[k]){const c=C(i);if(c&&c.kind==="pairedMount")pools.set(c.id,c)}
  for(const m of pools.values()){
   const riders=ix.map(k=>sum(parts[k].filter(([i])=>{const c=C(i);return c&&c.domain==="personnel"&&c.profile===m.mountProfile}),x=>x[1]));
   const pool=[];for(const k of ix)for(const p of parts[k])if(C(p[0])?.id===m.id)pool.push(p);
   ok(sum(pool,x=>x[1])===sum(riders,x=>x),"mounts do not match riders for "+owner+" "+m.mountProfile);
   const dealt=deal(pool,riders);ix.forEach((k,j)=>{parts[k]=parts[k].filter(([i])=>C(i)?.id!==m.id).concat(dealt[j])});
  }
  // Officers can push a full army past the formation slot cap. Send the same number of its own soldiers (a kind the
  // receiving army already fields if possible, never the last of a kind) to an army with room, same hex first.
  const cap=options.p02e.slotCap,size=k=>sum(parts[k],x=>x[1]),mounted=new Set();
  for(const k of ix)for(const [i] of parts[k]){const c=C(i);if(c&&c.kind==="pairedMount")mounted.add(c.mountProfile)}
  const troops=(k,st)=>parts[k].filter(([i])=>{const c=C(i);return c&&c.kind==="ordinary"&&c.domain==="personnel"&&c.stockId===st});
  const shift=(k,h,pick,n)=>{for(const p of parts[k].filter(pick)){const t=Math.min(n,p[1]);if(!t)continue;p[1]-=t;parts[h].push([p[0],t]);n-=t;if(!n)break}parts[k]=parts[k].filter(x=>x[1]>0);ok(!n,"regroup shift short")};
  for(const k of ix){
   const hex=meta.get(groups[k].id).hex,others=ix.filter(h=>h!==k).sort((a,b)=>(meta.get(groups[b].id).hex===hex)-(meta.get(groups[a].id).hex===hex)||a-b);
   // Foot first; riders only when nothing else fits, each taking their horse.
   for(const pass of ["same","foot","riders"])for(const h of others){
    const stocks=[...new Set(parts[k].map(([i])=>C(i)).filter(c=>c&&c.kind==="ordinary"&&c.domain==="personnel"&&(pass==="riders"||!mounted.has(c.profile))).map(c=>c.stockId))];
    for(const st of stocks){
     const excess=size(k)-cap,room=cap-size(h);if(excess<=0||room<=0||pass==="same"&&!troops(h,st).length)continue;
     const prof=C(troops(k,st)[0][0]).profile,w=mounted.has(prof)?2:1;
     const n=Math.min(Math.ceil(excess/w),Math.floor(room/w),sum(troops(k,st),x=>x[1])-1);if(n<=0)continue;moved+=n;
     shift(k,h,([i])=>{const c=C(i);return c&&c.kind==="ordinary"&&c.domain==="personnel"&&c.stockId===st},n);
     if(w===2)shift(k,h,([i])=>{const c=C(i);return c&&c.kind==="pairedMount"&&c.mountProfile===prof},n);
    }
   }
   ok(size(k)<=cap,"army over the formation slot cap "+groups[k].id);
  }
 }
 // Merge pieces of the same source lot, then restate slots, rations and carried food.
 groups.forEach((g,k)=>{
  const q=new Map();for(const [i,n] of parts[k])q.set(i,(q.get(i)??0)+n);
  g.parts=[...q].filter(([,n])=>n>0).sort((a,b)=>a[0]-b[0]);
  const m=meta.get(g.id);m.slots=sum(g.parts,x=>x[1]);m.dailySP=sum(g.parts,([i,n])=>n*food[dom(i)]);
  m.stock=m.capacity=60*m.dailySP;ok(m.slots>0&&m.slots<=options.p02e.slotCap,"army over the formation slot cap "+g.id);
 });
 ok(sum(groups,g=>meta.get(g.id).stock)===before,"carried food changed");
 return moved;
}
function make(ledger,source){
 const options=V4.make(ledger,source),moved=regroup(options,ledger);
 options.openingVersion="p02f-v5";
 options.assumption+=" P02F-v5: officers (captains, banner bearers, musicians) placed in armies are re-apportioned to the armies holding their own troops, in proportion ("+moved+" moved), with paired mounts following their riders; packing correction, no totals changed.";
 return options;
}
function opening(ledger,refs,source){return S.create(ledger,make(ledger,source))}
module.exports={make,opening,regroup};

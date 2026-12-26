"use strict";
// Adapted mordor-chain-audit.cjs observer for PR49 train-load refills.
// Load the unchanged runner into an in-memory module and install read-only hooks
// on its own browser-linked strategic module, not a second engine instance.
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),Module=require("node:module");
const runner=path.resolve(__dirname,"../poi120-2026-12-21/m2rt.cjs");
const index=process.argv[2]??"26",out=process.argv[3];
assert(out,"Usage: node train-load-audit.cjs 26 /tmp/train-load.jsonl");
function observe(E){
 const {S}=E.context(),sum=(a,f)=>a.reduce((n,x)=>n+f(x),0),by=(a,id)=>a.find(x=>x.id===id);
 const stock=s=>sum(s.sites,x=>x.stock)+sum(s.groups,x=>x.stock),credit=s=>sum(s.military.accounts,x=>x.convertedSP);
 const delta=(a,b,k)=>b.food[k]-a.food[k],stats={orders:0,months:0,freight:0,chainDraws:0,chainGross:0,chainDelivered:0,chainLoss:0,lindonChainDraws:0,trainLoads:0,lindonLoads:0,trainGross:0,trainDelivered:0,trainLoss:0,trainExample:null,monthlyTrainLoss:0,freightLoss:0,maxRoute:0,routeExample:null,errors:[]};
 const reach=s=>Math.floor(s.trains.rangeKm*1000/s.trains.metresPerHex);
 // Independent shortest-hop route computation for an observed Lindon chain;
 // prove the remote depot can be reached via permitted intermediate depots.
 function chainRoute(s,g,source){
  const owner=g.owner,rel=o=>o===owner?"allied":s.relations.find(r=>[r.a,r.b].includes(owner)&&[r.a,r.b].includes(o))?.kind??"neutral";
  const rights=o=>rel(o)==="allied"||s.permissions.some(p=>p.actor===owner&&p.owner===o&&p.supply);
  const occupied=new Set(s.groups.filter(x=>rel(x.owner)==="hostile"&&S.present(s,x)).map(x=>x.hex));
  const sieges=new Set(s.sieges.filter(z=>z.status==="active").map(z=>by(s.sites,z.site).hex)),contact=new Set(S.contacts(s).map(c=>c.hex));
  const hexes=new Map(s.hexes.map(h=>[h.id,h])),blocked=new Set(s.blocked.map(x=>x.slice().sort().join("|")));
  const depots=s.sites.filter(d=>rights(d.owner)&&!occupied.has(d.hex)&&!sieges.has(d.hex)&&!contact.has(d.hex));
  const bfs=(h,range)=>{const queue=[h],dist=new Map([[h,0]]);for(let i=0;i<queue.length;i++){const a=hexes.get(queue[i]),n=dist.get(a.id);if(n===range)continue;
   for(const [dq,dr] of [[1,0],[-1,0],[0,1],[0,-1],[1,-1],[-1,1]]){const id=(a.q+dq)+","+(a.r+dr),b=hexes.get(id);
    if(!b||dist.has(id)||!rights(b.owner)||occupied.has(id)||sieges.has(id)||s.rules.terrainCost[a.terrain]==null||s.rules.terrainCost[b.terrain]==null||blocked.has([a.id,id].sort().join("|")))continue;
    dist.set(id,n+1);queue.push(id)}}return dist};
  const direct=bfs(g.hex,reach(s)),best=new Map(),done=new Set();
  for(const d of depots)if(direct.has(d.hex))best.set(d.id,{distance:direct.get(d.hex),legs:[{site:d.id,hex:d.hex,steps:direct.get(d.hex)}]});
  for(;;){const next=[...best].filter(([id])=>!done.has(id)).sort((a,b)=>a[1].distance-b[1].distance||a[0].localeCompare(b[0]))[0];if(!next)break;
   const [id,p]=next;if(id===source.site)return p;done.add(id);const near=bfs(by(depots,id).hex,s.rules.freightRange);
   for(const d of depots)if(!done.has(d.id)&&near.has(d.hex)){const n=near.get(d.hex),v=p.distance+n;if(v<(best.get(d.id)?.distance??Infinity))best.set(d.id,{distance:v,legs:[...p.legs,{site:d.id,hex:d.hex,steps:n}]})}}
  throw Error("no independent lawful chain to "+source.site);
 }
 function monthly(a,b){
  const T=a.trains,dep=new Map(a.sites.map(d=>[d.id,d.stock])),before=new Map(a.military.accounts.map(x=>[x.site,x.convertedSP]));
  for(const x of b.military.accounts)dep.set(x.site,dep.get(x.site)+x.convertedSP-before.get(x.site));
  let paid=0,loss=0;const contacts=new Set(S.contacts(a).map(c=>c.hex)),sieged=new Set(a.sieges.filter(z=>z.status==="active").map(z=>z.site));
  const groupStock=new Map();
  for(const d of b.sites){const n=d.lastSupply.need-d.lastSupply.deficit;assert(n>=0&&dep.get(d.id)>=n);dep.set(d.id,dep.get(d.id)-n);paid+=n}
  for(const g of a.groups){
   const need=S.demand(a,g)*(a.rules.monthDays-g.marchDays),after=by(b.groups,g.id);let held=g.stock,remaining=need;
   const rel=S.routeRules(a,g.owner).relation;const local=a.sites.find(d=>d.hex===g.hex&&["self","allied"].includes(rel(d.owner))&&(!sieged.has(d.id)||d.owner===g.owner)&&(!contacts.has(g.hex)||sieged.has(d.id)));
   if(local){const n=Math.min(Math.max(0,need-held),dep.get(local.id));held+=n;remaining-=n;dep.set(local.id,dep.get(local.id)-n)}
   if(!contacts.has(g.hex)&&remaining>0)for(const x of S.trainSources(a,g)){
    if(remaining<=0)break;
    const keep=100000000-T.lossPermillePer100km*x.hexes*T.metresPerHex,have=dep.get(x.site);if(keep<=0||have<=0)continue;
    // Integer gross debit and delivery; derive losses from their difference.
    const gross=Math.min(have,Math.ceil(remaining*100000000/keep)),net=Math.min(remaining,Math.floor(gross*keep/100000000));
    assert(gross<=have&&net<=gross);dep.set(x.site,have-gross);remaining-=net;held+=net;loss+=gross-net;
    if(x.hexes>reach(a)){stats.chainDraws++;stats.chainGross+=gross;stats.chainDelivered+=net;stats.chainLoss+=gross-net;stats.maxRoute=Math.max(stats.maxRoute,x.hexes);
     if(g.owner==="Lindon"){stats.lindonChainDraws++;if(!stats.routeExample){const p=chainRoute(a,g,x);assert.equal(p.distance,x.hexes);assert(p.legs.length>1);stats.routeExample={turn:a.turn,group:g.id,hex:g.hex,source:x.site,distance:p.distance,legs:p.legs,gross,net,loss:gross-net}}}}
   }
   const ration=Math.min(held,need);paid+=ration;groupStock.set(g.id,held-ration);
   assert.equal(after.lastSupply.need,need);assert.equal(after.lastSupply.deficit,need-ration+g.shortage);
  }
  for(const d of b.sites)assert.equal(d.stock,dep.get(d.id),"monthly depot debit "+d.id);
  for(const g of b.groups)assert.equal(g.stock,groupStock.get(g.id),"monthly group stock "+g.id);
  assert.equal(b.trains.consumedByTrainsSP-a.trains.consumedByTrainsSP,loss);
  assert.equal(delta(a,b,"consumed"),paid+loss);
  stats.months++;stats.monthlyTrainLoss+=loss;
 }
 function inspect(a,b,events){
  if(!a.trains?.haulage)return;
  try{stats.orders+=events.length;
   assert.equal(stock(b)-stock(a),delta(a,b,"produced")-delta(a,b,"consumed")-delta(a,b,"discarded"));
   assert.equal(credit(b)-credit(a),delta(a,b,"produced"));
   const lost=b.trains.consumedByTrainsSP-a.trains.consumedByTrainsSP;assert(lost>=0&&lost<=delta(a,b,"consumed"));
   if(events.every(e=>["freight","load","unload","train-load"].includes(e.kind))){
    const dep=new Map(a.sites.map(x=>[x.id,x.stock])),gr=new Map(a.groups.map(x=>[x.id,x.stock]));let loss=0;
    for(const e of events){if(e.kind==="freight"){const n=Math.floor(e.quantity*a.trains.lossPermillePer100km*(e.path.length-1)*a.trains.metresPerHex/1e8);assert(dep.get(e.from)>=e.quantity);dep.set(e.from,dep.get(e.from)-e.quantity);dep.set(e.to,dep.get(e.to)+e.quantity-n);loss+=n;stats.freightLoss+=n;stats.freight++}
     else if(e.kind==="train-load"){
      const g=by(a.groups,e.group),T=a.trains;assert(g&&e.quantity>0&&gr.get(e.group)+e.quantity<=g.capacity);let gap=e.quantity,gross=0,net=0;const draws=[];
      // Recompute each nearest-first gross debit independently of trainDraw, including prior batch legs.
      for(const x of S.trainSources(a,g)){if(gap<=0)break;const have=dep.get(x.site),keep=1e8-T.lossPermillePer100km*x.hexes*T.metresPerHex;if(keep<=0||have<=0)continue;
       const take=Math.min(have,Math.ceil(gap*1e8/keep)),delivered=Math.min(gap,Math.floor(take*keep/1e8));assert(take<=have&&delivered<=take);
       dep.set(x.site,have-take);gross+=take;net+=delivered;gap-=delivered;draws.push({site:x.site,hexes:x.hexes,gross:take,delivered,loss:take-delivered});}
      assert.equal(net,e.quantity);assert.equal(gap,0);gr.set(e.group,gr.get(e.group)+net);loss+=gross-net;stats.trainLoads++;stats.trainGross+=gross;stats.trainDelivered+=net;stats.trainLoss+=gross-net;
      if(g.owner==="Lindon"){stats.lindonLoads++;if(!stats.trainExample&&draws.some(d=>d.loss>0))stats.trainExample={turn:a.turn,group:g.id,hex:g.hex,gross,net,loss:gross-net,draws};}
     }else{const sign=e.kind==="load"?1:-1;assert(sign===1?dep.get(e.site)>=e.quantity:gr.get(e.group)>=e.quantity);gr.set(e.group,gr.get(e.group)+sign*e.quantity);dep.set(e.site,dep.get(e.site)-sign*e.quantity)}}
    for(const d of b.sites)assert.equal(d.stock,dep.get(d.id));for(const g of b.groups)assert.equal(g.stock,gr.get(g.id));
    assert.equal(lost,loss);assert.equal(delta(a,b,"consumed"),loss);
   }else if(events[0].kind==="end-month")monthly(a,b);
   else{assert.equal(delta(a,b,"produced"),0);if(events[0].kind==="depot"){const e=events[0],d=by(b.sites,e.site);assert.equal(d.production,0);assert.equal(by(a.groups,e.group).stock-by(b.groups,e.group).stock,d.stock);assert.equal(sum(b.military.accounts,x=>x.constructionSP)-sum(a.military.accounts,x=>x.constructionSP),E.module("./economic_allocation_p02e.cjs").constructionCost(d.capacity))}}
  }catch(e){stats.errors.push({turn:a.turn,event:events.map(e=>e.kind).join(","),message:e.message});console.error("AUDIT ERROR",stats.errors.at(-1))}
 }
 const apply=S.apply,batch=S.applyResourceBatch;
 S.apply=function(a,ledger,refs,e){const b=apply.call(this,a,ledger,refs,e);inspect(a,b,[e]);return b};
 S.applyResourceBatch=function(a,events){const b=batch.call(this,a,events);inspect(a,b,events);return b};
 process.on("exit",()=>{console.log("TRAIN LOAD TRANSACTION AUDIT "+JSON.stringify(stats));if(stats.errors.length||!stats.months||!stats.lindonLoads||!stats.trainExample||stats.trainGross-stats.trainDelivered!==stats.trainLoss)process.exitCode=1});
}
const raw=fs.readFileSync(runner,"utf8"),marker="let w0=E.open(";
assert.equal(raw.split(marker).length,2);
const builtMarker="row.back={ok:okAll,months:m,reason:why.slice(0,200)}";
assert.equal(raw.split(builtMarker).length,2);
const code=raw.replace(builtMarker,builtMarker+";const final=b.w??a.w;row.built=final.state.sites.filter(d=>!w0.state.sites.some(q=>q.id===d.id)).map(d=>({id:d.id,hex:d.hex,owner:d.owner,hexOwner:final.state.hexes.find(h=>h.id===d.hex).owner,cap:d.capacity}));row.committedTrainLoads=final.state.events.filter(e=>e.kind==='train-load').length;")
 .replace(marker,"("+observe.toString()+")(E);\n"+marker).replace('let list;if(kind===','const references=fs.readFileSync(path.join(__dirname,"poi120-haulage.jsonl"),"utf8").trim().split("\\n").map(JSON.parse),cases=JSON.parse(fs.readFileSync(path.join(__dirname,"poi120.json"),"utf8")),hexes=new Map(w0.state.hexes.map(h=>[h.id,h.owner]));assert.equal(references.length,cases.length);let count=0,withBuild=0;for(let i=0;i<references.length;i++){const r=references[i],c=cases[i];assert.equal(r.id,c.id);if(r.built?.length)withBuild++;for(const d of r.built??[]){assert.equal(d.owner,c.owner);assert.equal(d.hexOwner,c.owner);assert.equal(hexes.get(d.hex),c.owner);assert(!w0.state.sites.some(x=>x.id===d.id||x.hex===d.hex));count++}}assert.equal(count,69);console.log("DOMESTIC CONSTRUCTION AUDIT "+JSON.stringify({cases:references.length,withBuild,count}));let list;if(kind===')
 .replace('const fs=require("fs")','const assert=require("node:assert/strict");const fs=require("fs")');
const mod=new Module(runner,module);mod.filename=runner;mod.paths=Module._nodeModulePaths(path.dirname(runner));
process.argv=[process.execPath,runner,"poi","haul",index,String(+index+1),out];mod._compile(code,runner);

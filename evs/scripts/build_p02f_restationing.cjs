"use strict";
// Reproducible whole-formation placement on the pinned approved P02D topology.
const fs=require("node:fs"),path=require("node:path"),z=require("node:zlib"),crypto=require("node:crypto"),assert=require("node:assert/strict");
const N=require("../lb/domestic_network_p02c.cjs"),O=require("../lb/evs_opening_p02f.cjs");
const root=path.resolve(__dirname,".."),ref=path.join(root,"reference"),run=path.join(root,"runs/p02f/restationing");
const source=n=>fs.readFileSync(path.join(ref,n),"utf8"),read=n=>JSON.parse(z.gunzipSync(fs.readFileSync(path.join(ref,n)))),sha=n=>crypto.createHash("sha256").update(fs.readFileSync(path.join(ref,n))).digest("hex");
const names=["runtime.js","engine-tactical.js","engine-campaign.js","data-ledger.js","data-geography.js","data-map.js","data-hydro.js","data-prices.js","data-opening.js"];
function browser(){const r={};for(const n of names)new Function("globalThis",fs.readFileSync(path.join(root,"browser",n),"utf8"))(r);return r.EVS}
const csv=rows=>{const keys=Object.keys(rows[0]);const q=x=>'"'+String(x??"").replaceAll('"','""')+'"';return [keys,...rows.map(r=>keys.map(k=>r[k]))].map(r=>r.map(q).join(",")).join("\n")+"\n"};
const sum=N.sum,cmp=N.cmp;
function build(){
 const base=JSON.parse(source("p02e_genesis_input.json")),m=read("p02d_opening_approved_v2.json.gz"),E=browser(),s=E.open("p02e-v1").state,S=E.context().S,graph=N.graph(s);
 const ds=m.depots.map(d=>({...d,demand:d.localDailySP*30,originalDemand:d.localDailySP*30})),by=new Map(ds.map(d=>[d.site,d]));
 const gs=m.roster.formations.map(f=>({id:f.id,owner:f.owner,site:f.site,original:f.site,people:f.metrics.personnel,need:f.metrics.dailySP*30}));
 const scope=N.sorted(new Set(ds.filter(d=>d.demand>d.monthlySP).map(d=>d.owner)));
 assert.deepEqual(scope,["Eregion","Far Harad","Greenwood","Lindon","Mordor","Near Harad","Rhûn"]);
 const initialStock=base.depots.reduce((n,d)=>n+d.stock,0),moves=[],regions=[];
 function shift(g,t){
  const a=by.get(g.site);assert(a.site!==t.site&&a.owner===t.owner&&a.component===t.component&&t.demand+g.need<=Math.floor(t.capacitySP/2));
  a.demand-=g.need;t.demand+=g.need;g.site=t.site;
 }
 function greedy(nodes,groups){
  for(const d of nodes)while(d.demand>d.monthlySP){
   const candidates=groups.filter(g=>g.site===d.site).sort((a,b)=>b.need-a.need||cmp(a.id,b.id));
   let pair=null;
   for(const g of candidates){
    const t=nodes.filter(t=>t!==d&&t.monthlySP-t.demand>=g.need&&t.capacitySP>=2*(t.demand+g.need)).sort((a,b)=>(b.monthlySP-b.demand)-(a.monthlySP-a.demand)||cmp(a.site,b.site))[0];
    if(t){pair={g,t};break}
   }
   if(!pair)break;shift(pair.g,pair.t);
  }
 }
 // If the greedy placement cannot meet issue, enumerate whole-formations
 // under the unchanged physical caps: minimize aggregate monthly shortfall,
 // then minimize changes from the original opening. Ties follow stable surplus order.
 function bestWhole(nodes,groups){
  const demand=nodes.map(d=>d.serviceMonthlySP),cap=nodes.map(d=>Math.floor(d.capacitySP/2)),prev=groups.map(g=>nodes.findIndex(d=>d.site===g.original));
  const order=groups.map((g,i)=>({g,i})).sort((a,b)=>b.g.need-a.g.need||cmp(a.g.id,b.g.id)),remain=Array(order.length+1).fill(0);
  for(let i=order.length-1;i>=0;i--)remain[i]=remain[i+1]+order[i].g.need;
  const arrangement=Array(groups.length),initial=groups.map(g=>nodes.findIndex(d=>d.site===g.site));
  let chosen=initial.slice(),best=sum(nodes,d=>Math.max(0,d.demand-d.monthlySP)),changes=initial.filter((n,i)=>n!==prev[i]).length,visited=0;
  function dfs(k,moved){
   visited++;
   const deficit=sum(nodes,(d)=>Math.max(0,demand[nodes.indexOf(d)]-d.monthlySP)),room=sum(nodes,d=>{const i=nodes.indexOf(d);return Math.max(0,Math.min(cap[i],d.monthlySP)-demand[i])});
   const lower=deficit+Math.max(0,remain[k]-room);
   if(lower>best||lower===best&&moved>=changes)return;
   if(k===order.length){best=deficit;changes=moved;chosen=arrangement.slice();return}
   const {g,i}=order[k],choices=nodes.map((d,j)=>j).filter(j=>demand[j]+g.need<=cap[j]).sort((a,b)=>Number(b===prev[i])-Number(a===prev[i])||(nodes[b].monthlySP-demand[b])-(nodes[a].monthlySP-demand[a])||cmp(nodes[a].site,nodes[b].site));
   for(const j of choices){arrangement[i]=j;demand[j]+=g.need;dfs(k+1,moved+Number(j!==prev[i]));demand[j]-=g.need;}
  }
  dfs(0,0);
  for(const d of nodes)d.demand=d.serviceMonthlySP;
  groups.forEach((g,i)=>{g.site=nodes[chosen[i]].site;nodes[chosen[i]].demand+=g.need});
  return {visited,best,changes,lowerBoundSP:Math.max(0,sum(nodes,d=>d.originalDemand)-sum(nodes,d=>Math.min(d.monthlySP,Math.floor(d.capacitySP/2))))};
 }
 for(const owner of scope){
  const legal=graph.allowed(owner,true),components=graph.components(legal).index;
  for(const component of N.sorted(new Set(ds.filter(d=>d.owner===owner).map(d=>d.component)))){
   const nodes=ds.filter(d=>d.owner===owner&&d.component===component),groups=gs.filter(g=>nodes.some(d=>d.site===g.site));
   if(!nodes.some(d=>d.demand>d.monthlySP))continue;
   assert(nodes.every(d=>legal.has(d.hex)&&components.get(d.hex)===components.get(nodes[0].hex)));
   greedy(nodes,groups);let search=null;
   if(nodes.some(d=>d.demand>d.monthlySP))search=bestWhole(nodes,groups);
   regions.push({owner,component,beforeShortfallSP:sum(nodes,d=>Math.max(0,d.originalDemand-d.monthlySP)),afterShortfallSP:sum(nodes,d=>Math.max(0,d.demand-d.monthlySP)),search});
  }
 }
 for(const g of gs.filter(g=>g.site!==g.original)){
  const a=by.get(g.original),b=by.get(g.site);assert.equal(a.component,b.component);assert.equal(a.owner,b.owner);
  moves.push({formation:g.id,owner:g.owner,component:a.component,from:a.site,to:b.site,fromHex:a.hex,toHex:b.hex,distance:S.dist(graph.hex.get(a.hex),graph.hex.get(b.hex)),people:g.people,monthlyDemandSP:g.need,fromIssueSP:a.monthlySP,fromDemandBeforeSP:a.originalDemand,fromDemandAfterSP:a.demand,toIssueSP:b.monthlySP,toDemandBeforeSP:b.originalDemand,toDemandAfterSP:b.demand});
 }
 const balances=ds.map(d=>({site:d.site,owner:d.owner,component:d.component,hex:d.hex,issueSP:d.monthlySP,beforeDemandSP:d.originalDemand,afterDemandSP:d.demand,beforeBalanceSP:d.monthlySP-d.originalDemand,afterBalanceSP:d.monthlySP-d.demand,beforeStockSP:d.openingStockSP,afterStockSP:d.demand*2,capacitySP:d.capacitySP}));
 assert(balances.every(d=>d.afterStockSP<=d.capacitySP));assert.equal(sum(balances,d=>d.afterStockSP),initialStock);
 const result={schema:"EVS-P02F-restationing-v1",openingVersion:"p02f-v1",sources:{p02e:sha("p02e_genesis_input.json"),p02d:sha("p02d_opening_approved_v2.json.gz"),p02c:sha("p02c_domestic_placement.json.gz")},scope,policy:"Whole formations; descending demand from deficits to largest currently surplus eligible depot, legal single component with two months stock within unchanged capacity; exhaustive minimum-shortfall/minimum-moves search if greedy cannot satisfy constraints.",splits:[],moves,regions,balances};
 const projected=O.project(base,result);for(const d of projected.depots)assert.equal(d.stock,balances.find(b=>b.site===d.id).afterStockSP);
 return result;
}
if(require.main===module){const r=build(),out=JSON.stringify(r,null,2)+"\n",target=path.join(ref,"p02f_restationing.json");if(process.argv.includes("--check"))assert.equal(fs.readFileSync(target,"utf8"),out);else{fs.mkdirSync(run,{recursive:true});fs.writeFileSync(target,out);fs.writeFileSync(path.join(run,"moves.csv"),csv(r.moves));fs.writeFileSync(path.join(run,"depot-balances.csv"),csv(r.balances))}console.log(JSON.stringify({moves:r.moves.length,people:sum(r.moves,m=>m.people),splits:r.splits.length,regions:r.regions,remaining:r.balances.filter(b=>b.afterBalanceSP<0)},null,2))}
module.exports={build,browser,source,csv,root,ref,run,read};

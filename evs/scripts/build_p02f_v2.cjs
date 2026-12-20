"use strict";
// Reproducible minimum-parent-split search, with exact lots from the approved roster.
const fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto"),assert=require("node:assert/strict"),B=require("./build_p02f_restationing.cjs"),V1=require("../lb/evs_opening_p02f.cjs"),V2=require("../lb/evs_opening_p02f_v2.cjs"),N=require("../lb/domestic_network_p02c.cjs");
const run=path.join(B.root,"runs/p02f/v2"),source=B.source,sum=N.sum,cmp=N.cmp,sha=n=>crypto.createHash("sha256").update(source(n)).digest("hex"),initial=()=>V1.project(JSON.parse(source("p02e_genesis_input.json")),JSON.parse(source("p02f_restationing.json")));
const popcount=v=>v.toString(2).replaceAll("0","").length;
function* combos(n,k,start=0,cur=[]){if(!k){yield cur;return}for(let i=start;i<=n-k;i++)yield* combos(n,k-1,i+1,[...cur,i])}
function build(){
 const base=initial(),v1=JSON.parse(source("p02f_restationing.json")),m=B.read("p02d_opening_approved_v2.json.gz"),E=B.browser(),s=E.open("p02f-v1").state,S=E.context().S,graph=N.graph(s),co=new Map(s.roster.cohorts.map(c=>[c.id,c])),originals=new Map(m.roster.formations.map(g=>[g.id,g]));
 const groups=base.groups.map(g=>({...g,site:v1.balances.find(d=>d.hex===g.hex&&d.owner===g.owner).site,lots:["Eregion","Greenwood"].includes(g.owner)?g.parts.map(([i,q])=>{const c=co.get(base.refs[i][0]);return {i,q,kind:c.kind,domain:c.domain,daily:q*({personnel:1,creature:2,hardware:0}[c.domain])}}):[]}));
 const ds=v1.balances.map(d=>({...d,serviceMonthlySP:m.depots.find(x=>x.site===d.site).serviceMonthlySP})),by=new Map(ds.map(d=>[d.site,d])),placements=[],proof=[];
 const regions=["Eregion","Greenwood"];
 function piece(g,site,lots,id){return {id,site,parts:g.parts.filter(([i])=>lots.some(p=>p.i===i)),dailySP:sum(lots,p=>p.daily),slots:sum(lots,p=>p.q),personnel:sum(lots,p=>p.domain==="personnel"?p.q:0)}}
 function record(g,targets){
  if(targets.length===1&&targets[0].site===g.site)return;
  const p=targets.map((t,i)=>piece(g,t.site,t.lots,i===0?g.id:g.id+"-p02f2-detachment-"+i));placements.push({parent:g.id,owner:g.owner,from:g.site,pieces:p});
 }
 for(const owner of regions){
  const sites=ds.filter(d=>d.owner===owner),gs=groups.filter(g=>g.owner===owner),legal=graph.allowed(owner,true),components=graph.components(legal).index;
  assert(sites.every(d=>legal.has(d.hex)&&components.get(d.hex)===components.get(sites[0].hex)&&d.component===sites[0].component));assert(sites.every(d=>d.serviceMonthlySP===0));
  if(owner==="Eregion"){
   let best=null,visited=0,assignment=[],need=sites.map(()=>0);
   function walk(i){visited++;if(i===gs.length){const cap=sum(sites,d=>Math.max(0,2*need[sites.indexOf(d)]-d.capacitySP)),moves=assignment.filter((j,k)=>sites[j].site!==gs[k].site).length;
    if(!best||cap<best.cap||cap===best.cap&&moves<best.moves)best={cap,moves,assignment:[...assignment]};return}
    for(let j=0;j<sites.length;j++){const n=gs[i].dailySP*30;if(need[j]+n>sites[j].issueSP)continue;assignment[i]=j;need[j]+=n;walk(i+1);need[j]-=n}}
   walk(0);assert(best);gs.forEach((g,i)=>record(g,[{site:sites[best.assignment[i]].site,lots:g.lots}]));
   proof.push({owner,minimumSplits:0,wholeSearchVisited:visited,capacityIncreaseSP:best.cap,wholeMoves:best.moves});
   continue;
  }
  // All Greenwood packages are foot; preserve every entire group-local source
  // lot, bundle every embedded/hero leader with the largest ordinary lot.
  // No paired animals/crew/equipment may be detached by this algorithm.
  assert(gs.every(g=>g.lots.every(p=>p.domain==="personnel")&&originals.get(g.id).packages.every(p=>!p.companions.length)));
  const minimumWhole=sum(sites.filter(d=>d.issueSP>=Math.min(...gs.map(g=>g.dailySP*30))),d=>d.issueSP),totalDemand=sum(gs,g=>g.dailySP*30);
  assert(minimumWhole<totalDemand);
  function solve(indices,capOnly,maxChildren){
   const chosen=indices.map(i=>gs[i]),pack=chosen.flatMap(g=>{const ordinary=g.lots.filter(p=>p.kind==="ordinary"),core=ordinary.reduce((a,b)=>a.daily>b.daily?a:b);return [g.lots.filter(p=>p.kind!=="ordinary"||p.i===core.i),...ordinary.filter(p=>p.i!==core.i).map(p=>[p])].map((lots,i)=>({g,lots,core:i===0,demand:sum(lots,p=>p.daily)}))}).sort((a,b)=>b.demand-a.demand);
   const whole=gs.filter(g=>!chosen.includes(g)).sort((a,b)=>b.dailySP-a.dailySP),rem=sites.map(d=>Math.floor(Math.min(d.issueSP,capOnly?Math.floor(d.capacitySP/2):Infinity)/30)),x={},y=[],memo=new Set(),smemo=new Set(),used=Object.fromEntries(chosen.map(g=>[g.id,0]));
   const order=(g,d)=>sites.map((_,j)=>j).filter(j=>rem[j]>=d).sort((a,b)=>Number(sites[b].site===g.site)-Number(sites[a].site===g.site)||rem[b]-rem[a]||a-b);
   let visits=0,leaves=0,packVisits=0;
   function split(k){packVisits++;if(sum(Object.values(used),popcount)>maxChildren)return false;if(k===pack.length)return Object.values(used).every(v=>popcount(v)>=2);
    const key=k+"|"+rem.join(",")+"|"+Object.values(used).join(",");if(smemo.has(key))return false;
    const p=pack[k],old=used[p.g.id];for(const j of order(p.g,p.demand)){used[p.g.id]=old|(1<<j);rem[j]-=p.demand;y[k]=j;if(split(k+1))return true;rem[j]+=p.demand;used[p.g.id]=old}smemo.add(key);return false}
   function walk(k){visits++;const key=k+"|"+rem.join(",");if(memo.has(key))return false;
    if(k===whole.length){leaves++;if(split(0))return true;memo.add(key);return false}
    const q=whole[k];for(const j of order(q,q.dailySP)){x[q.id]=j;rem[j]-=q.dailySP;if(walk(k+1))return true;rem[j]+=q.dailySP}memo.add(key);return false}
   const ok=walk(0);return {ok,indices,visits,leaves,packVisits,whole,pack,x,y};
  }
  const one=[];for(const ids of combos(gs.length,1)){const r=solve(ids,false,7);one.push({parent:gs[ids[0]].id,wholeLeaves:r.leaves,visited:r.visits});assert(!r.ok&&r.leaves===0,"one-parent alternative found")}
  const fixedCap=[];for(const ids of combos(gs.length,2)){const r=solve(ids,true,14);fixedCap.push({parents:ids.map(i=>gs[i].id),wholeLeaves:r.leaves,visited:r.visits});assert(!r.ok&&r.leaves===0,"fixed capacity alternative found")}
  let selected=null;for(const ids of combos(gs.length,2)){const r=solve(ids,false,4);if(r.ok){selected=r;break}}
  assert(selected,"no two-parent/four-child allocation");const {whole,pack,x,y}=selected;
  for(const g of whole)record(g,[{site:sites[x[g.id]].site,lots:g.lots}]);
  for(const i of selected.indices){const g=gs[i],dest=new Map();let coreSite;
   pack.forEach((p,k)=>{if(p.g!==g)return;const site=sites[y[k]].site;if(p.core)coreSite=site;if(!dest.has(site))dest.set(site,[]);dest.get(site).push(...p.lots)});
   assert.equal(dest.size,2);record(g,[{site:coreSite,lots:dest.get(coreSite)},...[...dest].filter(([id])=>id!==coreSite).map(([site,lots])=>({site,lots}))])
  }
  proof.push({owner,minimumSplits:2,minimumChildren:4,wholeFitIssueSP:minimumWhole,totalDemandSP:totalDemand,oneSplitSearch:one,unchangedCapacityTwoSplitSearch:fixedCap,selectedParents:selected.indices.map(i=>gs[i].id),selectedVisited:selected.visits,selectedWholeLeaves:selected.leaves,selectedPackVisits:selected.packVisits});
 }
 const replace=new Map(placements.map(p=>[p.parent,p.pieces])),after=groups.flatMap(g=>replace.get(g.id)??[{id:g.id,site:g.site,dailySP:g.dailySP}]);
 const balances=ds.map(d=>{const demand=d.serviceMonthlySP+30*sum(after.filter(g=>g.site===d.site),g=>g.dailySP),stock=2*demand;return {site:d.site,owner:d.owner,component:d.component,hex:d.hex,issueSP:d.issueSP,beforeDemandSP:d.afterDemandSP,afterDemandSP:demand,beforeStockSP:d.afterStockSP,afterStockSP:stock,oldCapacitySP:d.capacitySP,newCapacitySP:Math.max(d.capacitySP,stock),balanceSP:d.issueSP-demand}});
 assert(balances.every(d=>d.balanceSP>=0));assert.equal(sum(balances,d=>d.afterStockSP),sum(base.depots,d=>d.stock));
 for(const p of placements)for(const t of p.pieces){assert.equal(by.get(p.from).component,by.get(t.site).component);assert.equal(by.get(p.from).owner,by.get(t.site).owner)}
 const result={schema:"EVS-P02F-restationing-v2",openingVersion:"p02f-v2",sources:{p02e:sha("p02e_genesis_input.json"),p02fV1:sha("p02f_restationing.json")},scope:regions,policy:"Whole placement first; capacity only up to final exact 60-day demand stock. Minimum 2 split parents in Greenwood, two children each; existing lots and embedded/hero core stay intact. Stable first feasible issue-constrained search after proving old-capacity search impossible.",placements,capacityChanges:balances.filter(d=>d.oldCapacitySP!==d.newCapacitySP).map(d=>({site:d.site,owner:d.owner,hex:d.hex,oldCapacitySP:d.oldCapacitySP,newCapacitySP:d.newCapacitySP,requiredStockSP:d.afterStockSP})),balances,proof};
 V2.project(base,result);return result;
}
if(require.main===module){const r=build(),out=JSON.stringify(r,null,2)+"\n",target=path.join(B.ref,"p02f_restationing_v2.json");if(process.argv.includes("--check"))assert.equal(fs.readFileSync(target,"utf8"),out);else{fs.mkdirSync(run,{recursive:true});fs.writeFileSync(target,out);fs.writeFileSync(path.join(run,"capacity-changes.csv"),B.csv(r.capacityChanges));fs.writeFileSync(path.join(run,"depot-balances.csv"),B.csv(r.balances));fs.writeFileSync(path.join(run,"formation-placements.csv"),B.csv(r.placements.flatMap(p=>p.pieces.map(t=>({parent:p.parent,owner:p.owner,from:p.from,child:t.id,to:t.site,people:t.personnel,monthlyDemandSP:t.dailySP*30,wholeLotRefs:JSON.stringify(t.parts),split:p.pieces.length>1})))))}console.log(JSON.stringify({capacityChanges:r.capacityChanges,placements:r.placements.length,splits:r.placements.filter(p=>p.pieces.length>1)},null,2))}
module.exports={build,initial,run,source,B};

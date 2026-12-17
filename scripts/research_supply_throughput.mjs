// Read-only supply throughput diagnostic; no engine mutations.
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {resolve} from 'node:path';
export function parseCSV(s){
 const result=[];let row=[],v="",q=false;
 for(let i=0;i<s.length;i++){const c=s[i];if(q){if(c==='"'){if(s[i+1]==='"'){v+='"';i++}else q=false}else v+=c}else if(c==='"')q=true;else if(c===','){row.push(v);v=""}else if(c==='\n'){row.push(v.replace(/\r$/,""));result.push(row);row=[];v=""}else v+=c}
 if(v||row.length){row.push(v.replace(/\r$/,""));result.push(row)}
 const h=result.shift();return result.filter(r=>r.length>1).map(r=>{if(r.length!==h.length)throw Error("CSV width");return Object.fromEntries(h.map((k,i)=>[k,r[i]]))});
}
export function allocate(map,crosswalk,csv,preset,access,scale){
 const dec=s=>{if(!/^\d+(\.\d+)?$/.test(s))throw Error("invalid decimal");const [a,b=""]=s.split(".");return [BigInt(a+b),10n**BigInt(b.length)]};
 if(![1,4].includes(scale)||![0,1,5].includes(access))throw Error("invalid scale or access");
 const rows=parseCSV(csv).filter(x=>x.preset===preset), stocks={},reserves={},groups={},ids=new Set(),owner=Object.fromEntries(map.tiles.map(t=>[t.id,t.owner]));
 for(const c of crosswalk.cells){if(ids.has(c.hex_id)||!owner[c.hex_id])throw Error("bad crosswalk");ids.add(c.hex_id);(groups[c.sector_id]??=[]).push(c.hex_id)}
 for(const s of rows){
  const g=(groups[s.sector_id]??[]).sort(),n=g.length;
  if(g.some(k=>owner[k]!==s.owner))throw Error("owner mismatch");
  const [qn,qd]=dec(s.step3K_grain_t),[an,ad]=dec(s.allocated_km2);
  const total=(qn*1000n*BigInt(scale)/qd)*BigInt(access)/100n,area=an*BigInt(scale),mapped=BigInt(crosswalk.nominal_hex_area_km2*n)*ad;
  if(mapped>area)throw Error("mapped area exceeds sector");
  const on=total*mapped/area,off=total-on;
  if(n){const each=on/BigInt(n),extra=on%BigInt(n);g.forEach((id,i)=>stocks[id]={owner:s.owner,kg:Number(each+(BigInt(i)<extra?1n:0n))})}
  reserves[s.sector_id]={owner:s.owner,kg:Number(off)};
  if(g.reduce((sum,id)=>sum+stocks[id].kg,0)+Number(off)!==Number(total))throw Error("allocation conservation");
 }
 if(Object.keys(stocks).length!==ids.size)throw Error("missing mapped sector");
 return {stocks,reserves};
}
export function solve(map,p){
 const nat=(v,n)=>{if(!Number.isSafeInteger(v)||v<0)throw Error("invalid "+n);return v};
 if(p.classification!=="GAMEPLAY_ASSUMPTION"||!p.faction||!p.control||!p.demands||!p.stocks||!p.reserves)throw Error("explicit policy required");
 const S="@source",T="@sink",E="@entry",nodes=new Set(map.tiles.map(x=>x.id));
 if(nodes.size!==map.tiles.length||[S,T,E].some(x=>nodes.has(x)))throw Error("duplicate or reserved node");
 const blocked=new Set(p.blockedTiles??[]),cuts=new Set((p.cutEdges??[]).map(x=>[...x].sort().join("|")));
 for(const id of blocked)if(!nodes.has(id))throw Error("unknown blocked tile");
 if(!nodes.has(p.entry))throw Error("unknown entry tile");
 for(const id of nodes)if(typeof p.control[id]!=="string")throw Error("missing control");
 const friendly=id=>nodes.has(id)&&p.control[id]===p.faction,open=id=>friendly(id)&&!blocked.has(id);
 const adj=new Map([...nodes,S,T,E].map(x=>[x,[]])),edges=[],keys=new Set();
 function add(a,b,c,rev,kind,id){const x={a,b,c,r:c,kind,id},y={a:b,b:a,c:rev,r:rev};x.rev=y;y.rev=x;adj.get(a).push(x);adj.get(b).push(y);edges.push(x)}
 const cap=nat(p.edgeCapacityKg,"edge capacity"),ecap=nat(p.entryCapacityKg,"entry capacity");
 for(const e of map.routes){
  const k=[e.a,e.b].sort().join("|");if(!nodes.has(e.a)||!nodes.has(e.b)||e.a===e.b||keys.has(k))throw Error("invalid route");keys.add(k);
  if(e.permission==="EXERCISE_ONLY"&&open(e.a)&&open(e.b)&&!cuts.has(k)){const c=nat(p.edgeOverrides?.[k]??cap,"edge override");add(e.a,e.b,c,c,"route",k)}
 }
 for(const k of cuts)if(!keys.has(k))throw Error("unknown cut");
 for(const [k,v] of Object.entries(p.edgeOverrides??{})){if(!keys.has(k))throw Error("unknown override");nat(v,"edge override")}
 let local=0,reserve=0,demand=0;
 for(const [id,s] of Object.entries(p.stocks)){if(!nodes.has(id))throw Error("unknown stock");nat(s.kg,"stock");if(s.owner===p.faction&&friendly(id)){local+=s.kg;add(S,id,s.kg,0,"local",id)}}
 for(const s of Object.values(p.reserves)){nat(s.kg,"reserve");if(s.owner===p.faction)reserve+=s.kg}
 if(open(p.entry)){const c=Math.min(reserve,ecap);add(S,E,c,0,"entry",p.entry);add(E,p.entry,c,0,"entry link",p.entry)}
 for(const [id,v] of Object.entries(p.demands)){if(!nodes.has(id))throw Error("unknown demand");demand+=nat(v,"demand");if(friendly(id))add(id,T,v,0,"demand",id)}
 let total=0;
 while(true){
  const parents=new Map([[S,null]]),q=[S];
  for(let i=0;i<q.length&&!parents.has(T);i++)for(const e of adj.get(q[i]))if(e.r>0&&!parents.has(e.b)){parents.set(e.b,e);q.push(e.b)}
  if(!parents.has(T))break;
  let n=Infinity;
  for(let v=T;v!==S;){const e=parents.get(v);n=Math.min(n,e.r);v=e.a}
  for(let v=T;v!==S;){const e=parents.get(v);e.r-=n;e.rev.r+=n;v=e.a}
  total+=n;
 }
 const reachable=new Set([S]),queue=[S];
 for(let i=0;i<queue.length;i++)for(const e of adj.get(queue[i]))if(e.r>0&&!reachable.has(e.b)){reachable.add(e.b);queue.push(e.b)}
 const delivered=Object.fromEntries(Object.keys(p.demands).map(k=>[k,0])),bal=new Map([...nodes,S,T,E].map(k=>[k,0])),cut=[],usedRoutes=[];
 let cutKg=0,draw=0,entry=0;
 for(const e of edges){
  const f=e.c-e.r;
  if(f>e.c||f< -e.rev.c)throw Error("flow capacity");
  bal.set(e.a,bal.get(e.a)-f);bal.set(e.b,bal.get(e.b)+f);
  const c=reachable.has(e.a)&&!reachable.has(e.b)?e.c:reachable.has(e.b)&&!reachable.has(e.a)?e.rev.c:0;
  if(c){cutKg+=c;cut.push({kind:e.kind,id:e.id,kg:c})}
  if(e.kind==="demand")delivered[e.id]=f;
  if(e.kind==="local")draw+=f;
  if(e.kind==="entry")entry+=f;
  if(e.kind==="route"&&f)usedRoutes.push({from:f>0?e.a:e.b,to:f>0?e.b:e.a,kg:Math.abs(f)});
 }
 if(cutKg!==total||draw+entry!==total||Object.values(delivered).reduce((s,x)=>s+x,0)!==total||bal.get(S)!==-total||bal.get(T)!==total||[...bal].some(([k,v])=>k!==S&&k!==T&&v!==0))throw Error("flow conservation");
 return {classification:"GAMEPLAY_ASSUMPTION",faction:p.faction,demandKg:demand,deliveredKg:total,shortfallKg:demand-total,localStockKg:local,offMapReserveKg:reserve,localDrawKg:draw,entryDrawKg:entry,deliveredByTile:delivered,minCutKg:cutKg,minCut:cut,usedRoutes,actualHistoricalDelivery:null};
}
export function run(input){
 const {map,crosswalk,csv,setup}=input,control=Object.fromEntries(map.tiles.map(x=>[x.id,x.initial_occupation??x.owner])),entries={Gondor:"I2026-C121-R085",Mordor:"I2026-C136-R080"},cases=[];
 const base=(a,faction)=>({classification:"GAMEPLAY_ASSUMPTION",faction,control,stocks:a.stocks,reserves:a.reserves,entry:entries[faction],edgeCapacityKg:600000,entryCapacityKg:1000000});
 for(const preset of ["Minimal","Central","Maximal"])for(const access of [0,1,5])for(const scale of [1,4]){
  const a=allocate(map,crosswalk,csv,preset,access,scale);
  for(const faction of ["Gondor","Mordor"]){
   const demands={};
   for(const b of setup.banners.filter(b=>b.faction===faction))demands[b.tile]=(demands[b.tile]??0)+Object.values(b.units).reduce((s,x)=>s+x,0)*850*30;
   const p={...base(a,faction),demands};
   for(const scenario of ["opening","entry_closed","local_only"]){
    const override=scenario==="entry_closed"?{blockedTiles:[p.entry]}:scenario==="local_only"?{entryCapacityKg:0}:{};
    cases.push({preset,access,scale,scenario,...solve(map,{...p,...override})});
   }
  }
 }
 const a=allocate(map,crosswalk,csv,"Central",1,1),p={...base(a,"Gondor"),demands:{"I2026-C119-R086":306000,"I2026-C126-R084":255000}};
 const open=solve(map,p),bridge=solve(map,{...p,cutEdges:[["I2026-C120-R085","I2026-C121-R085"]]}),siege=solve(map,{...p,blockedTiles:["I2026-C126-R084"]});
 const stress=[];
 for(const scale of [1,4])for(const access of [1,5]){
  const a=allocate(map,crosswalk,csv,"Central",access,scale);
  for(const entryCapacityKg of [1000000,3000000,10000000]){
   const x=solve(map,{...base(a,"Gondor"),demands:{"I2026-C121-R085":Math.ceil(109567.09205286398*.85*30)},entryCapacityKg});
   stress.push({scale,access,entryCapacityKg,...x});
  }
 }
 if(map.tiles.length!==47||map.routes.length!==47||cases.length!==108||stress.length!==12||cases.some(x=>x.access===0&&x.deliveredKg!==0)||open.deliveredKg!==561000||bridge.deliveredByTile["I2026-C119-R086"]>=306000||siege.deliveredByTile["I2026-C126-R084"]!==a.stocks["I2026-C126-R084"].kg)throw Error("fixture test");
 const tiny={tiles:[{id:"a"},{id:"b"},{id:"c"},{id:"d"}],routes:[{a:"a",b:"b",permission:"EXERCISE_ONLY"},{a:"b",b:"c",permission:"EXERCISE_ONLY"},{a:"b",b:"d",permission:"EXERCISE_ONLY"}]};
 const toy={classification:"GAMEPLAY_ASSUMPTION",faction:"F",control:{a:"F",b:"F",c:"F",d:"F"},stocks:{a:{owner:"F",kg:100},c:{owner:"F",kg:10},d:{owner:"Other",kg:1000}},reserves:{r:{owner:"F",kg:100},r2:{owner:"Other",kg:1000}},entry:"a",entryCapacityKg:100,edgeCapacityKg:50,demands:{c:100,d:100}};
 const t=solve(tiny,toy),n=solve(tiny,{...toy,control:{...toy.control,b:"Independent"}}),h=solve(tiny,{...toy,control:{...toy.control,d:"Other"}}),blocked=solve(tiny,{...toy,blockedTiles:["c"]});
 if(t.deliveredKg!==60||n.deliveredKg!==10||h.deliveredKg!==60||blocked.deliveredByTile.c!==10||t.offMapReserveKg!==100||t.localStockKg!==110)throw Error("shared bottleneck/access controls");
 let invalid=false;try{solve(tiny,{...toy,entry:"missing"})}catch(e){invalid=true}if(!invalid)throw Error("invalid entry accepted");
 return {classification:"GAMEPLAY_ASSUMPTION",scope:"47-cell exact static map. One 30-day period with annual conditional extraction stock present at start. Max total flow not fairness, timing, or actual delivery; no state mutation. Area and crop x4, fixed hex size; no historical adoption.",cases,controls:{open,bridge,siege},stress,syntheticControls:{sharedBottleneck:t.deliveredKg,neutralTransitDenied:n.deliveredKg,hostileDemandDenied:h.deliveredByTile.d,siegeLocalOnly:blocked.deliveredByTile.c,invalidEntryRejected:invalid},test:"PASS"};
}
const paths={
  "map": "deliverables/03_ME1990_BRANCHING_OPENING_GAMEPLAY.json",
  "crosswalk": "deliverables/03_ME1990_BRANCHING_RESOURCE_CROSSWALK_GAMEPLAY.json",
  "csv": "archive/stages/step_10/outputs/SA3429_178_Region_First_Order_Integrated.csv",
  "setup": "deliverables/05_ME1990_REAL_OPENING_SLICE_EXERCISE.json"
};
function load(){return Object.fromEntries(Object.entries(paths).map(([k,p])=>{const s=readFileSync(new URL('../'+p,import.meta.url),'utf8');return [k,k==='csv'?s:JSON.parse(s)]}));}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){const input=load();if(process.argv[2]){const cfg=JSON.parse(readFileSync(process.argv[2],'utf8'));console.log(JSON.stringify(solve(JSON.parse(readFileSync(cfg.mapPath,'utf8')),cfg.policy),null,2));}else console.log(JSON.stringify(run(input),null,2));}

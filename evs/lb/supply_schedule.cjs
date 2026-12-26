"use strict";
// Supply line schedule (roadmap P05). A read-only planner that turns a P04 route candidate into a
// concrete supply plan without changing the campaign state:
//  - places the forward depots (relays) a march needs, on lawful buildable hexes, so no stretch is
//    longer than the formations can carry and every relay is within the engine's freight range of
//    the stop that feeds it;
//  - sizes each relay in the engine's 100,000-ration modules and prices it with the campaign's own
//    construction rule (P02E: 15,000 SP per module), checking the actor's military SP over time;
//  - assigns real builder formations (the actor's own groups, not the marching army), with their
//    march time and a configurable construction time;
//  - schedules freight month by month under the engine's shared per-edge cap, including capacity
//    already reserved by other lines (so two lines competing for one corridor are staged);
//  - reports when each stop is commissioned (built and stocked) and the protected departure month
//    (every relay stocked before the army leaves) and the staged departure month (each relay
//    stocked by the month the army reaches it);
//  - tries every lawful P04 candidate and returns the earliest arrival, with structured reasons for
//    each candidate that cannot be supplied.
// It stops before chronological scheduling (P06): no orders are issued and nothing is reserved in
// the state. Construction time follows the owner-approved rule (2026-12-20): 40 builders per
// 100,000-ration module, about 30 days on site, more builders building more modules side by side
// (a gameplay assumption, 1,120 builder-days per Shirley 1996). `buildDays` overrides it with a
// fixed number of days for every relay (0 = the old instant rule).
const S=require("./strategic_campaign.cjs"),R=require("./route_options.cjs"),M=require("./economic_allocation_p02e.cjs");
const ok=(v,m)=>{if(!v)throw Error(m)},sum=(a,f)=>a.reduce((n,x)=>n+f(x),0);
const MODULE=100000,edgeKey=(a,b)=>a<b?a+"|"+b:b+"|"+a,fmt=n=>Math.round(n).toLocaleString("en-US");

// Shared ledger between competing lines: month index -> edge -> SP of freight already committed,
// and depot hex -> rations already promised to other lines out of its stock.
function ledger(){return {months:new Map(),sites:new Map(),groups:new Set(),sp:new Map()}}
const promised=(L,h)=>L?.sites.get(h)??0,promise=(L,h,q)=>{if(L&&q)L.sites.set(h,(L.sites.get(h)??0)+q)};
const used=(L,m,e)=>L?.months.get(m)?.get(e)??0;
function commit(L,m,e,q){if(!L||!q)return;let x=L.months.get(m);if(!x)L.months.set(m,x=new Map());x.set(e,(x.get(e)??0)+q)}

function funds(s,actor){
 const a=s.military?.accounts?.filter(x=>x.owner===actor)??[];
 return a.length?{balance:sum(a,x=>x.balanceSP),monthly:sum(a,x=>x.monthlySP??0)}:null;
}
const fundedMonth=(f,cost)=>!f?0:cost<=f.balance?0:f.monthly>0?Math.ceil((cost-f.balance)/f.monthly):Infinity;

// Place relays along the path. Stops are existing friendly sites on the path plus new relays.
function placeRelays(s,g,actor,path,forms,sites,freightRules){
 // Elapsed days, not movement points: a step that does not fit in what is left of the month waits
 // for the next one, and the army eats on those idle days too (as the engine charges them).
 const acc=[0],cap=Math.min(s.rules.monthDays,s.rules.movement);let used=0;
 for(let i=1;i<path.length;i++){const c=g.cost(g.ix.get(path[i-1]),g.ix.get(path[i]));let t=acc[i-1];if(used+c>cap){t+=s.rules.monthDays-used;used=0}acc.push(t+c);used+=c}
 const demand=sum(forms,f=>f.demandPerDay),carryFull=forms.length?Math.min(...forms.map(f=>f.demandPerDay>0?Math.floor(f.capacity/f.demandPerDay):Infinity)):Infinity;
 const carryNow=forms.length?Math.min(...forms.map(f=>f.demandPerDay>0?Math.floor(f.stock/f.demandPerDay):Infinity)):Infinity;
 const range=s.rules.freightRange,rules=S.routeRules(s,actor,false);
 const buildable=i=>{const h=g.ix.get(path[i]);return !sites.has(h.id)&&!s.sites.some(d=>d.hex===h.id)&&S.constructionFriend(s,actor,h.owner)&&!rules.contested(h.id)&&!rules.besieged(h.id)};
 const stops=[],problems=[];
 let i=0;if(sites.has(path[0]))stops.push({index:0,hex:path[0],site:sites.get(path[0]).id,existing:true,atDay:0});
 else{ // The army starts away from a depot: its first stretch runs on what it carries now.
  let j=0;while(j+1<path.length&&acc[j+1]<=carryNow&&!sites.has(path[j+1]))j++;
  const k=path.findIndex((h,x)=>x>0&&x<=j+1&&sites.has(h));
  if(k>0){stops.push({index:k,hex:path[k],site:sites.get(path[k]).id,existing:true,atDay:acc[k]});i=k}
  else if(acc.at(-1)<=carryNow)return {acc,stops,demand,carry:carryFull,problems,noSource:true};
  else{problems.push({kind:"no-source",text:"The army is not at a depot and reaches none on what it carries ("+carryNow+" days)"});return {acc,stops,demand,carry:carryFull,problems}}
 }
 while(acc.at(-1)-acc[i]>carryFull){
  // Prefer an existing friendly site in reach, otherwise the furthest buildable hex in reach.
  let reach=i;while(reach+1<path.length&&acc[reach+1]-acc[i]<=carryFull&&reach+1-i<=range)reach++;
  // An existing depot is used only if it can hold the refill the army will need there.
  const totalCap=sum(forms,f=>f.capacity),fits=j=>sites.get(path[j]).capacity>=Math.min(demand*(acc[j]-acc[i]),totalCap);
  let next=-1;for(let j=reach;j>i;j--)if(sites.has(path[j])&&fits(j)){next=j;break}
  if(next<0)for(let j=reach;j>i;j--)if(buildable(j)){next=j;break}
  if(next<0){problems.push({kind:"no-relay-site",from:path[i],within:path.slice(i+1,reach+1),text:"No lawful buildable hex within "+Math.min(carryFull,acc[reach]-acc[i])+" days of "+path[i]+" (needs own or construction-permitted, uncontested ground)"});break}
  const d=sites.get(path[next]);stops.push(d?{index:next,hex:path[next],site:d.id,existing:true,atDay:acc[next]}:{index:next,hex:path[next],site:null,existing:false,atDay:acc[next],owner:g.ix.get(path[next]).owner});i=next;
 }
 // Freight between consecutive stops must stay within range and on freight-lawful ground.
 for(let k=1;k<stops.length;k++){const a=stops[k-1],b=stops[k],seg=path.slice(a.index,b.index+1);
  if(seg.length-1>range)problems.push({kind:"freight-range",from:a.hex,to:b.hex,text:"Stops "+a.hex+" and "+b.hex+" are "+(seg.length-1)+" hexes apart, beyond freight range "+range});
  const bad=seg.find(h=>!freightRules.enter(g.ix.get(h)));if(bad)problems.push({kind:"freight-corridor",hex:bad,owner:g.ix.get(bad).owner,text:"Freight cannot pass "+bad+" ("+(g.ix.get(bad).owner??"unassigned")+"): needs supply rights or is contested"})}
 return {acc,stops,demand,carry:carryFull,problems};
}

// Builders: the actor's own present formations outside the marching army, each able to reach
// its relays on its own carried food. Greedy assignment by earliest finish.
const PER_MODULE=40,MODULE_DAYS=30;
function people(s,g){return sum(s.roster.lots.filter(l=>l.place==="group:"+g.id&&["ready","regrouping"].includes(l.status)&&s.roster.cohorts.find(c=>c.id===l.cohortId)?.domain==="personnel"),l=>l.quantity)}
function constructionDays(s,g,capacity,buildDays=null){if(buildDays!==null)return buildDays;const crews=Math.floor(people(s,g)/PER_MODULE);return crews?MODULE_DAYS*Math.ceil(Math.ceil(capacity/MODULE)/crews):null}
function assignBuilders(s,actor,relays,exclude,{builders=null,buildDays=null}={}){
 const g=R.graph(s),rules=S.routeRules(s,actor,false),memo=new Map();
 const route=(a,b)=>{const k=a+">"+b;if(!memo.has(k)){const p=R.search(s,g,rules,a,b);let c=0;if(p)for(let i=1;i<p.length;i++)c+=g.cost(g.ix.get(p[i-1]),g.ix.get(p[i]));memo.set(k,p?{cost:c,path:p}:null)}return memo.get(k)};
 const pool=(builders??s.groups.filter(x=>x.owner===actor&&!exclude.has(x.id)).map(x=>x.id)).map(id=>{const x=s.groups.find(g=>g.id===id);ok(x,"unknown builder "+id);return x})
  .filter(x=>x.owner===actor&&!exclude.has(x.id)).map(x=>({id:x.id,g:x,hex:x.hex,day:0,stock:x.stock,demand:S.demand(s,x)}));
 const out=[],problems=[];
 for(const r of relays){let best=null;
  // Only the nearest few formations by map distance are routed, to keep the plan interactive.
  const near=[...pool].sort((a,b)=>S.dist(g.ix.get(a.hex),g.ix.get(r.hex))-S.dist(g.ix.get(b.hex),g.ix.get(r.hex))||a.id.localeCompare(b.id)).slice(0,8);
  for(const b of near){const p=b.hex===r.hex?{cost:0,path:[r.hex]}:route(b.hex,r.hex);if(!p)continue;const work=constructionDays(s,b.g,r.capacity??MODULE,buildDays);if(work===null)continue;const need=b.demand*(p.cost+work);if(need>b.stock)continue;const done=b.day+p.cost+work;if(!best||done<best.done||done===best.done&&b.id<best.b.id)best={b,p,done,need}}
  if(!best){problems.push({kind:"no-builder",hex:r.hex,text:"No "+actor+" formation outside the army can reach "+r.hex+" on its own rations to build"});out.push(null);continue}
  const b=best.b;out.push({builder:b.id,from:b.hex,marchDays:best.p.cost,startDay:b.day,readyDay:best.done});b.hex=r.hex;b.day=best.done;b.stock-=best.need}
 return {assignments:out,problems};
}

// Month-by-month freight from upstream stops with stock to downstream stops with deficits,
// farthest first, sharing each edge's monthly cap with whatever the ledger already holds.
function scheduleFreight(s,path,stops,openMonth,maxMonths,L){
 const cap=s.rules.edgeFreight,segEdges=stops.map((st,k)=>k?path.slice(stops[k-1].index,st.index+1).slice(1).map((h,i)=>edgeKey(path[stops[k-1].index+i],h)):[]);
 const local=ledger(),have=stops.map(st=>st.stock-promised(L,st.hex)),need=stops.map(st=>st.need),done=stops.map((st,k)=>have[k]>=need[k]?(openMonth[k]??0):null),moves=[];let bottleneck=false;
 for(let m=0;m<maxMonths&&done.some(x=>x===null);m++){
  const spare=segEdges.map(es=>es.length?Math.min(...es.map(e=>cap-used(L,m,e)-used(local,m,e))):Infinity);
  if(spare.some((x,k)=>k&&x<cap))bottleneck=true;
  for(let k=stops.length-1;k>0;k--){if(openMonth[k]>m||have[k]>=need[k])continue;
   for(let src=k-1;src>=0&&have[k]<need[k];src--){if(openMonth[src]>m)break;const surplus=have[src]-need[src];if(surplus<=0)continue;
    let q=Math.min(need[k]-have[k],surplus);for(let j=src+1;j<=k;j++){if(openMonth[j]>m){q=0;break}q=Math.min(q,spare[j])}if(q<=0)continue;
    for(let j=src+1;j<=k;j++){spare[j]-=q;for(const e of segEdges[j])commit(local,m,e,q)}have[src]-=q;have[k]+=q;if(stops[src].existing)promise(local,stops[src].hex,q);moves.push({month:m,from:stops[src].hex,to:stops[k].hex,quantity:q})}}
  for(let k=0;k<stops.length;k++)if(done[k]===null&&openMonth[k]<=m&&have[k]>=need[k])done[k]=m;
  // Source stops gain their production at each month's end.
  for(let k=0;k<stops.length;k++)have[k]+=stops[k].production??0;
 }
 // What the army will eat at existing depots is promised to it, so another line cannot count it.
 for(const st of stops)if(st.existing)promise(local,st.hex,st.need);
 return {done,moves,bottleneck,local};
}

function scheduleCandidate(s,actor,cand,forms,{builders,buildDays=null,bufferDays=0,maxMonths=24,ledger:L=null,selfBuild=true}={}){
 const g=R.graph(s),sites=new Map(cand.forwardStops.map(x=>[x.hex,s.sites.find(d=>d.id===x.site)]));
 for(const d of s.sites){const r=S.routeRules(s,actor,true);const rel=r.relation(d.owner);if((rel==="self"||rel==="allied")&&!r.besieged(d.hex)&&!r.contested(d.hex))sites.set(d.hex,d)}
 const freightRules=S.routeRules(s,actor,true),path=cand.path,md=s.rules.monthDays;
 const placed=placeRelays(s,g,actor,path,forms,sites,freightRules),totalCap=sum(forms,f=>f.capacity);
 const base=placed.stops.map((st,k)=>{const d=st.site?s.sites.find(x=>x.id===st.site):null,last=k?placed.stops[k-1].atDay:0;
  return {...st,baseNeed:k===0?0:Math.min(placed.demand*(st.atDay-last),totalCap)+placed.demand*bufferDays,stock:d?d.stock:0,siteCapacity:d?d.capacity:null,production:d?d.production??0:0}});
 const relays0=base.filter(x=>!x.existing),exclude=new Set([...forms.map(f=>f.id),...(L?.groups??[])]);
 const built=relays0.length?assignBuilders(s,actor,relays0,exclude,{builders,buildDays}):{assignments:[],problems:[]};
 // With no formation to spare, the army builds its own relays as it reaches them and waits
 // there, eating, until freight has stocked them (what the engine's own logistics does).
 const assignments=built.assignments.map((a,i)=>a??(selfBuild&&forms.length?{builder:forms[0].id,self:true,from:path[0],marchDays:relays0[i].atDay,startDay:0,readyDay:relays0[i].atDay+(constructionDays(s,s.groups.find(x=>x.id===forms[0].id),relays0[i].capacity??MODULE,buildDays)??Infinity)}:null));
 const builderProblems=built.problems;
 const selfLine=assignments.some(a=>a?.self);
 let extra=new Map(),result=null;
 for(let pass=0;pass<4;pass++){
  const problems=[...placed.problems,...(selfBuild&&forms.length?[]:builderProblems)];
  if(selfLine&&placed.demand*md>=s.rules.edgeFreight){const r=relays0[assignments.findIndex(a=>a?.self)];problems.push({kind:"self-build-starves",hex:r.hex,text:"No spare formation can build the relay at "+r.hex+"; the army would have to build it and wait there, eating "+fmt(placed.demand*md)+" rations a month, more than the "+fmt(s.rules.edgeFreight)+" a month freight can bring"})}
  const stops=base.map(st=>{const need=st.baseNeed+(extra.get(st.hex)??0),capacity=st.existing?st.siteCapacity:Math.max(MODULE,Math.ceil(need/MODULE)*MODULE);return {...st,need,capacity,cost:st.existing?0:M.constructionCost(capacity)}});
  for(const st of stops)if(st.existing&&st.need>st.capacity)problems.push({kind:"stop-capacity",site:st.site,text:"Depot "+st.site+" can store "+fmt(st.capacity)+", short of the "+fmt(st.need)+" refill the army needs there"});
  const relays=stops.filter(x=>!x.existing);
  // Funds: relays are paid in build order; each waits for the SP to be issued if need be.
  const f=funds(s,actor);let spent=L?.sp.get(actor)??0;
  relays.forEach((r,i)=>{const a=assignments[i];spent+=r.cost;const pay=fundedMonth(f,spent),ready=a?Math.ceil(a.readyDay/md):Infinity;r.builder=a;r.fundedMonth=pay;r.openMonth=Math.max(ready,pay);
   if(pay===Infinity)problems.push({kind:"insufficient-sp",hex:r.hex,cost:r.cost,text:actor+" has no military SP income to pay "+fmt(r.cost)+" SP for the relay at "+r.hex})});
  const openMonth=stops.map(x=>x.existing?0:x.openMonth);
  // The whole line must be fed from somewhere: source stock and production over the horizon.
  const supply=sum(stops,x=>x.stock+x.production*maxMonths),demandAll=sum(stops,x=>x.need);
  if(supply<demandAll)problems.push({kind:"source-stock",need:demandAll,available:supply,text:"Stops on the line hold and produce "+fmt(supply)+" over "+maxMonths+" months, short of the "+fmt(demandAll)+" the relays need"});
  let fr={done:stops.map(()=>0),moves:[],bottleneck:false,local:null};
  if(!problems.length){fr=scheduleFreight(s,path,stops,openMonth,maxMonths,L);
   const late=stops.filter((x,k)=>fr.done[k]===null);if(late.length)problems.push({kind:"horizon",stops:late.map(x=>x.hex),text:"Freight cannot stock "+late.map(x=>x.hex).join(", ")+" within "+maxMonths+" months under the shared edge cap"})}
  stops.forEach((x,k)=>{x.openMonth=openMonth[k];x.commissionedMonth=fr.done[k]});
  const feasible=!problems.length,elapsed=placed.acc.at(-1),months=Math.ceil(elapsed/md);let departure=null,arrival=null,waits=new Map();
  if(feasible&&!selfLine){const p=Math.max(0,...fr.done),st=Math.max(0,...stops.map((x,k)=>fr.done[k]-Math.floor(x.atDay/md)));departure={protected:p,staged:st};arrival={protected:p+months,staged:st+months}}
  else if(feasible){ // The army leaves now and waits at each self-built relay until it is stocked.
   let day=0,prev=0;for(const x of stops){day+=x.atDay-prev;prev=x.atDay;if(x.builder?.self&&x.commissionedMonth*md>day){waits.set(x.hex,x.commissionedMonth*md-day);day=x.commissionedMonth*md}}
   day+=elapsed-prev;departure={protected:0,staged:0};arrival={protected:Math.ceil(day/md),staged:Math.ceil(day/md)}}
  result={route:cand.id,path,days:cand.mp,elapsedDays:elapsed,edges:path.length-1,carryDays:placed.carry,demandPerDay:placed.demand,feasible,problems,selfBuilt:selfLine,
   stops:stops.map(x=>({hex:x.hex,site:x.site,existing:x.existing,atDay:x.atDay,need:x.need,stock:x.stock,capacity:x.capacity,modules:x.existing?0:x.capacity/MODULE,costSP:x.cost,builder:x.builder??null,fundedMonth:x.fundedMonth??0,openMonth:x.openMonth,commissionedMonth:x.commissionedMonth,waitDays:waits.get(x.hex)??0})),
   relaysToBuild:relays.length,constructionSP:sum(relays,x=>x.cost),freight:fr.moves,sharedBottleneck:fr.bottleneck,departure,arrival,_local:fr.local};
  // Waiting at a relay eats rations there too: add them to the relay's stock and replan.
  const next=new Map([...waits].map(([h,d])=>[h,placed.demand*d]));
  if(!feasible||[...next].every(([h,q])=>(extra.get(h)??0)>=q))break;
  for(const [h,q] of next)extra.set(h,Math.max(extra.get(h)??0,q));
 }
 return result;
}

// Plan one army's move: every lawful P04 candidate is scheduled and the earliest protected
// arrival wins. A shared ledger, when given, is updated with the winning line's freight.
function plan(s,{actor,from,to,groups=[],builders=null,buildDays=null,bufferDays=0,maxMonths=24,ledger:L=null,k=3,selfBuild=true}={}){
 ok(buildDays===null||Number.isInteger(buildDays)&&buildDays>=0,"buildDays must be whole days");ok(Number.isInteger(bufferDays)&&bufferDays>=0,"buildDays and bufferDays must be whole days");
 ok(!groups.some(id=>L?.groups.has(id)),"a formation is already committed to another line in this plan");
 const o=R.options(s,{actor,from,to,groups,k,permissions:true}),forms=groups.map(id=>{const x=s.groups.find(g=>g.id===id);return {id,demandPerDay:S.demand(s,x),stock:x.stock??0,capacity:x.capacity??0}});
 const lines=o.candidates.map(c=>scheduleCandidate(s,actor,c,forms,{builders,buildDays,bufferDays,maxMonths,ledger:L,selfBuild}));
 const feasible=lines.filter(l=>l.feasible).sort((a,b)=>a.arrival.protected-b.arrival.protected||a.constructionSP-b.constructionSP||a.days-b.days);
 const best=feasible[0]??null;
 if(best&&L&&best._local){for(const [m,es] of best._local.months)for(const [e,q] of es)commit(L,m,e,q);for(const [h,q] of best._local.sites)promise(L,h,q);for(const id of groups)L.groups.add(id);L.sp.set(actor,(L.sp.get(actor)??0)+best.constructionSP);for(const x of best.stops)if(x.builder)L.groups.add(x.builder.builder)}
 for(const l of lines)delete l._local;
 const blockers=o.blockers.length?o.blockers:best?[]:[{kind:"unsupplied",text:"No lawful candidate can be supplied: "+[...new Set(lines.flatMap(l=>l.problems.map(p=>p.kind)))].join(", ")}];
 return {schema:"EVS-supply-schedule-v1",actor,from,to,groups,assumptions:{buildDays,bufferDays,maxMonths,selfBuild,edgeFreight:s.rules.edgeFreight,freightRange:s.rules.freightRange,module:MODULE,modulePriceSP:M.constructionCost(MODULE)},
  best:best?best.route:null,lines,permissionRoutes:o.permissionRoutes.map(r=>({id:r.id,needs:r.needs,days:r.mp})),blockers,
  notes:["Read-only plan: no depots, freight or orders are created and nothing is reserved in the campaign.","Construction takes 30 days per round of modules, with 40 builders per module working at once (owner-approved gameplay assumption, 2026-12-20)"+(buildDays!==null?"; overridden here by a fixed "+buildDays+" days":"")+". Relays are fed from the stop before them; freight through an unbuilt relay is not assumed.","Builders are existing formations outside the marching army; with none to spare, the army builds its own relays and waits at each until it is stocked (selfBuild). Mobilising new builders is not modelled."]};
}
// Several moves competing for the same corridors, planned in the order given.
function planMany(s,requests,opts={}){const L=ledger();return requests.map(r=>plan(s,{...opts,...r,ledger:L}))}
module.exports={plan,planMany,ledger,placeRelays,scheduleCandidate,MODULE};

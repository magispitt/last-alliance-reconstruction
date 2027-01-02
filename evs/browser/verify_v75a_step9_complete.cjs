'use strict';
// Isolated campaign stress test: node verify_v75a_step9_complete.cjs CHECKPOINT SCENARIO MONTHS OUT
// Explicit scenario crew-return operations are not automatic orders in a live player's campaign.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const dir=__dirname, root=vm.createContext(Object.create(null),{name:'offline-campaign',codeGeneration:{strings:false,wasm:false}});
// The engine receives no Node process, require, host functions, timers or network APIs.
assert.equal(vm.runInContext('[typeof require,typeof process,typeof fetch,typeof XMLHttpRequest,typeof WebSocket].join(",")',root),'undefined,undefined,undefined,undefined,undefined');
for(const n of ['runtime.js','engine-tactical.js','engine-campaign.js','data-ledger.js','data-geography.js','data-map.js','data-hydro.js','data-prices.js','map_model.js','strategic_orders.js','campaign_command.js','logistics.js'])vm.runInContext(fs.readFileSync(path.join(dir,n),'utf8'),root,{filename:n});
const {EVS:E,EVSCommand:C,EVSLogistics:L}=root,S=E.context().S,scenario=JSON.parse(fs.readFileSync(process.argv[3],'utf8')),input=process.argv[2],out=process.argv[5],months=Number(process.argv[4]??1);assert(input&&out&&Number.isSafeInteger(months)&&months>0&&months<=24);
let w=vm.runInContext('JSON.parse('+JSON.stringify(fs.readFileSync(input,'utf8'))+')',root),paid=0;
function verify(){assert(S.validate(w.state));C.validate(w.state,C.data(w));L.validate(w.state,L.data(w));assert.equal(w.state.groups.reduce((n,g)=>n+S.demand(w.state,g),0),scenario.worldDailyDemand);assert.equal(w.state.rules.edgeFreight,scenario.edgeFreight);assert.equal(w.state.sites.reduce((n,d)=>n+d.production,0),scenario.monthlyProduction)}
function arrival(){return scenario.theatres.map(o=>{let groups=o.ids.map(id=>w.state.groups.find(g=>g.id===id));assert(groups.every(Boolean));let total=groups.reduce((n,g)=>n+S.demand(w.state,g),0);assert.equal(total,o.personnel);return {name:o.name,arrived:groups.filter(g=>C.distance(g.hex,o.target)<=o.radius).reduce((n,g)=>n+S.demand(w.state,g),0),total}})}
function save(file){const tmp=file+'.tmp';fs.writeFileSync(tmp,JSON.stringify(w));fs.renameSync(tmp,file)}
function returnCompletedCrews(w){
 const relocate=new Set();for(const th of scenario.theatres){let op=C.data(w).operations.find(o=>o.name===th.name);if(!op)continue;let status=L.deploymentStatus(w,op);for(let r of status.routes??[]){let g=w.state.groups.find(g=>g.id===r.id),h=r.stops[1];if(!h||L.transitAdmission(w,g,h).ready)continue;for(let c of w.state.groups.filter(c=>c.hex===h&&th.constructionCrews.includes(c.id)&&C.distance(c.hex,th.target)<=th.radius))relocate.add(c.id)}}
 for(const th of scenario.theatres){const ids=new Set(th.constructionCrews),op=C.data(w).operations.find(o=>o.name===th.name),network=L.data(w).networks.find(n=>n.operation===op?.id);if(!network?.activated)continue;
  const active=C.data(w).operations.filter(o=>!o.paused),jobs=L.data(w).projects.filter(j=>ids.has(j.group)&&active.some(o=>o.id===j.operation));if(jobs.some(j=>!j.batch?.startsWith("crew-return:")&&j.done<j.hexes.length))continue;
  for(const id of ids){let g=w.state.groups.find(g=>g.id===id);if(C.distance(g.hex,th.target)<=th.radius&&!relocate.has(id))continue;let existing=C.data(w).operations.find(o=>!o.paused&&o.members.some(m=>m.id===id));if(!relocate.has(id)&&(existing?.name.startsWith('Crew return:')||L.data(w).projects.some(j=>j.group===id&&j.operation===existing?.id&&j.batch?.startsWith('crew-return:'))))continue;
   if(existing&&jobs.some(j=>j.operation===existing.id&&j.done<j.hexes.length))continue;let old=w;try{if(existing)w=C.pause(w,existing.id,true);let s=w.state,coal=C.data(w).coalitions.find(c=>c.factions.includes(g.owner)),opponents=new Set(C.data(w).coalitions.filter(c=>c.id!==coal.id).flatMap(c=>c.factions)),allowed=L.members(w,g),used=new Set([...s.sites.map(d=>d.hex),...L.data(w).projects.flatMap(j=>j.hexes.slice(j.done)),...L.data(w).networks.flatMap(n=>[...(n.marchStops??[]),...n.lines.flatMap(l=>l.path)]),...s.groups.map(a=>a.hex)]),localSites=s.sites.filter(d=>!opponents.has(d.owner)&&C.distance(d.hex,th.target)<=th.radius+1),edge=(a,b)=>[a,b].sort().join('|'),blocked=new Set(s.blocked.map(x=>edge(...x))),friendly=(a,b)=>a===b||s.relations.some(r=>r.kind==='allied'&&(r.a===a&&r.b===b||r.a===b&&r.b===a))||s.permissions.some(p=>p.actor===a&&p.owner===b&&p.supply);
    let choices=s.hexes.filter(h=>!opponents.has(h.owner)&&C.distance(h.id,th.target)<=th.radius&&!used.has(h.id)&&s.rules.terrainCost[h.terrain]!=null&&L.buildRight(s,g.owner,h.owner)&&localSites.some(d=>C.distance(d.hex,h.id)===1&&friendly(d.owner,h.owner)&&!blocked.has(edge(d.hex,h.id)))).sort((a,b)=>C.distance(g.hex,a.id)-C.distance(g.hex,b.id)||C.distance(a.id,th.target)-C.distance(b.id,th.target));
    let best=choices.slice(0,16).map(h=>({h,p:C.plan(s,g,{kind:'assemble',target:{type:'hex',id:h.id},radius:0,autoLoad:true})})).filter(x=>x.p.path?.length>1).sort((a,b)=>a.p.cost-b.p.cost)[0];if(!best){let corridor=new Set(L.data(w).networks.flatMap(n=>[...(n.marchStops??[]),...n.lines.flatMap(l=>l.path)]));let depots=localSites.filter(d=>(!relocate.has(id)||!corridor.has(d.hex))&&C.distance(d.hex,th.target)<=th.radius&&friendly(g.owner,d.owner)&&d.capacity>=S.demand(s,g)*s.rules.monthDays).sort((a,b)=>C.distance(g.hex,a.hex)-C.distance(g.hex,b.hex));let b=depots.slice(0,8).map(d=>({d,p:C.plan(s,g,{kind:'reinforce',target:{type:'hex',id:d.hex},radius:0,autoLoad:true})})).filter(x=>x.p.path?.length>1).sort((a,b)=>a.p.cost-b.p.cost)[0];if(!b)throw Error('No reachable lawful berth');w=C.add(w,{name:'Crew return: '+id,kind:'reinforce',target:{type:'hex',id:b.d.hex},radius:0,ids:[id],autoLoad:true});console.log('CREW RETURN EXISTING DEPOT',id,b.d.hex);continue;}
    w=L.scheduleRelays(w,[best.h.id],id,'crew-return:'+th.name+':'+id);const name=C.data(w).operations.at(-1).id; // A distinct project batch makes this a final physical staging berth rather than changing a previous survey.
    console.log('CREW RETURN',id,best.h.id,name); // Existing project names are generic, but the batch identifies the actual return task.
   }catch(e){w=old;console.log('CREW RETURN HELD',id,e.message)}
  }
 }
 return w;
}

function retaskStrandedCrew(w){
 const id='rhun-lane-builder-2',th=scenario.theatres.find(t=>t.constructionCrews.includes(id)),g=w.state.groups.find(g=>g.id===id);
 if(!th||!g||C.distance(g.hex,th.target)<=th.radius)return w;
 const prior=C.data(w).operations.find(o=>!o.paused&&o.members.some(m=>m.id===id));
 const built=L.data(w).projects.find(j=>j.group===id&&j.operation===prior?.id&&j.done===j.hexes.length&&j.batch?.startsWith('crew-return:'));
 if(!built||C.distance(prior.target.id,th.target)<=th.radius)return w;
 const berth=built.hexes.find(h=>C.distance(h,th.target)<=th.radius&&w.state.sites.some(d=>d.hex===h));
 if(!berth)return w;
 const p=C.plan(w.state,g,{kind:'reinforce',target:{type:'hex',id:berth},radius:0,autoLoad:true});assert(p.path?.length>1,'Completed crew berth must be reachable');
 w=C.pause(w,prior.id,true);
 w=C.add(w,{name:'Crew return: '+id,kind:'reinforce',target:{type:'hex',id:berth},radius:0,ids:[id],autoLoad:true});
 const row={turn:w.state.turn,group:id,formerOperation:prior.id,from:g.hex,destination:berth,reason:'Completed crew actual depot is inside the assigned region; existing construction target is outside.'};
 fs.appendFileSync(out+'.retasks.jsonl',JSON.stringify(row)+'\n');console.log('CREW RETASK',JSON.stringify(row));return w;
}
verify();console.log('OFFLINE VM verified, starting turn',w.state.turn);for(let i=0;i<months;i++){w=returnCompletedCrews(w);w=retaskStrandedCrew(w);verify();let r,passes=0,commands=0,tm=Date.now();do{r=L.run(w,{budget:1000});w=r.next;verify();passes++;commands+=r.commands;console.log("PASS",w.state.turn,passes,r.commands,r.stopReason??"ready",r.risk.length);}while(((r.stop&&r.stopReason.includes('action limit'))||(!r.stop&&r.risk.length===0&&r.issues.some(s=>s.includes('resolve actual current-month ration deficits'))))&&passes<12);
 const a=arrival(),all=a.every(x=>x.arrived===x.total),missing=new Set(w.logistics.networks.flatMap(n=>[...n.lines.flatMap(l=>l.legs.flatMap(a=>[a.from,a.to])),...(n.marchStops??[])]).filter(h=>!w.state.sites.some(d=>d.hex===h))).size;
 const row={turn:w.state.turn,arrivals:a,missing,sites:w.state.sites.length,stop:r.stopReason,risk:r.risk,passes,commands,seconds:(Date.now()-tm)/1000,issues:r.issues.filter(s=>s.includes("army-home-05")||s.includes("army-home-40")||s.includes("Infrastructure hold")||s.includes("Departure wave")).slice(0,60)};console.log(JSON.stringify(row));fs.appendFileSync(out+'.jsonl',JSON.stringify(row)+'\n');if(r.stop||S.contacts(w.state).length){save(out+'.held');break}
 w=E.order(w,{kind:'end-month',reason:'Full coalition deployment checkpoint: actual month, isolated simulation'});verify();assert(w.state.groups.every(g=>g.lastSupply?.deficit===0));assert(!S.contacts(w.state).length);save(out);paid=all?paid+1:0;const post=arrival();if(all)assert(post.every(x=>x.arrived===x.total));const pay={paidTurn:w.state.turn-1,resultingTurn:w.state.turn,arrivals:post,consecutiveFullArrivalPaidMonths:paid,worldRationDeficits:w.state.groups.reduce((n,g)=>n+g.lastSupply.deficit,0),contacts:S.contacts(w.state).length};fs.appendFileSync(out+".paid.jsonl",JSON.stringify(pay)+"\n");console.log("PAID",JSON.stringify(pay));if(paid>=5){console.log('PASS: all theatre personnel arrived and five actual months paid');break}
}






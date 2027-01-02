"use strict";
function availability(){
 const statuses=["ready","regrouping","wounded","captured","missing","unassessed","disabled","dead"];
 const transitions={
 ready:["regrouping","wounded","captured","missing","disabled","dead"],
 regrouping:["ready","wounded","captured","missing","disabled","dead"],
 wounded:["regrouping","disabled","dead","captured","missing"],
 captured:["regrouping","wounded","disabled","dead","missing"],
 missing:["regrouping","wounded","captured","disabled","dead"],
 unassessed:["ready","regrouping","wounded","captured","missing","disabled","dead"],
 disabled:["dead"],dead:[]
 };
 const assert=(v,m)=>{if(!v)throw Error(m)},clone=x=>JSON.parse(JSON.stringify(x)),integer=n=>Number.isSafeInteger(n)&&n>=0,empty=()=>Object.fromEntries(statuses.map(k=>[k,0]));
 function validate(ledger){assert(integer(ledger.day)&&typeof ledger.battleId==="string"&&ledger.battleId.length>0,"invalid battle/day");assert(new Set(ledger.cohorts.map(c=>c.id)).size===ledger.cohorts.length,"duplicate cohorts");assert(new Set(ledger.events.map(e=>e.eventId)).size===ledger.events.length,"duplicate events");for(let c of ledger.cohorts){assert(integer(c.input)&&Object.keys(c.counts).length===statuses.length&&statuses.every(k=>integer(c.counts[k])),"invalid counts");assert(statuses.reduce((s,k)=>s+c.counts[k],0)===c.input,"personnel not conserved");}return true}
 // Fatality forecast is a research estimate; not a confirmed death register.
 // Nothing surviving is automatically ready, nor automatically presumed injured.
 function fromForecast(forecast,{battleId,day}={}){
 assert(forecast&&Array.isArray(forecast.rows),"fatality forecast required");
 let cohorts=forecast.rows.map((r,i)=>{assert(integer(r.input)&&integer(r.fatalities)&&r.fatalities<=r.input&&r.survivorsUnresolved===r.input-r.fatalities,"invalid fatality row");return {id:battleId+":"+i,faction:r.faction,side:r.side,counter:r.id,profile:r.profile,terminalStatus:r.status,input:r.input,counts:{...empty(),dead:r.fatalities,unassessed:r.survivorsUnresolved}}});
 let ledger={schema:"EVS availability research v1",battleId,day,deathBasis:"estimated (not observed)",cohorts,events:[],excludedPackages:clone(forecast.unsupported??[]),reserves:clone(forecast.reserves??[])};validate(ledger);return ledger
 }
 // No automatic return based on elapsed time. A dated, reasoned transfer is required.
 function apply(ledger,{eventId,day,reason,moves}){
 validate(ledger);assert(typeof eventId==="string"&&eventId.length>0&&!ledger.events.some(e=>e.eventId===eventId),"missing or duplicate event ID");assert(integer(day)&&day>=ledger.day,"event chronology");assert(typeof reason==="string"&&reason.trim().length>0&&Array.isArray(moves)&&moves.length>0,"reason and moves required");
 let next=clone(ledger),index=new Map(next.cohorts.map(c=>[c.id,c]));
 // Aggregate debits against start-of-event balances: newly transferred people may not be moved again in same batch.
 let debit=new Map();for(let m of moves){let c=index.get(m.id);assert(c&&statuses.includes(m.from)&&transitions[m.from].includes(m.to)&&integer(m.count)&&m.count>0,"invalid transfer");let k=m.id+"|"+m.from;debit.set(k,(debit.get(k)??0)+m.count);assert(debit.get(k)<=c.counts[m.from],"insufficient people in starting cohort status")}
 for(let m of moves){let c=index.get(m.id);c.counts[m.from]-=m.count;c.counts[m.to]+=m.count}
 next.day=day;next.events.push(clone({eventId,day,reason,moves}));validate(next);return next
 }
 function report(ledger){validate(ledger);let groups={};for(let c of ledger.cohorts){let key=JSON.stringify([c.side,c.faction,c.profile]);let g=groups[key]??={side:c.side,faction:c.faction,profile:c.profile,input:0,...empty()};g.input+=c.input;for(let k of statuses)g[k]+=c.counts[k]}
 const describe=g=>{let unavailable=g.regrouping+g.wounded+g.captured+g.missing+g.disabled+g.dead;return {...g,permanentLoss:g.dead+g.disabled,confirmedOrAssessedUnavailable:unavailable,notClearedForDeployment:unavailable+g.unassessed,confirmedReady:g.ready,possibleReadyUpperBound:g.ready+g.unassessed}};
 let profiles=Object.values(groups).map(describe),sides=[0,1].map(side=>{let g={side,input:0,...empty()};for(let r of profiles.filter(r=>r.side===side)){g.input+=r.input;for(let k of statuses)g[k]+=r[k]}return describe(g)});return {battleId:ledger.battleId,day:ledger.day,deathBasis:ledger.deathBasis,sides,profiles,excludedPackages:ledger.excludedPackages,reserves:ledger.reserves,note:"Readiness bounds distinguish assessed unavailable from unknown. No inferred death, recovery, return from captivity, or inventory mutation."}
 }
 return {statuses,transitions,validate,fromForecast,apply,report}
}
module.exports=availability();

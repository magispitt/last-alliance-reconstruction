"use strict";
const H=require("../common.cjs"),F=require("../fixtures.cjs"),{assert,path,E,P,S,C,R,base,ledger,order,train,conserved,replay,cohort,group}=H,{tiny,west,A,D,a}=F,{check,finish}=H.suite();
const {execFileSync}=require("node:child_process");
const first=P.run(west(),{maxMonths:1}).next,bytes=E.serialize(first),copy=s=>JSON.parse(s),reject=(b,mutate)=>{const x=copy(b),delta=mutate(x);assert.throws(()=>E.resume(E.serialize(x)),/recon|journal|intelligence|report/i,"accepted "+JSON.stringify(delta));return delta};
check("R1 new journal existing successful rows have a report digest and unmodified save replays",()=>{
 assert(first.recon.digest);assert(first.recon.log.some(x=>x.gain));assert(first.recon.log.filter(x=>x.gain).every(x=>typeof x.report==="string"&&x.report));replay(first);return {rows:first.recon.log.length,digest:first.recon.digest}
});
check("R1 delete failed row",()=>reject(bytes,x=>{const i=x.recon.log.findIndex(z=>!z.gain);assert(i>=0);const z=x.recon.log.splice(i,1)[0];return {index:i,pair:[z.observer,z.target],day:z.day}}));
check("R1 insert duplicate or forged row",()=>reject(bytes,x=>{x.recon.log.splice(1,0,{...x.recon.log[0]});return {insertAt:1}}));
check("R1 rearrange different pairs on SAME calendar day",()=>reject(bytes,x=>{const l=x.recon.log,i=l.findIndex((z,i)=>i>0&&z.abs===l[0].abs);assert(i>0);[l[0],l[i]]=[l[i],l[0]];return {indices:[0,i],day:l[0].day}}));
check("R1 edit valid-looking report estimate/owner with no row edits",()=>reject(bytes,x=>{const r=x.recon.intel[D][a];r.where={hex:"133,14"};r.owner="Mordor";return {target:a,where:r.where,owner:r.owner}}));
check("R1 delete successful report",()=>reject(bytes,x=>{assert(x.recon.intel[D][a]);delete x.recon.intel[D][a];return {target:a}}));
check("R1 genuine legacy journal from PR38 loads byte-exact and remains usable",()=>{
 // Produce with the exact historical source (not reverse-engineered by deleting a check from a new save).
 const src=execFileSync("git",["show","f8ff6ff63b5a34b1a91bb7547ad018702390043e:evs/lb/reconnaissance.cjs"],{cwd:path.join(__dirname,"../../../.."),encoding:"utf8"}),mod={exports:{}};new Function("module","exports",src)(mod,mod.exports);
 let w=tiny({variant:2,terrain:"open"});w={...w,recon:mod.exports.month(w,S,{untilDay:7}).recon};assert(w.recon.log.length>0);assert(!Object.hasOwn(w.recon,"digest"));assert(w.recon.log.every(z=>!Object.hasOwn(z,"report")));
 replay(w);w=order(w,{kind:"end-month"});replay(w);assert.equal(w.state.turn,1);assert(!Object.hasOwn(w.recon,"digest"));return {legacyRows:w.recon.log.length,turn:w.state.turn}
});
// Tiny custom strategic substrate with actual 121-person source cohorts from 19 factions in radius 2.
// All neutral, legal and fed at home. Numbers are disposable test fixture quantities, not campaign settings.
// Real month payments and natural rolls, with one observed army later disbanded so its report can age
// out of the retained suffix. Do not inject a fake 5,000-row journal.
let trimmed,stale,trimBytes;
check("R1 generate >5,000 genuine rolls, trim over two checkpoints, keep replay and conservation",()=>{
 const N=121,coords=[];for(let q=-2;q<=2;q++)for(let r=-2;r<=2;r++)if(Math.max(Math.abs(q),Math.abs(r),Math.abs(q+r))<=2)coords.push([q,r]);
 const eligible=base.state.factions.map(f=>({f,c:base.state.roster.cohorts.find(c=>c.faction===f&&c.kind==="ordinary"&&!c.roleStockId&&!c.conditional&&["HI","LI","AR"].includes(c.code?.slice(1))&&c.quantity>=N)})).filter(x=>x.c).slice(0,coords.length);
 assert(eligible.length>=16);const hexes=eligible.map(({f},i)=>({id:coords[i].join(","),q:coords[i][0],r:coords[i][1],terrain:"open",owner:f})),sites=hexes.map((h,i)=>({id:"s"+i,owner:h.owner,hex:h.id,stock:100000,capacity:150000,production:0,recruitCap:1000,fort:0}));
 let w=C.create(S.create(ledger,{assumption:"Disposable trim gate, actual source cohorts",factions:eligible.map(x=>x.f),roster:{baseline:"inactive",day:0,assumption:"Audit fixture only"},hexes,sites,relations:[]}));
 for(const [i,{f,c}] of eligible.entries()){const site="s"+i,g="g"+i,l=w.state.roster.lots.find(l=>l.cohortId===c.id&&!l.place&&l.status==="inactive"&&l.quantity>=N);assert(l,f+" source unavailable");
  w=order(w,{kind:"deploy",site,moves:[{lotId:l.id,quantity:N}],evidence:"Disposable audit fixture"});
  const placed=w.state.roster.lots.find(l=>l.cohortId===c.id&&l.place==="site:"+site&&l.status==="inactive");w=order(w,{kind:"recruit",site,moves:[{lotId:placed.id,quantity:N}],evidence:"Disposable audit fixture"});const ready=w.state.roster.lots.find(l=>l.cohortId===c.id&&l.place==="site:"+site&&l.status==="ready");w=order(w,{kind:"form",site,group:g,capacity:N*60,stock:N*60,moves:[{lotId:ready.id,quantity:N}]});
 }
 w=train(order(w,{kind:"seal"}));w={...w,recon:R.month(w,S,{untilDay:0}).recon};
 const obs=Object.entries(w.recon.intel).find(([,r])=>Object.keys(r).length),target=Object.keys(obs[1])[0];stale={observer:obs[0],target,report:copy(JSON.stringify(obs[1][target]))};
 w=order(w,{kind:"disband",group:target,site:"s"+target.slice(1)});let checkpoints=[];
 for(let turn=0;turn<12;turn++){w=order(w,{kind:"end-month"});if(w.recon.trimmed){checkpoints.push({turn:w.state.turn,retained:w.recon.log.length,count:w.recon.trimmed.count,lastAbs:w.recon.trimmed.lastAbs,digest:w.recon.digest});replay(w);if(checkpoints.length>=2&&!w.recon.log.some(z=>z.target===stale.target))break}}
 assert(checkpoints.length>=2,"did not cross two trims");assert.equal(w.recon.log.length,5000);assert(checkpoints.at(-1).count>checkpoints[0].count);assert(!w.recon.log.some(z=>z.target===stale.target));assert.deepEqual(w.recon.intel[stale.observer][stale.target],stale.report);conserved(w);replay(w);
 trimmed=w;trimBytes=E.serialize(w);return {factions:eligible.length,checkpoints,stale:{observer:stale.observer,target:stale.target,abs:stale.report.abs},total:w.recon.log.length+w.recon.trimmed.count}
});
check("R1 reject removed retained row after trim",()=>{assert(trimBytes);return reject(trimBytes,x=>{const z=x.recon.log.splice(777,1)[0];return {index:777,abs:z.abs}})});
check("R1 reject report changed for pair whose last successful roll remains retained",()=>{assert(trimBytes);return reject(trimBytes,x=>{const g=x.recon.log.find(z=>z.gain&&x.recon.intel[z.observer]?.[z.target]?.abs===z.abs);assert(g);x.recon.intel[g.observer][g.target].size="forged";return {observer:g.observer,target:g.target,abs:g.abs}})});
check("R1 reject forged stale report whose producing roll was trimmed",()=>{assert(trimBytes);return reject(trimBytes,x=>{x.recon.intel[stale.observer][stale.target].where={hex:"133,14"};return {observer:stale.observer,target:stale.target,abs:stale.report.abs}})});
check("R1 reject deletion of stale report whose producing roll was trimmed",()=>{assert(trimBytes);return reject(trimBytes,x=>{delete x.recon.intel[stale.observer][stale.target];return {observer:stale.observer,target:stale.target,abs:stale.report.abs}})});
check("R1 reject changed trim checkpoint count without changing chain",()=>{assert(trimBytes);return reject(trimBytes,x=>{const old=x.recon.trimmed.count;x.recon.trimmed.count=old+1;return {old,forged:old+1}})});
finish(path.join(__dirname,"journal-results.json"));

"use strict";
const H=require("../common.cjs"),F=require("../fixtures.cjs"),{assert,path,E,S,C,R,base,ledger,order,train,conserved,replay}=H,{tiny}=F,{check,finish}=H.suite();
const {execFileSync}=require("node:child_process"),copy=x=>JSON.parse(JSON.stringify(x));
function historical(sha){const src=execFileSync("git",["show",sha+":evs/lb/reconnaissance.cjs"],{cwd:path.join(__dirname,"../../../.."),encoding:"utf8"}),mod={exports:{}};new Function("module","exports",src)(mod,mod.exports);return mod.exports}
const oldR=historical("adebe905e362a2ca39d6f3b82f317eade234b178");
const reject=(w,mutate)=>{assert(w,"fixture missing");const x=copy(w),detail=mutate(x);assert.throws(()=>E.resume(E.serialize(x)),/recon|journal|intelligence|report/i,"import accepted "+JSON.stringify(detail));return detail};
function fixture(){
 const N=121,coords=[];for(let q=-2;q<=2;q++)for(let r=-2;r<=2;r++)if(Math.max(Math.abs(q),Math.abs(r),Math.abs(q+r))<=2)coords.push([q,r]);
 const eligible=base.state.factions.map(f=>({f,c:base.state.roster.cohorts.find(c=>c.faction===f&&c.kind==="ordinary"&&!c.roleStockId&&!c.conditional&&["HI","LI","AR"].includes(c.code?.slice(1))&&c.quantity>=N)})).filter(x=>x.c).slice(0,coords.length);
 assert(eligible.length>=16);const hexes=eligible.map(({f},i)=>({id:coords[i].join(","),q:coords[i][0],r:coords[i][1],terrain:"open",owner:f})),sites=hexes.map((h,i)=>({id:"s"+i,owner:h.owner,hex:h.id,stock:100000,capacity:150000,production:0,recruitCap:1000,fort:0}));
 let w=C.create(S.create(ledger,{assumption:"Disposable trim gate, actual source cohorts",factions:eligible.map(x=>x.f),roster:{baseline:"inactive",day:0,assumption:"Audit fixture only"},hexes,sites,relations:[]}));
 for(const [i,{f,c}] of eligible.entries()){const site="s"+i,g="g"+i,l=w.state.roster.lots.find(l=>l.cohortId===c.id&&!l.place&&l.status==="inactive"&&l.quantity>=N);assert(l,f+" source unavailable");
  w=order(w,{kind:"deploy",site,moves:[{lotId:l.id,quantity:N}],evidence:"Disposable audit fixture"});
  const placed=w.state.roster.lots.find(l=>l.cohortId===c.id&&l.place==="site:"+site&&l.status==="inactive");w=order(w,{kind:"recruit",site,moves:[{lotId:placed.id,quantity:N}],evidence:"Disposable audit fixture"});const ready=w.state.roster.lots.find(l=>l.cohortId===c.id&&l.place==="site:"+site&&l.status==="ready");w=order(w,{kind:"form",site,group:g,capacity:N*60,stock:N*60,moves:[{lotId:ready.id,quantity:N}]});
 }
 w=train(order(w,{kind:"seal"}));w={...w,recon:R.month(w,S,{untilDay:0}).recon};

 return {w,factions:eligible.length}
}
let latest,oldTrim,stale,superseded,checkpoints;
check("R1 four successive genuine trims, archived reports remain valid and active reports supersede them",()=>{
 let {w,factions}=fixture();const oldStart=copy(w.recon);delete oldStart.digest;for(const z of oldStart.log)delete z.report;
 // Independently generate the genuine PR39 digest-chain from the same physical opening,
 // using its actual historical module (old format before PR40 checkpoint report commitments).
 // No artificial log rows: start from a fresh pre-recon workspace.
 let oldRecon=oldR.month({...w,recon:oldR.startOf(oldR.blank(w.state),w.state)},S,{untilDay:0}).recon;
 const entry=Object.entries(w.recon.intel).find(([,v])=>Object.keys(v).length);const target=Object.keys(entry[1])[0];stale={observer:entry[0],target,report:copy(entry[1][target])};w=order(w,{kind:"disband",group:target,site:"s"+target.slice(1)});
 checkpoints=[];let earliest=null;
 for(let i=0;i<10;i++){const oldMonth=oldR.month({...w,recon:oldRecon},S).recon;w=order(w,{kind:"end-month"});oldRecon=oldR.startOf(oldMonth,w.state);
  if(w.recon.trimmed){const t=w.recon.trimmed;assert(t.check&&Object.keys(t.reports).length);assert.equal(w.recon.log.length,5000);
   checkpoints.push({turn:w.state.turn,count:t.count,lastAbs:t.lastAbs,reportPairs:Object.keys(t.reports).length,check:t.check});replay(w);conserved(w);
   if(!earliest){earliest=copy(w.recon.intel);oldTrim={...w,recon:copy(oldRecon)};assert(oldTrim.recon.trimmed&&!oldTrim.recon.trimmed.check);oldR.validate(oldTrim.state,oldTrim.recon)}
   if(checkpoints.length>=4)break;
  }
 }
 assert.equal(checkpoints.length,4);assert(checkpoints.every((p,i)=>!i||p.count>checkpoints[i-1].count));
 const key=stale.observer+"|"+stale.target,ar=w.recon.trimmed.reports[key];assert(ar&&ar.abs===stale.report.abs);assert(!w.recon.log.some(z=>z.target===stale.target));assert.deepEqual(w.recon.intel[stale.observer][stale.target],stale.report);
 // Find a genuinely archived pair that gained a newer report after the first trim.
 for(const [f,known] of Object.entries(earliest))for(const [id,p] of Object.entries(known)){if(superseded)break;const a=w.recon.trimmed.reports[f+"|"+id],now=w.recon.intel[f]?.[id];if(a&&now&&now.abs>p.abs&&now.abs>a.abs&&w.recon.log.some(z=>z.observer===f&&z.target===id&&z.gain&&z.abs===now.abs))superseded={f,id,older:p,newer:now,archived:a.abs}}
 assert(superseded);latest=w;return {factions,checkpoints,total:w.recon.trimmed.count+w.recon.log.length,stale:{pair:key,abs:ar.abs},superseded:{observer:superseded.f,target:superseded.id,older:superseded.older.abs,archived:superseded.archived,newer:superseded.newer.abs}};
});
check("R1 superseded report cannot roll back to a genuine older report",()=>reject(latest,x=>{const {f,id,older,newer}=superseded;x.recon.intel[f][id]=copy(older);return {f,id,older:older.abs,newer:newer.abs}}));
check("R1 archived-only report cannot be deleted",()=>reject(latest,x=>{delete x.recon.intel[stale.observer][stale.target];return stale.target}));
check("R1 archived-only report cannot be made current or altered",()=>reject(latest,x=>{const v=x.recon.intel[stale.observer][stale.target];v.abs=x.recon.cursor;v.where={hex:"133,14"};return {target:stale.target,abs:v.abs}}));
for(const field of ["count","digest","levels","lastAbs","reports","check"])check("R1 checkpoint rejects independent edit of "+field,()=>reject(latest,x=>{const t=x.recon.trimmed,k=stale.observer+"|"+stale.target;if(field==="count")t.count++;else if(field==="lastAbs")t.lastAbs--;else if(field==="levels")t.levels[k]=(t.levels[k]+1)%4;else if(field==="reports")t.reports[k].report="bad";else t[field]+="x";return field}));
check("R1 checkpoint rejects removed stored report digest and missing checkpoint checksum",()=>{reject(latest,x=>{delete x.recon.trimmed.reports[stale.observer+"|"+stale.target];return "deleted archived pair"});return reject(latest,x=>{delete x.recon.trimmed.check;return "deleted check"})});
check("R1 historical digest-less PR38 save loads and continues unchanged",()=>{
 const old=historical("f8ff6ff63b5a34b1a91bb7547ad018702390043e");let w=tiny({terrain:"open",variant:2});w={...w,recon:old.month(w,S,{untilDay:7}).recon};assert(w.recon.log.length&&!Object.hasOwn(w.recon,"digest"));replay(w);w=order(w,{kind:"end-month"});replay(w);return {rows:w.recon.log.length,turn:w.state.turn}
});
check("R1 genuine PR39 already-trimmed digest save remains loadable (intermediate development format)",()=>{
 assert(oldTrim);const arch=oldTrim.recon.trimmed;assert(arch&&!Object.hasOwn(arch,"check"));oldR.validate(oldTrim.state,oldTrim.recon);replay(oldTrim);return {count:arch.count,rows:oldTrim.recon.log.length,turn:oldTrim.state.turn}
});
finish(path.join(__dirname,"archive-boundary-results.json"));

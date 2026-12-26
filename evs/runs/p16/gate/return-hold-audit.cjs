"use strict";
// A disposable actual-engine month on the planner's held preview. Never commit
// the resulting state or turn off ration protection in the real operation.
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),Module=require("node:module");
const runner=path.resolve(__dirname,"../poi120-2026-12-21/m2rt.cjs"),index=process.argv[2]??"89",out=process.argv[3];
assert(out,"Usage: node return-hold-audit.cjs 89 /tmp/return.jsonl");
function observe(E,P){
 const sum=(xs,f)=>xs.reduce((n,x)=>n+f(x),0),advance=P.advance;let holds=0;
 function watchAdvance(w,options){
  const x=advance.call(this,w,options);
  if(x.stopReason?.startsWith("Ration deficit blocks the month")){
   const s=x.next.state,events=s.events.length,before=E.serialize(x.next);
   // Evaluate the exact physical end-month transaction on a throwaway branch.
   const {S,ledger,refs}=E.context();
   const z=S.apply(s,ledger,refs,{id:"m2-disposable-hold-audit",turn:s.turn,kind:"end-month",reason:"Disposable M2 hold audit; do not commit"});
   const physical=E.order(x.next,{kind:"end-month",reason:"Disposable M2 normal month-end audit; do not commit"}).state;
   const shortage=t=>[...t.groups,...t.sites].filter(d=>d.lastSupply?.deficit>0).map(d=>({id:d.id,gap:d.lastSupply.deficit}));
   const deficits=shortage(physical),withoutCompletion=shortage(z),built=physical.sites.filter(d=>!s.sites.some(a=>a.id===d.id)).map(d=>({id:d.id,hex:d.hex,owner:d.owner,stock:d.stock,production:d.production}));
   assert.equal(E.serialize(x.next),before);assert.equal(s.events.length,events);
   const projected=x.risk??[];
   console.log("RETURN HOLD "+JSON.stringify({turn:s.turn,projected,projectedSP:sum(projected,r=>r.gap),actual:deficits,actualSP:sum(deficits,r=>r.gap),withoutCompletionSP:sum(withoutCompletion,r=>r.gap),built,convertedSP:z.food.produced-s.food.produced,extraFromPriorCredit:s.military.accounts.map(a=>{const b=z.military.accounts.find(x=>x.site===a.site),d=s.sites.find(x=>x.id===a.site),actual=b.convertedSP-a.convertedSP,predicted=Math.min(d.production,d.capacity-d.stock);return {site:a.site,owner:a.owner,balance:a.balanceSP,extra:actual-predicted}}).filter(a=>a.extra>0&&projected.some(r=>s.groups.find(g=>g.id===r.id)?.owner===a.owner))}));holds++;
  }
  return x;
 }
 process.on("exit",()=>{if(!holds)process.exitCode=1});
 return watchAdvance;
}
const raw=fs.readFileSync(runner,"utf8"),marker="let w0=E.open(";
assert.equal(raw.split(marker).length,2);
assert.equal(raw.split("x=P.advance(cur,{budget:120})").length,2);
const code=raw.replace(marker,"const watchAdvance=("+observe.toString()+")(E,P);\n"+marker).replace("x=P.advance(cur,{budget:120})","x=watchAdvance(cur,{budget:120})").replace('const fs=require("fs")','const assert=require("node:assert/strict");const fs=require("fs")');
const mod=new Module(runner,module);mod.filename=runner;mod.paths=Module._nodeModulePaths(path.dirname(runner));process.argv=[process.execPath,runner,"poi","haul",index,String(+index+1),out];mod._compile(code,runner);

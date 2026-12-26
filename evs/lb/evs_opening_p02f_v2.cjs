"use strict";
// Browser-linkable independent opening; P02F-v1 and P02E remain untouched.
const P02F=require("./evs_opening_p02f.cjs"),P02E=require("./evs_opening_p02e.cjs"),S=require("./strategic_campaign.cjs");
const ok=(v,m)=>{if(!v)throw Error(m||"Invalid P02F-v2 projection")},cp=x=>JSON.parse(JSON.stringify(x)),sum=(xs,f)=>xs.reduce((n,x)=>n+f(x),0),equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
function project(base,manifest){
 ok(base.schema==="EVS-P02E-input-v1"&&manifest.schema==="EVS-P02F-restationing-v2");const input=cp(base),by=new Map(base.groups.map(g=>[g.id,g])),depots=new Map(base.depots.map(d=>[d.id,d])),changed=new Map();
 const fixed=new Map(base.depots.map(d=>[d.id,d.stock-60*sum(base.groups.filter(g=>g.owner===d.owner&&g.hex===d.hex),g=>g.dailySP)]));
 for(const r of manifest.placements){
  const original=by.get(r.parent);ok(original&&!changed.has(r.parent)&&r.pieces.length>0&&manifest.scope.includes(original.owner),"bad parent "+r.parent);
  ok(r.pieces[0].id===original.id,"main package must retain parent identity");
  const parts=new Map(original.parts),seen=new Set();let daily=0,slots=0;
  for(const p of r.pieces){
   const d=depots.get(p.site);ok(d&&d.owner===original.owner&&p.parts.length>0,"bad receiving depot");
   for(const [i,n] of p.parts){ok(parts.has(i)&&parts.get(i)===n&&!seen.has(i),"whole source lot violated");seen.add(i)}
   ok(Number.isSafeInteger(p.dailySP)&&p.dailySP>0&&p.slots===sum(p.parts,x=>x[1])&&p.slots<=base.slotCap);
   daily+=p.dailySP;slots+=p.slots;
  }
  ok(seen.size===parts.size&&daily===original.dailySP&&slots===original.slots,"parent assets/rations changed");
  changed.set(r.parent,r.pieces.map(p=>({...original,id:p.id,hex:depots.get(p.site).hex,parts:p.parts,dailySP:p.dailySP,slots:p.slots,stock:60*p.dailySP,capacity:60*p.dailySP})));
 }
 input.groups=base.groups.flatMap(g=>changed.get(g.id)??[cp(g)]);ok(new Set(input.groups.map(g=>g.id)).size===input.groups.length,"duplicate group");
 for(const d of input.depots){
  const stock=fixed.get(d.id)+60*sum(input.groups.filter(g=>g.hex===d.hex&&g.owner===d.owner),g=>g.dailySP);
  ok(Number.isSafeInteger(stock)&&stock>=0);d.stock=stock;d.capacity=Math.max(d.capacity,stock);
 }
 const capacities=input.depots.filter(d=>d.capacity!==depots.get(d.id).capacity).map(d=>({site:d.id,oldCapacitySP:depots.get(d.id).capacity,newCapacitySP:d.capacity}));
 ok(equal(capacities,manifest.capacityChanges.map(({site,oldCapacitySP,newCapacitySP})=>({site,oldCapacitySP,newCapacitySP}))),"capacity manifest mismatch");
 ok(sum(base.depots,d=>d.stock)===sum(input.depots,d=>d.stock)&&sum(base.groups,g=>g.stock)===sum(input.groups,g=>g.stock),"stock created");
 ok(equal(base.depots.map(({stock,capacity,...d})=>d),input.depots.map(({stock,capacity,...d})=>d)),"site issue or identity changed");
 return input;
}
function make(ledger,source){
 const base=P02F.project(JSON.parse(source("p02e_genesis_input.json")),JSON.parse(source("p02f_restationing.json")));
 const input=project(base,JSON.parse(source("p02f_restationing_v2.json"))),options=P02E.make(ledger,n=>n==="p02e_genesis_input.json"?JSON.stringify(input):source(n));
 options.openingVersion="p02f-v2";
 options.assumption+=" P02F-v2: owner-approved local stationing, whole compatible-lot subdivision only where whole placement cannot meet local issue, exact necessary two-month depot storage; no added food or economy.";
 return options;
}
function opening(ledger,refs,source){return S.create(ledger,make(ledger,source))}
module.exports={project,make,opening};

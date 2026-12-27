"use strict";
// A war's army lists as plain numbers. A starting point names the file in books.lists, next to the 1693 ledger and price
// tables, and this builds the ledger and prices the game reads. Without lists the 1693 ledger stands untouched.
// The file holds:
//   peoples     [{people:"Gondor", troops:{"num":35000}, engines:{"avenger":300}, heroes:["Elrond", {...}]}], or
//               [{people:"Mordor", as1693:true}]   the 1693 list as it is; as1693:["one","other"] joins 1693 peoples under
//               a new name, and heroes, if given, take the place of the named heroes of 1693
//   troops      soldiers by troop id, with their captains, banner bearers and musicians in the number, not on top of it.
//               A rider has one horse. A troop id has to be in the 1693 ledger; its role, name, prices and share of
//               officers come from the largest 1693 army that has it.
//               Its grade comes from the opening's grades rule (troop_grades.cjs)
//   engines     engines by id; their crews are extra people (evs_tactical_manifest.cjs has the crew of each)
//   heroes      a name, or {name, count, general, note, like, SBG, WotR}. general is a Lost Battles code such as "IC". A
//               hero the price tables do not have is priced like one they have, or by SBG and WotR {profile, points, options}
const T=require("./evs_tactical_manifest.cjs"),MOUNTED=["HC","LC","CA"],VALUE={B:18,I:12,A:6};
const ok=(v,m)=>{if(!v)throw Error("Army lists: "+m)},sum=(a,f=x=>x)=>a.reduce((n,x)=>n+f(x),0),copy=x=>JSON.parse(JSON.stringify(x));
const counts=x=>Object.entries(x??{}).map(([id,n])=>{ok(Number.isSafeInteger(n)&&n>0,id+" has to be a whole number above nothing");return [id,n]});
const largest=(ledger,has,size)=>ledger.factions.filter(has).sort((a,b)=>size(b)-size(a))[0];
// The price lines of a 1693 people's troop or hero, for another people and so many times as many.
const priced=(refs,from,pools,name,share)=>refs.filter(r=>!r.independent&&r.faction===from&&pools.includes(r.pool)).map(r=>({...r,faction:name,maxItems:Math.max(1,Math.ceil(r.maxItems*share))}));
const plain=heroes=>(heroes??[]).map(h=>typeof h==="string"?{name:h}:h);
function heroes(ledger,refs,entry,row){
 const list=[],prices=[],{people:name}=entry;
 for(const h of plain(entry.heroes)){
  const id="named:"+h.name,quantity=h.count??1,known="named:"+(h.like??h.name),like=ledger.factions.find(f=>f.heroes.some(x=>x.id===known));ok(like||h.SBG&&h.WotR,name+": no prices for "+h.name);
  list.push({row:++row,pool:id,role:h.name,id,host:"",unit:"hero",quantity});
  if(like)prices.push(...priced(refs,like.faction,[known],name,quantity).map(r=>({...r,pool:id,...(r.role?{role:h.name}:{})})));
  else for(const system of ["SBG","WotR"])prices.push({table:system,system,faction:name,pool:id,profile:h[system].profile,options:h[system].options??"",unit:"hero",maxItems:quantity,points:h[system].points,priced:true,notes:h[system].notes??"",...(system==="SBG"?{role:h.name,dimensions:{personnel:1,creature:0,hardware:0}}:{host:"",size:1,primaryDomain:"personnel"})});
 }
 return {list,prices};
}
// A people of plain numbers.
function people(ledger,refs,entry){
 const {people:name}=entry,out={faction:name,sourceGroups:{},nativeAssets:[],specialAssets:[],heroes:[],attachments:[],groups:{},remainderPeople:[]},prices=[];let row=0;
 for(const [id,n] of counts(entry.troops)){
  const like=largest(ledger,f=>f.sourceGroups[id],f=>f.sourceGroups[id].quantity);ok(like,name+": no troop type "+id);
  const g=like.sourceGroups[id],rows=new Set(g.sourceRows.map(r=>r.row??"remainder "+r.remainderRow)),officers=like.attachments.filter(a=>rows.has(a.source?a.source+" "+a.row:a.row)).map(a=>({...a,pool:a.pool??a.id})),sourceRows=[];let left=n;
  for(const a of officers){const quantity=Math.round(a.quantity*n/g.quantity);if(!quantity)continue;ok((left-=quantity)>=0,name+": too few "+id+" for their officers");
   out.attachments.push({row:++row,pool:a.pool,role:a.role,id,host:"",unit:"personnel",quantity});sourceRows.push({row,quantity})}
  if(left)sourceRows.push({row:++row,quantity:left});
  out.sourceGroups[id]={id,role:g.role,quantity:n,sourceRows,quality:{A:n}};out.groups["A"+g.role]=(out.groups["A"+g.role]??0)+n;
  // A troop whose prices all stand under another id in a table (the Dunlending riders) gets them under its own.
  const mine=priced(refs,like.faction,[...new Set([id,...officers.map(a=>a.pool)])],name,n/g.quantity),own=new Set(mine.filter(r=>r.pool===id).map(r=>r.system));
  prices.push(...mine.map(r=>own.has(r.system)?r:{...r,pool:id}));
 }
 for(const [id,quantity] of counts(entry.engines)){
  const has=f=>f.specialAssets.find(a=>a.id===id&&a.unit==="engine"),like=largest(ledger,has,f=>has(f).quantity);ok(like,name+": no engine "+id);
  out.specialAssets.push({...has(like),row:++row,quantity});prices.push(...priced(refs,like.faction,[id],name,quantity/has(like).quantity));
 }
 const h=heroes(ledger,refs,entry,row);out.heroes=h.list;prices.push(...h.prices);
 const ordinary=sum(Object.values(out.sourceGroups),g=>g.quantity),riders=sum(Object.values(out.sourceGroups).filter(g=>MOUNTED.includes(g.role)),g=>g.quantity),engines=sum(out.specialAssets,a=>a.quantity),crews=sum(out.specialAssets,a=>a.quantity*T.crewPer[a.id]),named=sum(out.heroes,x=>x.quantity);
 ok(ordinary,name+" has no soldiers");
 out.audit={...Object.fromEntries(Object.keys(ledger.auditSum).map(k=>[k,0])),grossPeople:ordinary+crews+named,ordinaryPeople:ordinary,namedHeroesAndChampions:named,otherPersonnelResidual:crews,grossAnimals:riders,mountedRiderSlots:riders,engines,grossEngines:engines};
 return {people:out,prices};
}
// A people of the 1693 ledger, or several joined, with its own heroes if the file names them.
function kept(ledger,refs,entry){
 const names=entry.as1693===true?[entry.people]:entry.as1693,from=names.map(n=>ledger.factions.find(f=>f.faction===n));ok(from.every(Boolean)&&!entry.troops&&!entry.engines,"no 1693 list for "+entry.people);
 const prices=refs.filter(r=>!r.independent&&names.includes(r.faction));if(entry.as1693===true&&!entry.heroes)return {people:from[0],prices,same:true};
 const out={faction:entry.people,sourceGroups:{},audit:{},groups:{}},total=(a,b)=>{for(const [k,n] of Object.entries(b))a[k]=(a[k]??0)+n;return a};
 for(const k of ["nativeAssets","specialAssets","heroes","attachments","remainderPeople"])out[k]=from.flatMap(f=>copy(f[k]));
 for(const f of from){total(out.audit,f.audit);total(out.groups,f.groups);for(const g of Object.values(f.sourceGroups)){const o=out.sourceGroups[g.id];if(!o){out.sourceGroups[g.id]=copy(g);continue}
  ok(o.role===g.role,"unlike "+g.id);o.quantity+=g.quantity;o.sourceRows.push(...copy(g.sourceRows));total(o.quality,g.quality)}}
 if(!entry.heroes)return {people:out,prices:prices.map(r=>({...r,faction:entry.people}))};
 const old=out.heroes.filter(h=>h.id.startsWith("named:")),h=heroes(ledger,refs,entry,100000),more=sum(h.list,x=>x.quantity)-sum(old,x=>x.quantity);
 out.heroes=[...out.heroes.filter(x=>!old.includes(x)),...h.list];out.audit.namedHeroesAndChampions+=more;out.audit.grossPeople+=more;
 return {people:out,prices:[...prices.filter(r=>!old.some(x=>x.pool===r.pool)).map(r=>({...r,faction:entry.people})),...h.prices]};
}
function make(ledger,refs,lists){
 const factions=[],prices=[],line={},generals=copy(ledger.generals);ok(lists.peoples?.length,"no peoples");
 for(const r of refs)line[r.table]=Math.max(line[r.table]??0,r.line);
 for(const entry of lists.peoples){
  ok(!factions.some(f=>f.faction===entry.people),entry.people+" is listed twice");
  const x=(entry.as1693?kept:people)(ledger,refs,entry);factions.push(x.people);for(const r of x.prices)prices.push(x.same?r:{...r,line:++line[r.table]});
  for(const h of plain(entry.heroes))if(h.general){ok(VALUE[h.general[0]],h.name+": unknown general "+h.general);ok(!generals.some(g=>g[0]===h.name),h.name+" is a general already");generals.push([h.name,h.general,VALUE[h.general[0]],h.note??""])}
 }
 // The creatures of single regions belong to 1693 until a war's own file can place them.
 return {ledger:{...ledger,generals,factions,independent:[],auditSum:Object.fromEntries(Object.keys(ledger.auditSum).map(k=>[k,sum(factions,f=>f.audit[k]??0)]))},refs:prices};
}
module.exports={make};

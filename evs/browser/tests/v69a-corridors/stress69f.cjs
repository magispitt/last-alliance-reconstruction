const {E,C,L,S}=require('./setup69.cjs'),fs=require('fs'),assert=require('assert');
let w=JSON.parse(fs.readFileSync('work/opening69.json'));
const opts=process.argv[2]||'both',target=['76,19','98,-29'],s0=w.state,coal=C.data(w).coalitions,by=(a,id)=>a.find(x=>x.id===id),side=f=>coal.find(c=>c.factions.includes(f))?.id,dist=C.distance;
const demand=g=>S.demand(w.state,g);
const groupTotals=()=>w.state.groups.reduce((n,g)=>n+demand(g),0);
const assignments={};
for(const c of coal) for(const g of s0.groups.filter(g=>c.factions.includes(g.owner))){let t=target.slice().sort((a,b)=>dist(a,g.hex)-dist(b,g.hex))[0];(assignments[c.id+':'+t]??=[]).push(g.id)}
// Four distinct operations, nearest theatre. Original political relationships persist.
// Broad access only from nonhostile grantors; no opponent food donors permitted.
let perms=new Map(s0.permissions.map(p=>[p.actor+'|'+p.owner,p])),land=new Set(s0.hexes.filter(h=>s0.rules.terrainCost[h.terrain]!=null).map(h=>h.owner).filter(Boolean));
const rel=(a,b)=>s0.relations.find(r=>[r.a,r.b].includes(a)&&[r.a,r.b].includes(b))?.kind??'neutral';
for(let actor of land)for(let owner of land)if(actor!==owner&&rel(actor,owner)!=='hostile'&&(!side(actor)||!side(owner)||side(actor)===side(owner)))perms.set(actor+'|'+owner,{actor,owner,transit:true,supply:true,construction:true});
const permissionCount=perms.size-s0.permissions.length;
w.state.permissions=[...perms.values()];w.state.genesis.permissions=[...perms.values()];S.validate(w.state);
const selected=Object.entries(assignments).filter(([k])=>opts==='both'||k.startsWith(opts+':'));
for(const [k,ids] of selected){const [side,hex]=k.split(':');const radius=side==='good'? (hex==='76,19'?2:2):(hex==='76,19'?8:5);w=C.add(w,{kind:'assemble',name:k,ids,target:{type:'hex',id:hex},radius,autoLoad:true})}
w=L.configure(w,{enabled:true,build:true,split:true,targetDays:60,reserveDays:30,relayCapacity:100000,holdDeficit:true,stageEdges:1});
console.log(JSON.stringify({scenario:opts,permissionCount,assignments:selected.map(([k,ids])=>({k,ids,n:ids.reduce((n,id)=>n+demand(by(w.state.groups,id)),0)})),food:L.report(w).coalitions}));
let baseDemand=groupTotals(),previous=-1;
function stat(r){let ops=C.data(w).operations.map(o=>({name:o.name,radius:o.radius,total:o.members.length,arrived:o.members.filter(m=>dist(by(w.state.groups,m.id).hex,o.target.id)<=o.radius).length,groups:o.members.map(m=>{let g=by(w.state.groups,m.id);return [g.id,g.hex,dist(g.hex,o.target.id),g.stock,demand(g),g.lastSupply?.deficit??0]})}));return {turn:w.state.turn,events:w.state.events.length,depots:w.state.sites.length-s0.sites.length,demand:groupTotals(),ops,contacts:S.contacts(w.state),risk:r?.risk,stop:r?.stopReason,commands:r?.commands,issues:r?.issues,results:r?.results}}
let result=[];
for(let i=0;i<24;i++){
  let st=Date.now();let r=L.run(w,{budget:1000});w=r.next;assert(S.validate(w.state));assert.strictEqual(groupTotals(),baseDemand);
  let row=stat(r);result.push(row);console.log(JSON.stringify({...row,results:undefined,ops:row.ops.map(({groups,...v})=>v),issues:row.issues.slice(0,40),seconds:(Date.now()-st)/1000}));fs.writeFileSync('work/stress69f-'+opts+'.json',JSON.stringify(result,null,2));fs.writeFileSync('work/stress69f-'+opts+'-save.json',JSON.stringify(w));
  if(r.stop||S.contacts(w.state).length)break;
  try{w=E.order(w,{kind:'end-month',reason:'Stress test: normal monthly advance'});assert(S.validate(w.state));assert.strictEqual(groupTotals(),baseDemand);const deficits=w.state.groups.filter(g=>g.lastSupply?.deficit).map(g=>[g.id,g.lastSupply.deficit]);console.log(JSON.stringify({advanced:w.state.turn,deficits,food:w.state.food}));if(deficits.length)break}catch(e){console.log('MONTH HELD',e.message);break}
}


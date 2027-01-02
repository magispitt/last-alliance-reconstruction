const fs=require("fs"),assert=require("assert"),{E,C,L,S}=require("./setup69.cjs");const base=JSON.parse(fs.readFileSync("work/opening69.json")),gid="army-home-35",by=(a,id)=>a.find(x=>x.id===id),grant=(w,a,b,construction)=>E.order(w,{kind:"permission",actor:a,owner:b,transit:true,supply:true,construction,evidence:"Isolated referee permission test"});
let w=base,checks=[];function ok(n,v){assert(v,n);console.log(n);checks.push(n)}
for(let a of ["Northmen","Longbeard Dwarves","Northern Longbeards"])for(let b of ["Northmen","Longbeard Dwarves","Northern Longbeards"])if(a!==b)w=grant(w,a,b,false);
let s=w.state,g=by(s.groups,gid),foreign=s.hexes.filter(h=>h.owner==="Longbeard Dwarves"&&s.rules.terrainCost[h.terrain]!=null&&!s.sites.some(d=>d.hex===h.id)).sort((a,b)=>C.distance(g.hex,a.id)-C.distance(g.hex,b.id)).find(h=>{let r=S.route(s,g.owner,g.hex,h.id);return r&&r.cost<=30});
assert(foreign);let rout=S.route(s,g.owner,g.hex,foreign.id);w=E.order(w,{kind:"march",group:gid,path:rout.path.slice(1),reason:"Physical foreign-site test"});
let dep={kind:"depot",group:gid,site:"foreign-test",capacity:100000,stock:0,evidence:"Isolated grant"};
assert.throws(()=>E.order(w,dep));ok("Transit and supply alone cannot create a foreign depot",true);
assert.throws(()=>grant(w,"Lindon","Mordor",true));ok("Hostile construction grant rejected",true);
w=grant(w,"Northmen","Longbeard Dwarves",true);let old=E.serialize(w);w=E.order(w,dep);let d=by(w.state.sites,"foreign-test");ok("Explicit foreign grant permits physically present army to build host-owned zero-production depot",d.owner===foreign.owner&&d.stock===0&&d.production===0);ok("Prior snapshot unchanged",JSON.parse(old).state.sites.every(x=>x.id!==d.id));ok("Control remains with territorial host",by(w.state.hexes,foreign.id).owner===foreign.owner);
ok("Permission replays exactly",E.serialize(E.resume(E.serialize(w)))===E.serialize(w));
let v=base;for(let a of ["Northmen","Longbeard Dwarves","Northern Longbeards"])for(let b of ["Northmen","Longbeard Dwarves","Northern Longbeards"])if(a!==b)v=grant(v,a,b,true);
v=L.configure(v,{enabled:true,build:true,stageEdges:1});let plan=L.planParallel(v,"home-35","home-33",2);ok("Independent builder-aware corridor search finds at least one complete line",plan.lines.length>0&&plan.lines.every(x=>x.legs.every(l=>l.edges<=12)));
let edge=(a,b)=>[a,b].sort().join("|"),es=new Set();for(let l of plan.lines)for(let j=1;j<l.path.length;j++){let k=edge(l.path[j-1],l.path[j]);ok("Independent path has no reused shared edge "+k,!es.has(k));es.add(k)}
let job=L.scheduleParallel(v,plan);ok("Approval assigns actual builder projects",job.logistics.projects.length>0&&job.logistics.projects.every(j=>job.state.groups.some(g=>g.id===j.group)));
let r=L.run(job);ok("Automated builders produce physical depots or advance toward relays",r.commands>0);S.validate(r.next.state);
// Drain a group via genuine monthly consumption while stranded at an empty nonallied site.
let h=w;h=E.order(h,{kind:"end-month",reason:"Test carried rations"});h=E.order(h,{kind:"end-month",reason:"Test carried rations"});let risk=L.run(h,{operations:false});ok("All-force hold detects unassigned remote army starvation",risk.stop&&risk.risk.some(x=>x.id===gid));
let actual=E.order(h,{kind:"end-month",reason:"Disposable risk verification"});ok("Actual monthly deficit equals global forecast",by(actual.state.groups,gid).lastSupply.deficit===risk.risk.find(x=>x.id===gid).gap);
console.log(JSON.stringify({checks,lines:plan.lines.length,projects:job.logistics.projects.length,foreign,commands:r.commands}));

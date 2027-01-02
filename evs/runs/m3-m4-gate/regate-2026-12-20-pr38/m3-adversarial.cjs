"use strict";
const H=require("../common.cjs"),F=require("../fixtures.cjs"),{assert,path,E,P,S,C,R,Cmd,group,lots,order,relation,permission,replay,conserved,sum,by}=H,{A,D,a,b,tiny,west}=F,{check,finish}=H.suite();
const first=P.run(west(),{maxMonths:1}),original=E.serialize(first.next);
const reject=(mutate)=>{const x=JSON.parse(original),detail=mutate(x);assert.throws(()=>E.resume(JSON.stringify(x)),/recon|journal|intelligence|report/i,"import accepted "+JSON.stringify(detail));return detail};
const row=x=>x.recon.log.find(z=>z.gain>0);
check("R1 reject altered total",()=>reject(x=>{const z=row(x);z.total++;return {abs:z.abs,total:z.total}}));
check("R1 reject altered gain",()=>reject(x=>{const z=row(x);z.gain=0;return {abs:z.abs,gain:z.gain}}));
check("R1 reject altered level",()=>reject(x=>{const z=row(x);z.level=z.level===3?1:3;return {target:z.target,abs:z.abs,level:z.level}}));
check("R1 reject calendar reordering",()=>reject(x=>{const l=x.recon.log,i=l.findIndex(z=>z.abs>l[0].abs);assert(i>0);[l[0],l[i]]=[l[i],l[0]];return {first:l[0].abs,other:l[i].abs}}));
check("R1 reject deletion of report-producing roll",()=>reject(x=>{const l=x.recon.log,i=l.findIndex(z=>z.gain&&x.recon.intel[z.observer]?.[z.target]?.abs===z.abs);assert(i>=0);return l.splice(i,1)[0]}));
check("R1 reject deletion of unsuccessful roll",()=>reject(x=>{const l=x.recon.log,i=l.findIndex(z=>!z.gain);assert(i>=0);return l.splice(i,1)[0]}));
check("R1 reject forged report timestamp/level",()=>reject(x=>{const r=x.recon.intel[D][a];r.level=r.level===3?1:3;return {target:a,level:r.level}}));
check("R1 reject forged report location/size",()=>reject(x=>{const r=x.recon.intel[D][a],before=r.where;r.where={hex:"133,14"};r.size="forged";return {target:a,before,after:r.where,size:r.size}}));
check("R1 reject deletion of report itself",()=>reject(x=>{const r=x.recon.intel[D][a];assert(r);delete x.recon.intel[D][a];return {target:a,deleted:r}}));
check("R2 reports age from successive shared-calendar freezes",()=>{
 const after=P.advance(first.next,{untilDay:10});assert.equal(after.next.recon.cursor,10);assert.equal(after.next.state.turn,0);let n=0;
 for(const f of after.next.state.factions)for(const r of R.reports(after.next,f)){assert.equal(r.ageDays,10-r.abs);assert(r.ageDays>=0);n++}assert(n);replay(after.next);return {cursor:10,reports:n}
});
check("R3 split, move apart, return, merge: no split-only or merge-only refresh",()=>{
 let w=tiny({variant:2,terrain:"open"});w={...w,recon:R.month(w,S,{untilDay:0}).recon};const l=lots(w,"b-army")[0];
 w=order(w,{kind:"split",group:"b-army",newGroup:"child",stock:480,capacity:480,moves:[{lotId:l.id,quantity:8}]});
 w={...w,recon:R.month(w,S,{untilDay:1}).recon};assert(!w.recon.log.some(z=>z.target==="child"));replay(w);
 w=order(w,{kind:"march",group:"child",path:["2,0"],depart:1});const away=group(w,"child").clock;w={...w,recon:R.month(w,S,{untilDay:away}).recon};assert.equal(group(w,"child").hex,"2,0");assert(!w.recon.log.some(z=>z.target==="child"),"moving farther within range refreshed child watch");
 w=order(w,{kind:"march",group:"child",path:["1,0"],depart:away});const day=group(w,"child").clock;w={...w,recon:R.month(w,S,{untilDay:day}).recon};
 assert.equal(group(w,"child").hex,group(w,"b-army").hex);const n=w.recon.log.length;
 w=order(w,{kind:"merge",group:"child",into:"b-army"});w={...w,recon:R.month(w,S,{untilDay:day+1}).recon};
 assert.equal(w.recon.log.length,n,"merge added rolls: "+JSON.stringify(w.recon.log.slice(n)));assert.equal(sum(lots(w,"b-army"),l=>l.quantity),48);replay(w);conserved(w);return {returnDay:day,rolls:n,group:group(w,"b-army").id}
});
check("R4 multiple late idle/slow formations across two shared calendar freezes",()=>{
 let w=first.next;const idle=w.state.groups.filter(g=>g.owner===D&&g.marchDays===0&&g.id!==b),chosen=[];
 for(const g of idle){const opts=w.state.hexes.filter(h=>h.owner===D&&Cmd.distance(g.hex,h.id)===1&&w.state.rules.terrainCost[h.terrain]!=null&&!w.state.sites.some(s=>s.hex===h.id&&s.owner!==D));for(const h of opts){const cost=S.edge(w.state,g.hex,h.id);if(cost<1||cost>5)continue;chosen.push({id:g.id,from:g.hex,to:h.id,cost});break}if(chosen.length===4)break}
 assert(chosen.length>=3,"need several idle formations");for(const c of chosen.slice(0,2))w=Cmd.add(w,{name:"Late first "+c.id,kind:"assemble",ids:[c.id],target:{type:"hex",id:c.to},radius:0,autoLoad:true});
 const r1=P.advance(w,{untilDay:13});w=r1.next;assert.equal(w.recon.cursor,13);assert.equal(w.state.turn,0);replay(w);
 for(const c of chosen.slice(2))w=Cmd.add(w,{name:"Late second "+c.id,kind:"assemble",ids:[c.id],target:{type:"hex",id:c.to},radius:0,autoLoad:true});
 const r2=P.advance(w,{untilDay:18});w=r2.next;assert.equal(w.recon.cursor,18);assert.equal(w.state.turn,0);replay(w);
 const timeline=R.timeline(w.state,S,w.recon.start);
 for(const [i,c] of chosen.entries()){const depart=i<2?8:13,g=group(w,c.id),m=w.state.events.filter(e=>e.kind==="march"&&e.group===c.id);assert(m.length,"no march "+c.id);assert.equal(m[0].depart,depart);assert.equal(g.clock,depart+c.cost);assert.equal(g.marchDays,c.cost);assert.equal(g.hex,c.to);assert.deepEqual(timeline.steps.get(c.id),[[0,c.from],[depart+c.cost,c.to]])}
 const done=order(w,{kind:"end-month"});assert.equal(done.state.turn,1);assert(done.state.groups.every(g=>g.clock===undefined));replay(done);conserved(done);return {chosen,freezes:[8,13,18],month:done.state.turn}
});
check("R4 merge preserves the latest elapsed clock",()=>{
 let w=tiny({terrain:"open"}),l=lots(w,"b-army")[0];w=order(w,{kind:"split",group:"b-army",newGroup:"late-child",stock:480,capacity:480,moves:[{lotId:l.id,quantity:8}]});
 w=order(w,{kind:"march",group:"late-child",path:["2,0"],depart:8});w=order(w,{kind:"march",group:"late-child",path:["1,0"]});const day=group(w,"late-child").clock;
 w=order(w,{kind:"merge",group:"late-child",into:"b-army"});const g=group(w,"b-army");assert.equal(g.clock,day,"merged body lost elapsed clock: "+JSON.stringify({childClock:day,merged:g.clock,marchDays:g.marchDays}));replay(w);return {day,merged:g.clock}
});
check("R5 same-day first sighting/contact committed and frozen on correct day",()=>{
 let found;for(let i=0;i<60&&!found;i++){let w=tiny({variant:i,terrain:"forest"});w=Cmd.add(w,{name:"Attack direct",kind:"attack",ids:["a-army"],target:{type:"hex",id:"1,0"},radius:0,autoLoad:true});const r=P.run(w,{maxMonths:1});if(r.event.kind!=="contact")continue;const e=P.encounter(r.next,"1,0"),successful=e.recon.log.filter(z=>z.gain>0);if(successful.length&&successful.every(z=>z.day===e.day))found={i,r,e}}
 assert(found,"no natural same-day tie isolated");const {i,r,e}=found;assert.equal(r.next.state.turn,0);assert.equal(r.next.recon.cursor,e.day,"contact day "+e.day+" but committed recon cursor "+r.next.recon.cursor+" (variant "+i+")");assert.deepEqual(r.next.recon.log,e.recon.log,"tie sightings only appear in speculative encounter view");replay(r.next);return {variant:i,day:e.day,rolls:e.recon.log.length}
});
check("R5 late arrival contact day uses elapsed clock not march-only cost",()=>{
 let w=tiny({variant:2,terrain:"forest"});w={...w,recon:R.month(w,S,{untilDay:8}).recon};w=Cmd.add(w,{name:"Late direct attack",kind:"attack",ids:["a-army"],target:{type:"hex",id:"1,0"},radius:0,autoLoad:true});const result=P.run(w,{maxMonths:1});assert.equal(result.event.kind,"contact");w=result.next;const day=group(w,"a-army").clock,e=P.encounter(w,"1,0");assert.equal(e.day,day,"encounter reported day "+e.day+" vs journalled arrival day "+day);assert.equal(e.recon.cursor,day);return {day,encounter:e.day}
});
finish(path.join(__dirname,"m3-adversarial-results.json"));

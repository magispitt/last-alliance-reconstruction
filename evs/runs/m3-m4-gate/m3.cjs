"use strict";
const H=require("./common.cjs"),F=require("./fixtures.cjs"),{assert,fs,path,E,P,S,R,X,Cmd,base,group,order,relation,permission,replay,conserved,sum}=H,{A,D,a,b,west,continueRun,tiny}=F,{check,missing,finish}=H.suite();
const source=JSON.parse(fs.readFileSync(path.join(__dirname,"../p09/encounter-matrix.json")));
check("approved range bands and exact 27 matrix lookup cells including unilateral orientation",()=>{
 assert.deepEqual([1,120,121,600,601,3000,3001].map(R.rangeFor),[2,2,4,4,6,6,8]);assert.deepEqual(R.POLICY.bands,[0,1,2,4,6,8]);assert.equal(R.POLICY.refreshDays,7);assert.equal(R.POLICY.small,600);
 for(const k of Object.keys(source.matrix))assert.deepEqual(X.TABLES[k],source.matrix[k]);
 let n=0;for(const tbl of Object.keys(source.matrix))for(const [i,sa] of X.STANCES.entries())for(const [j,sb] of X.STANCES.entries()){
  const aa=tbl!=="mutualUnaware",bb=tbl==="mutualAware";const x=X.classify([{stance:sa,aware:aa},{stance:sb,aware:bb}]);assert.equal(x.id,source.matrix[tbl][i][j]);if(tbl==="unilateralAware"){const rev=X.classify([{stance:sb,aware:false},{stance:sa,aware:true}]);assert.equal(rev.id,x.id);assert.equal(rev.rowSide,1)}n++}
 return {cells:n,noBattle:X.cells().filter(c=>c.id==="no-battle").length,ranges:R.POLICY.ranges.slice(0,3)};
});
let w=west(),first=P.run(w,{maxMonths:1});
check("P02F v2 train-enabled first sighting stops exactly on day 8, no monthly payment, directional deterministic reports",()=>{
 assert.equal(first.event.kind,"spotted");assert.equal(first.event.day,8);assert.equal(first.months,0);assert.equal(first.next.state.turn,w.state.turn);assert.equal(first.next.recon.cursor,8);
 assert.equal(first.next.state.military.accounts[0].issuedSP,w.state.military.accounts[0].issuedSP);assert.equal(group(first.next,a).marchDays,8);assert.equal(group(first.next,b).marchDays,8);
 assert(first.next.recon.log.every(x=>x.day<=8));
 const log=first.next.recon.log,er=R.reports(first.next,D),du=R.reports(first.next,A);
 assert(er.some(x=>x.id===a)&&du.some(x=>x.id===b));assert(!R.reports(first.next,"Khand").some(x=>x.id===a));assert(!er.some(x=>x.id===b));
 for(const x of log){assert.equal(x.roll,R.die(first.next.recon.seed,x.observer,x.target,x.abs));assert.equal(x.total,x.roll+sum(x.mods,m=>m.value));assert.equal(x.gain,x.total>=6?2:x.total>=4?1:0);assert(x.level===null||x.level<=3)}
 replay(first.next);const again=P.run(w,{maxMonths:1});assert.equal(E.serialize(again.next),E.serialize(first.next));conserved(first.next);
 return {day:first.event.day,rolls:log.length,a:group(first.next,a).hex,b:group(first.next,b).hex,report:er.find(x=>x.id===a).where};
});
check("adversarial: a modified logged roll is refused on import, not trusted as history",()=>{
 const altered=JSON.parse(E.serialize(first.next)),x=altered.recon.log.find(x=>x.observer===D&&x.target===a);assert(x);const orig=x.roll;x.roll=orig===6?1:orig+1;
 assert.throws(()=>E.resume(JSON.stringify(altered)),/recon|roll|journal|mismatch/i, "import accepted altered die "+orig+" -> "+x.roll);return {original:orig,forged:x.roll}
});
check("report clock uses actual interrupted march day, not month-start day",()=>{
 const report=R.reports(first.next,D).find(x=>x.id===a);assert(report);assert.equal(report.ageDays,first.next.recon.cursor-report.abs,"negative report age at a mid-month stop: "+report.ageDays);return {age:report.ageDays};
});
check("a same-concentration split alone cannot create a new roll before seven-day refresh",()=>{
 let x=tiny({variant:2});const initial=R.month(x,S,{untilDay:0});x={...x,recon:initial.recon};const g=group(x,"b-army"),l=H.lots(x,g.id)[0];x=order(x,{kind:"split",group:g.id,newGroup:"same-presence-child",stock:480,capacity:480,moves:[{lotId:l.id,quantity:8}]});const m=R.month(x,S,{untilDay:1});
 const extra=m.recon.log.filter(z=>z.day===1&&z.observer==="Eregion"&&z.target==="same-presence-child");assert.equal(extra.length,0,"one unchanged target presence receives a new roll solely for child ID: "+JSON.stringify(extra[0]));return {rollsBefore:initial.recon.log.length,rollsAfter:m.recon.log.length}
});
check("idle army ordered after sighting cannot reclaim the eight elapsed calendar days",()=>{
 const id="p02b-home-07-001",old=group(first.next,id);assert.equal(old.marchDays,0);
 const x=Cmd.add(first.next,{name:"Audit new late march",kind:"assemble",ids:[id],target:{type:"hex",id:"74,17"},radius:0,autoLoad:true});
 const r=Cmd.execute(x,null,null,{stopOnContact:true,untilDay:9}),g=group(r.next,id);assert(g.marchDays<=1,"at cursor 8, one elapsed day available, but idle army marched "+g.marchDays+" days to "+g.hex);return {cursor:8,afterDay:9,spent:g.marchDays,hex:g.hex}
});
let met;
for(const choice of ["hold","evade","intercept"])check("actual P02F v2 "+choice+" response and shared movement",()=>{
 const res=P.respond(replay(first.next),{group:b,target:a,choice});replay(res.next);assert.equal(group(res.next,b).hex,group(first.next,b).hex);
 assert.equal(R.stance(res.next,b).stance,{hold:"defensive",evade:"evasive",intercept:"offensive"}[choice]);
 const r=continueRun(res.next);if(choice==="intercept")met=r;
 assert.notEqual(r.event.kind,"blocker",r.event.text);assert.notEqual(r.event.kind,"decision",r.event.text);if(choice==="hold")assert.equal(group(r.next,b).hex,group(first.next,b).hex);if(choice==="evade"){assert.notEqual(group(r.next,b).hex,group(first.next,b).hex);assert(!S.contacts(r.next.state).some(c=>c.groups.includes(a)&&c.groups.includes(b)))}if(choice==="intercept"){assert.equal(r.event.kind,"contact",r.event.text);assert(S.contacts(r.next.state).some(c=>c.groups.includes(a)&&c.groups.includes(b)))}
 assert(r.next.state.groups.every(g=>g.marchDays<=30));replay(r.next);conserved(r.next);
 return {event:r.event.kind,hex:group(r.next,b).hex,month:r.next.state.turn,days:group(r.next,b).marchDays};
});
check("earlier spotting must stop advance even when full-month speculative march reaches contact",()=>{
 const x=west({meet:true}),r=P.run(x,{maxMonths:1});if(r.event.kind==="spotted")return {event:r.event,pass:true};
 assert.equal(r.event.kind,"contact",r.event.text);const contact=P.encounter(r.next,r.event.hex),earlier=contact.recon.log.filter(z=>z.day<contact.day&&z.gain&&[A,D].includes(z.observer)&&[a,b].includes(z.target));assert.equal(earlier.length,0,"contact at day "+contact.day+" skipped successful earlier sighting "+JSON.stringify(earlier[0]));return {day:contact.day};
});
check("all 27 cells exercised through physical contact and natural dice, not synthetic awareness edits",()=>{
 const samples={};let tried=0;
 for(let i=0;i<40&&Object.keys(samples).length<3;i++){let x=tiny({variant:i});x=order(x,{kind:"march",group:"a-army",path:["1,0"]});const e=P.encounter(x,"1,0");tried++;if(e.classification&&!samples[e.classification.table])samples[e.classification.table]={w:x,aware:e.sides.map(s=>s.aware),variant:i}}
 const cells=[],unreached=[];
 for(const tbl of Object.keys(source.matrix)){const p=samples[tbl];if(!p){unreached.push(tbl);continue}for(const [i,sa] of X.STANCES.entries())for(const [j,sb] of X.STANCES.entries()){
  const roles=tbl==="unilateralAware"&&!p.aware[0]?[sb,sa]:[sa,sb],x=R.posture(R.posture(p.w,"a-army",{stance:roles[0]}),"b-army",{stance:roles[1]}),e=P.encounter(x,"1,0");assert.equal(e.classification.table,tbl);assert.equal(e.classification.id,source.matrix[tbl][i][j]);cells.push({table:tbl,row:sa,column:sb,id:e.classification.id,variant:p.variant});}}
 fs.writeFileSync(path.join(__dirname,"matrix-contact-cells.json"),JSON.stringify({tried,cells,unreached},null,2)+"\n");assert.equal(cells.length,27,"natural fixture lacked "+unreached.join(", "));return {tried,cells:cells.length,variants:Object.fromEntries(Object.entries(samples).map(([k,v])=>[k,v.variant]))}
});
check("No battle steps evasive side back with actual lawful retreat, pauses order, records and replays",()=>{
 let x=tiny({variant:1});x=order(x,{kind:"march",group:"a-army",path:["1,0"]});x=R.posture(R.posture(x,"a-army",{stance:"evasive"}),"b-army",{stance:"defensive"});const e=P.encounter(x,"1,0");assert.equal(e.classification.id,"no-battle");
 const r=P.settleEncounter(x,"1,0");assert.equal(group(r.next,"a-army").hex,"0,0");assert.equal(group(r.next,"b-army").hex,"1,0");assert.equal(S.contacts(r.next.state).length,0);assert.equal(r.next.state.events.at(-1).kind,"retreat");assert(group(r.next,"a-army").stock<group(x,"a-army").stock);assert.equal(r.record.resolution,"separated");replay(r.next);conserved(r.next);return r.record
});
check("referee override is authoritative in subsequent battle brief and persists on resume",()=>{
 let x=tiny({variant:1});x=order(x,{kind:"march",group:"a-army",path:["1,0"]});x=R.posture(R.posture(x,"a-army",{stance:"offensive"}),"b-army",{stance:"offensive"});
 assert.throws(()=>P.settleEncounter(x,"1,0",{override:{id:"ambush",system:"WotR"},reason:""}),/reason/);
 const r=P.settleEncounter(x,"1,0",{override:{id:"ambush",system:"WotR"},reason:"Referee confirmed ambush"});assert.equal(r.record.class,"ambush");assert.equal(r.record.system,"WotR");replay(r.next);
 const b=P.brief(r.next,"1,0");assert.equal(b.encounter?.id,"ambush","brief ignores recorded class; got "+b.encounter?.id);assert.equal(b.system,"WotR","brief ignores recorded system");return r.record;
});
check("size, cavalry, screen, own-ground and concealment modifiers use physical evidence",()=>{
 // Real opening: eligible scouts/screens given only to formations actually containing mounted personnel.
 const cs=new Map(base.state.roster.cohorts.map(c=>[c.id,c])),profiles=base.state.groups.map(g=>[g,R.profile(base.state,g,cs)]);
 let x=R.prime(base);for(const [g,p] of profiles)if(p.mounted)x=R.posture(x,g.id,{scout:true,screen:true});
 const result=R.month(x,S,{untilDay:0}),mods=new Set();
 for(const z of result.recon.log){const g=group(x,z.by),t=group(x,z.target),p=profiles.find(([a])=>a.id===g.id)[1],c=profiles.filter(([a])=>a.owner===t.owner&&a.hex===t.hex),size=sum(c,a=>a[1].people),th=x.state.hexes.find(h=>h.id===t.hex),oh=x.state.hexes.find(h=>h.id===g.hex),expected=[];
 if(p.mounted)expected.push([1,"scouting order"]);if(p.fighters&&p.mounted*2>p.fighters)expected.push([1,"cavalry majority"]);if(oh.owner===g.owner)expected.push([1,"observer on own ground"]);if(R.POLICY.conceal.includes(th.terrain))expected.push([-1,"target in "+th.terrain]);if(c.some(([a,p])=>p.mounted))expected.push([-1,"target screened"]);if(size<=600)expected.push([-1,"small target"]);
 assert.deepEqual(z.mods.map(m=>[m.value,m.label]),expected);assert(z.distance<=R.rangeFor(size));z.mods.forEach(m=>mods.add(m.label))}
 assert(result.recon.log.length>0);return {rolls:result.recon.log.length,modifiers:[...mods]};
});
check("actual mounted-scout majority and small target modifiers; no foot-only scouting or screen bonus",()=>{
 let x=tiny({variant:5}); // create a fresh roster fixture before seal separately, then use actual paired mounted detachment in P02F v2
 const g=group(base,b),cs=new Map(base.state.roster.cohorts.map(c=>[c.id,c])),ls=H.lots(base,b),r=ls.find(l=>["HC","LC","CA"].includes(cs.get(l.cohortId).code?.slice(1))&&l.quantity>=20),c=cs.get(r.cohortId),mount=ls.find(l=>cs.get(l.cohortId).kind==="pairedMount"&&cs.get(l.cohortId).profile===c.profile&&l.quantity>=20);assert(r&&mount);
 let w=relation(base,A,D,"hostile");w=permission(w,D,"Men of Minhiriath and Enedwaith");w=order(w,{kind:"split",group:b,newGroup:"audit-scout-horse",capacity:3600,stock:3600,moves:[{lotId:r.id,quantity:20},{lotId:mount.id,quantity:20}]});
 // This isolated mounted detachment marches toward the hostile Dunland home, then is explicitly screened.
 w=R.posture(w,"audit-scout-horse",{scout:true,screen:true});w=H.march(w,"audit-scout-horse","74,23");const m=R.month(w,S,{untilDay:8});
 const p=R.profile(w.state,group(w,"audit-scout-horse"),cs);assert.equal(p.mounted,20);assert.equal(p.fighters,20);
 const z=m.recon.log.filter(z=>z.by==="audit-scout-horse"),small=m.recon.log.filter(z=>z.target==="audit-scout-horse"&&z.distance<=4);
 // Tiny real foot-only group: both target concentrations <=600, scout/screen posture cannot add a mounted bonus.
 x=R.posture(R.posture(x,"a-army",{scout:true}),"b-army",{screen:true});const t=R.month(x,S,{untilDay:0}).recon.log;assert(t.length>=2);assert(t.every(z=>z.mods.some(m=>m.label==="small target")&&!z.mods.some(m=>m.label==="scouting order"||m.label==="target screened"||m.label==="cavalry majority")));
 assert(z.some(z=>z.mods.some(m=>m.label==="cavalry majority")&&z.mods.some(m=>m.label==="scouting order")),"no real cavalry majority roll observed");
 return {mounted:p.mounted,rolls:z.length,smallReportRolls:small.length,tinySmallRolls:t.length};
});
finish(path.join(__dirname,"m3-results.json"));

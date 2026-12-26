"use strict";
// A Lost Battles game set up from the campaign has the ground, conditions, generals, heroes, creatures and engines it
// should, the rules accept it, and everyone in it is accounted for afterwards. The board only offers legal orders.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");const root={};
for(const n of ["runtime.js","engine-tactical.js","engine-campaign.js","data-ledger.js","data-opening.js","data-geography.js","data-map.js","data-hydro.js","data-prices.js","map_model.js","strategic_orders.js","campaign_command.js","logistics.js","campaign_play.js","lb_board.js"])new Function("globalThis",fs.readFileSync(path.join(__dirname,n),"utf8"))(root);
const E=root.EVS,P=root.EVSPlay,{C,ledger,refs}=E.context(),V=E.module("./battle_scenario.cjs"),F=E.module("./battle_fates.cjs"),G=E.module("./native_game.cjs"),A=E.module("./tactical_ai.cjs"),B=E.module("./native_board.cjs"),core=E.module("./native_core.cjs");
let n=0;const t=(name,f)=>{f();n++;console.log("PASS "+name)};
const start=E.open("p02f-v4"),meet=(ids,hex)=>P.settleEncounter({...start,state:{...start.state,groups:start.state.groups.map(g=>ids.includes(g.id)?{...g,hex}:g)}},hex,{override:{id:"pitched-battle"},reason:"Both sides fight"}).next;
const units=[0,1].flatMap(side=>["VHI","AHI","AHI","AHC","ALI","LHI","LHI"].map((code,i)=>({id:side+":"+i,code,side})));
t("every kind of ground makes a board the rules accept and the computer can play to an end",()=>{let boards=0;
 for(const terrain of ["open","hills","forest","wetland","mountain","tundra","desert","desolation"])for(const water of [null,"stream","river"])for(const defender of [null,0,1])for(const coast of [false,true]){
  const f=V.battlefield({ground:{terrain,water,coast},defender,camps:[defender===0?"fortifiedCamp":null,"camp"],seed:"g"+boards}),config={terrain:f.terrain,units};G.create(config);boards++;
  if(boards%6===0)assert.ok(A.play(config,boards).state.ended)}
 assert.equal(boards,144)});
t("the same meeting always has the same ground, and a meeting without a defender is even",()=>{
 const g={ground:{terrain:"hills"},seed:"90,20|3"};assert.deepEqual(V.battlefield(g),V.battlefield(g));const z=Object.keys(V.battlefield(g).terrain).map(Number);assert.deepEqual(z.map(x=>19-x).sort(),[...z].sort())});
t("surprise, hunger and who stands their ground carry over",()=>{const s=(a={},b={})=>V.conditions({sides:[{stance:"offensive",aware:true,...a},{stance:"offensive",aware:true,...b}]});
 assert.deepEqual(s({aware:false}).surprised,[true,false]);assert.equal(s({aware:false}).first,1);assert.deepEqual(s({aware:false},{aware:false}).surprised,[false,false]);
 assert.equal(s({},{stance:"defensive"}).defender,1);assert.equal(s({},{stance:"defensive"}).first,0);assert.equal(s().defender,null);assert.deepEqual(s({},{tired:true}).fatigued,[false,true])});
const request=(ids,hex,o={})=>P.brief(meet(ids,hex),hex,{system:"LB",muster:true,...o});
const battle=(ids,hex,o={})=>{const w=meet(ids,hex),b=P.brief(w,hex,{system:"LB",muster:true,...o});assert.ok(b.request,b.exceptions.join("; "));const q=C.battleOrder(w,ledger,refs,b.request.request,b.request.groups,b.request.componentGroups,b.request.musterEvidence);return {b,w:C.startDraft(q.trial,q.manifest.battleId),m:q.manifest}};
const kinds=(b,side)=>b.scene.roles.filter(r=>r.side===side).map(r=>r.kind);
const sauron=battle(["p02b-home-28-004","p02b-home-20-001"],"90,20");
t("Gil-galad and Sauron command their armies, and Sauron's trolls have counters",()=>{const gs=sauron.m.config.generals.map(g=>g.code).sort();assert.deepEqual(gs,["BC","IC"]);const mordor=sauron.b.sides.find(x=>x.owners.includes("Mordor")).side;assert.ok(kinds(sauron.b,mordor).includes("giant"));assert.ok(sauron.m.config.units.some(u=>u.evsAsset?.kind==="giant"))});
t("heroes left out by the player stay out",()=>{const hero=new Set(start.state.roster.cohorts.filter(c=>c.kind==="hero").map(c=>c.id)),specials=sauron.b.sides.flatMap(x=>x.groups.flatMap(g=>[...g.heroes,...g.special].map(t=>[x.side+"|"+t.cohort,hero.has(t.cohort)?0:t.quantity])));const b=request(["p02b-home-28-004","p02b-home-20-001"],"90,20",{specials});assert.equal((b.request.manifest.config.generals??[]).length,0);assert.ok(b.scene.roles.every(r=>r.kind==="giant"))});
t("engines come with their crews, and catapults with their trolls",()=>{const x=battle(["p02b-home-27-002","p02b-home-18-001"],"90,20"),a=x.m.specialAssignments.filter(a=>a.id.includes("artillery"));assert.ok(a.length>=2);for(const y of a)assert.ok(y.crew>0);assert.ok(a.some(y=>y.packageParts.some(p=>p.profile==="troll")));assert.ok(x.b.scene.roles.some(r=>r.kind==="hero"))});
t("an army whose engines find no place on the board does not keep the others from fighting",()=>{
 const ids=["p02b-home-28-004","p02b-home-20-001"],cs=new Map(start.state.roster.cohorts.map(c=>[c.id,c]));
 for(const idle of ["p02b-home-27-003","p02b-home-28-003"]){
  const w=meet([...ids,idle],"90,20"),evil=P.brief(w,"90,20",{system:"LB",muster:true}).sides.find(x=>x.owners.includes("Mordor")).side;
  const picks=w.state.roster.lots.filter(l=>l.status==="ready"&&ids.some(g=>l.place==="group:"+g)&&cs.get(l.cohortId).kind==="ordinary"&&!cs.get(l.cohortId).roleStockId).map(l=>({lotId:l.id,quantity:l.quantity,side:l.owner==="Mordor"?evil:1-evil}));
  const b=P.brief(w,"90,20",{system:"LB",muster:true,picks});assert.ok(b.request,b.exceptions.join("; "));assert.deepEqual([...b.request.groups].sort(),[...ids].sort());
  const q=C.battleOrder(w,ledger,refs,b.request.request,b.request.groups,b.request.componentGroups,b.request.musterEvidence);assert.equal(q.trial.state.engagements.at(-1).status,"reserved")}});
t("Khand's chariots and Far Harad's mûmakil take the field as counters with their crews and teams",()=>{for(const [id,owner,kind] of [["p02d-khand-chariots","Khand","chariot"],["p02b-home-12-002","Far Harad","mumak"]]){
 const host=start.state.groups.filter(g=>g.owner===owner&&g.id!==id&&g.id!=="p02d-khand-chariots")[0].id,at={...start.state,relations:[...start.state.relations.filter(r=>![r.a,r.b].includes(owner)),{a:owner,b:"Lindon",kind:"hostile"}],groups:start.state.groups.map(g=>[id,host,"p02b-home-20-001"].includes(g.id)?{...g,hex:"90,20"}:g)};
 const w=P.settleEncounter({...start,state:at},"90,20",{override:{id:"pitched-battle"},reason:"Both sides fight"}).next,b=P.brief(w,"90,20",{system:"LB",muster:true});assert.ok(b.request,b.exceptions.join("; "));const q=C.battleOrder(w,ledger,refs,b.request.request,b.request.groups,b.request.componentGroups,b.request.musterEvidence);
 const xs=q.manifest.config.units.filter(u=>u.evsAsset?.kind===kind);assert.ok(xs.length>0,kind+" "+q.manifest.ordinaryAllocation.M+JSON.stringify(b.assets.skipped));assert.ok(q.manifest.components.some(c=>c.kind==="crew"))}});
t("the weather, the first move and open ground can be chosen",()=>{const c=request(["p02b-home-27-002","p02b-home-18-001"],"90,20",{field:{weather:"wet",first:1,terrain:false}}).request.manifest.config;assert.equal(c.wet,true);assert.deepEqual(c.order,[1,0]);assert.deepEqual(c.terrain,{})});
t("a battle played out leaves everyone accounted for, a killed general dead and Sauron only scattered",()=>{
 const {M,A:ai,Q}=C.tactical(sauron.m.config);let dead=0;
 for(let seed=1;seed<=6;seed++){const g=M.create(sauron.m.config);Q.auto(g,{aiSides:[0,1],die:ai.dice(seed*31),human:()=>null});if(seed===2)for(const x of g.state.generals)x.status="killed";
  for(const name of ["low","high"]){const rows=V.fates(sauron.m,g.state,F.policy(name)),by=new Map(rows.map(r=>[r.componentId,r]));
   for(const c of sauron.m.components.filter(c=>c.scope==="main"&&c.origin==="special")){const r=by.get(c.id);assert.equal(Object.values(r.counts).reduce((a,b)=>a+b,0),c.quantity);if(seed===2&&c.kind==="hero"){dead++;assert.deepEqual(r.counts,c.label==="Sauron"?{regrouping:1}:{dead:1})}}}}
 assert.ok(dead>=4)});
t("the board offers only orders the rules accept, and every zone the rules allow",()=>{
 const {M,A:ai,Q}=C.tactical(sauron.m.config);let tried=0;for(const seed of [9,23,51]){const s=M.create(sauron.m.config),die=ai.dice(seed),opt={aiSides:[0,1],die,human:()=>null};
 for(let i=0;i<400&&!s.state.ended;i++){const c=Q.next(s,opt);if(s.state.phase==="acting"&&!s.state.pending){for(const z of new Set(s.state.units.filter(u=>u.side===s.state.side&&!u.activated&&["fresh","spent"].includes(u.status)).map(u=>u.zone))){const ids=s.state.units.filter(u=>u.side===s.state.side&&!u.activated&&u.zone===z&&["fresh","spent"].includes(u.status)).map(u=>u.id);
   for(const x of root.EVSLBBoard.reach(s.state,ids,B,core)){M.preview(s,{kind:"activate",ids,actions:x.actions,options:{mode:x.mode}});tried++}
   if(c.kind==="activate"&&c.ids.length===ids.length&&c.ids.every(id=>ids.includes(id))){const p=B.activationPlan(s.state,ids,c.actions,{mode:c.options.mode});assert.ok(root.EVSLBBoard.reach(s.state,ids,B,core).some(x=>x.zone===p.zone&&x.facing===p.facing&&(x.to??null)===(p.attack?.to??null)&&x.cost<=p.cost),"missing "+JSON.stringify(c))}}}
  Q.apply(s,c,opt)}}
 assert.ok(tried>60,"only tried "+String(tried))});
t("a battle of thousands against tens of thousands is set at a scale both can play",()=>{const host=start.state.groups.filter(g=>g.owner==="Mordor").map(g=>g.id);for(const size of [3,14]){const ids=["p02b-home-18-001",...host.slice(0,size)];let w={...start,state:{...start.state,groups:start.state.groups.map(g=>ids.includes(g.id)?{...g,hex:"90,20"}:g)}};
 for(const id of ids.slice(2))w=P.joinFor(w,id,ids[1],"90,20");w=P.settleEncounter(w,"90,20",{override:{id:"pitched-battle"},reason:"Both sides fight"}).next;const b=P.brief(w,"90,20",{system:"LB",muster:true});assert.ok(b.request,b.exceptions.at(-1));
 const n=[0,1].map(k=>b.request.manifest.config.units.filter(u=>u.side===k).length);assert.ok(Math.min(...n)>=3&&Math.max(...n)<=48,n.join(" v "))}});
console.log(n+" Lost Battles scenario checks passed");

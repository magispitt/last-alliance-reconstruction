"use strict";
// Fights too small for Lost Battles are Warhammer fights: the desk says so and can estimate them, and fights between
// sides nobody plays can be estimated while the campaign runs on. An estimate is recorded like any other battle.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");const root={};
for(const n of ["runtime.js","engine-tactical.js","engine-campaign.js","data-ledger.js","data-opening.js","data-geography.js","data-map.js","data-hydro.js","data-prices.js","map_model.js","strategic_orders.js","campaign_command.js","logistics.js","campaign_play.js","report_text.js","battle_guide.js"])new Function("globalThis",fs.readFileSync(path.join(__dirname,n),"utf8"))(root);
const E=root.EVS,P=root.EVSPlay,S=E.context().S,ui_src=fs.readFileSync(path.join(__dirname,"battle_ui.js"),"utf8");
const autoPlan=new Function("E","ctx",ui_src.slice(ui_src.indexOf(" function autoPlan("),ui_src.indexOf(" function packing("))+"return autoPlan")(E,()=>E.context());
let n=0;const t=(name,f)=>{f();n++;console.log("PASS "+name)};
const opening=E.open("p02f-v5"),hex="90,20",mordor="p02b-home-27-001",lindon="p02b-home-20-001",spare={Mordor:"p02b-home-27-006",Lindon:"p02b-home-20-002"},co=new Map(opening.state.roster.cohorts.map(c=>[c.id,c]));
// Both may cross the land around, so that the loser has a way back.
const start=[...new Set(opening.state.hexes.filter(h=>root.EVSCommand.distance(h.id,hex)<=1&&h.owner).map(h=>h.owner))].filter(o=>!["Mordor","Lindon"].includes(o)).flatMap(owner=>["Mordor","Lindon"].map(actor=>({kind:"permission",actor,owner,transit:true,supply:false,evidence:"estimate regression",reason:"estimate regression"}))).reduce((w,e)=>E.order(w,e),opening);
// Two armies face each other with only so many of each ordinary troop type; everyone else is moved to another army of theirs.
const met=(m,l)=>{const s=JSON.parse(JSON.stringify(start.state)),extra=[];s.groups=s.groups.map(g=>[mordor,lindon].includes(g.id)?{...g,hex}:g);
 for(const x of s.roster.lots)for(const [id,most,to] of [[mordor,m,spare.Mordor],[lindon,l,spare.Lindon]])if(x.place==="group:"+id){const keep=Math.min(x.quantity,co.get(x.cohortId).kind==="ordinary"?most:1);if(x.quantity>keep)extra.push({...x,id:x.id+"#elsewhere",quantity:x.quantity-keep,place:"group:"+to});x.quantity=keep}
 s.roster.lots.push(...extra);return {...start,state:s}};
const facing=(m,l)=>P.settleEncounter(met(m,l),hex,{override:{id:"pitched-battle"},reason:"Both sides fight"}).next;
const node=(tag,text)=>({tag,textContent:text??"",children:[],on:{},value:"",checked:false,hidden:false,append(...x){this.children.push(...x)},addEventListener(k,f){(this.on[k]??=[]).push(f)}});
const put=(h,tag,text)=>{const x=node(tag,text);h.children.push(x);return x},all=h=>h.children.flatMap(c=>[c,...all(c)]);
const ui={put,btn:(h,s,f)=>Object.assign(put(h,"button",s),{click:f}),number:(h,l,v)=>Object.assign(put(h,"input",l),{value:String(v)}),select:(h,l,o,v)=>Object.assign(put(h,"select",l),{value:String(v??o[0]?.[0]??"")}),check:(h,l)=>put(h,"input",l),details:(h,l)=>put(h,"details",l),autoPlan,setupPacket(){}};
let w=null,said=null,opened=0;const guide=root.EVSBattleGuide.create(ui,{commit:(next,m,r)=>{w=next;said=r},open(){opened++},names:()=>root.EVSMapModel.make(w??start,S),rerender(){}});
const show=()=>{const h=node("div");guide.render(h,w,{battles:w.state.engagements.filter(e=>e.status==="reserved"),activeId:null,contacts:P.contacts(w),location:null});return all(h)};
const people=(w,f)=>w.state.roster.lots.reduce((n,l)=>n+(l.owner===f&&co.get(l.cohortId)?.domain==="personnel"?l.quantity:0),0);
t("a small fight is shown as a Warhammer fight with models and points, and can be estimated",()=>{
 w=facing(60,60);const before=w,x=show(),text=x.map(y=>y.textContent).join("\n");assert.match(text,/This is a Warhammer fight: (War of the Ring|Strategy Battle Game)/);assert.match(text,/Lindon: [\d,]+ models, [\d,]+ points/);assert.equal(w,before,"looking changes nothing");
 x.find(y=>y.id==="battle-estimate").click();assert.match(said.title,/^Estimated: victory for/);assert.match(said.text,/estimated, not played/);assert.match(said.text,/Undo takes it back/);
 assert.equal(P.contacts(w).length,0,"the loser falls back");assert.equal(w.state.engagements.at(-1).status,"settled");assert.equal(opened,0);
 for(const f of ["Mordor","Lindon"])assert.equal(people(w,f),people(before,f),"every soldier is accounted for");
 const lost=w.state.roster.battles.at(-1).settlement.components.reduce((n,c)=>n+(c.domain==="personnel"?c.counts.dead:0),0);assert.ok(lost>0)});
t("the same fight always gets the same estimate, and the stronger side wins more often",()=>{
 const x=facing(60,60);assert.equal(JSON.stringify(guide.estimate(x,hex).next.state),JSON.stringify(guide.estimate(x,hex).next.state));
 const wins=[0,0];for(let dice=1;dice<=12;dice++){const r=guide.estimate({...x,state:{...x.state,dice:dice*99991}},hex),b=r.next.state.roster.battles.at(-1);wins[b.sides[r.field].includes("Mordor")?0:1]++}
 assert.ok(wins[0]+wins[1]===12);const strong=facing(200,1);let m=0;for(let dice=1;dice<=12;dice++){const r=guide.estimate({...strong,state:{...strong.state,dice:dice*99991}},hex);if(r.next.state.roster.battles.at(-1).sides[r.field].includes("Mordor"))m++}assert.ok(m>=10,"the far stronger side won "+m+" of 12")});
t("fights big enough for Lost Battles are not Warhammer fights and are never estimated",()=>{
 w=facing(1e9,1e9);const x=show();assert.ok(!x.some(y=>y.id==="battle-estimate"));assert.ok(!x.some(y=>y.id==="warhammer-fight"));assert.throws(()=>guide.estimate(w,hex),/cannot be estimated/)});
t("on the way, the computer fights a big battle in Lost Battles, and only when asked to",()=>{
 const x=facing(1e9,1e9);assert.equal(guide.unattended(x,hex,false),null);const r=guide.unattended(x,hex);assert.match(r.text,/^The computer fought a Lost Battles game at .+ against .+/);assert.doesNotMatch(r.text,/estimated/);
 assert.equal(P.contacts(r.next).length,0,"the loser falls back");const b=r.next.state.engagements.at(-1);assert.equal(b.status,"settled");assert.equal(JSON.stringify(guide.unattended(x,hex).next.state),JSON.stringify(r.next.state),"the same battle ends the same way");
 for(const f of ["Mordor","Lindon"])assert.equal(people(r.next,f),people(x,f),"every soldier is accounted for");
 const text=root.EVSReport.run(x,{next:r.next,months:0,monthly:[],event:{kind:"limit",text:""},to:"January 1693",fights:[r.text]},root.EVSMapModel.make(x,S));assert.match(text,/^[^.]+ (?:beat|held the field against) [^.]+ at [^.]+\. Killed, wounded or missing: .+ \(Lost Battles, played by the computer\)/);assert.match(text,/press Undo/)});
t("the winner frees its own and its allies' prisoners held by the beaten army, and nobody else's (owner 2026-12-24)",()=>{
 // Fixture: the beaten army holds some of the winner's people, of its ally's and of a people not on its side. How they were taken does not matter here.
 const strong=facing(200,1),hold=(x,[id,owner],from)=>{const s=structuredClone(x.state);for(const o of from){const l=s.roster.lots.find(l=>l.owner===o&&l.status==="ready"&&l.place?.startsWith("group:")&&![mordor,lindon].includes(l.place.slice(6))&&co.get(l.cohortId).domain==="personnel"&&l.quantity>=50);Object.assign(l,{status:"captured",custodian:owner,place:"group:"+id})}return {...x,state:s}};
 const held=(w,o)=>w.state.roster.lots.reduce((n,l)=>n+(l.owner===o&&l.status==="captured"?l.quantity:0),0),field=r=>r.next.state.roster.battles.at(-1).sides[r.field].includes("Mordor"),ally=start.state.relations.filter(r=>r.kind==="allied"&&[r.a,r.b].includes("Mordor")).map(r=>r.a==="Mordor"?r.b:r.a).find(f=>start.state.roster.lots.some(l=>l.owner===f&&l.place?.startsWith("group:"))),other="Khazad-dûm";
 const from=["Mordor",other,...(ally?[ally]:[])],x=hold(strong,[lindon,"Lindon"],from),fight=(x,f)=>{for(let d=1;d<40;d++){const r=guide.estimate({...x,state:{...x.state,dice:d*99991}},hex);if(field(r)===f)return r}};
 const r=fight(x,true),e=r.next.state.events.find(e=>e.kind==="settle"),before=held(x,"Mordor");assert.ok(before>0&&held(x,other)>0);assert.equal(held(r.next,"Mordor"),0);assert.equal(held(r.next,other),held(x,other));if(ally)assert.equal(held(r.next,ally),0);
 assert.equal(e.freed.reduce((a,m)=>a+m.quantity,0),before+(ally?held(x,ally):0));for(const f of from)assert.equal(people(r.next,f),people(x,f),"nobody is made or lost");
 for(const m of e.freed){const id=m.place.slice(m.place.indexOf(":")+1),at=r.next.state.groups.find(g=>g.id===id)??r.next.state.sites.find(d=>d.id===id);assert.ok(from.includes(at.owner));assert.notEqual(at.hex,hex)}
 assert.match(r.text,/ prisoners of .*Mordor.* were freed and are on the way home\./);assert.ok(root.EVSReport.changes(x,r.next).some(l=>/were freed and are on the way home/.test(l)));
 // The other way about: a beaten army's people stay prisoners of the winner.
 const y=hold(strong,[mordor,"Mordor"],["Lindon"]),q=fight(y,true);assert.ok(held(q.next,"Lindon")>=held(y,"Lindon"));assert.ok(!q.next.state.events.some(e=>e.freed));});
t("on the way, a small fight is settled and told as an estimate",()=>{
 const x=facing(60,60);assert.equal(guide.unattended(x,hex,false),null,"without estimates it waits for the player");const r=guide.unattended(x,hex);assert.ok(r);assert.match(r.text,/estimated, not played|did not fight/);assert.equal(P.contacts(r.next).length,0);
 const away=guide.unattended(met(60,60),hex);assert.match(away.text,/met but did not fight/);assert.equal(P.contacts(away.next).length,0);
 const run={next:r.next,months:0,monthly:[],event:{kind:"limit",text:""},to:"January 1693",fights:[r.text]};const text=root.EVSReport.run(x,run,root.EVSMapModel.make(x,S));assert.match(text.split("\n")[0],/estimated, not played|did not fight/)});
// Lindon's army at the hex with everyone scattered, or wounded.
const spent=(m,l,status="regrouping")=>{const x=met(m,l);return {...x,state:{...x.state,roster:{...x.state.roster,lots:x.state.roster.lots.map(l=>l.place==="group:"+lindon&&l.status==="ready"&&co.get(l.cohortId).domain!=="hardware"?{...l,status}:l)}}}};
const men=(w,id,f)=>w.state.roster.lots.reduce((n,l)=>n+(l.place==="group:"+id&&l.owner===f&&co.get(l.cohortId).domain==="personnel"?l.quantity:0),0);
const captives=w=>w.state.roster.lots.reduce((n,l)=>n+(l.status==="captured"&&l.owner==="Lindon"&&co.get(l.cohortId).domain==="personnel"?l.quantity:0),0);
t("an army with nobody fit to fight falls back without a battle, and half of it is taken prisoner",()=>{
 for(const status of ["regrouping","wounded"]){
  w=spent(1e9,60,status);const go=show().find(y=>y.id==="battle-unfit");assert.equal(go.textContent,"Lindon falls back");const before=w,had=men(w,lindon,"Lindon"),away=guide.unattended(w,hex);assert.equal(JSON.stringify(guide.unattended(w,hex,false)),JSON.stringify(away),"no estimate is needed for it");
  assert.deepEqual(away.caught,["Lindon"]);assert.match(away.text,/Lindon had nobody fit to fight\. [\d,]+ people are taken prisoner\. .+ falls back to /);assert.equal(P.contacts(away.next).length,0);
  const took=captives(away.next);assert.ok(took<=had/2&&took>=had/2-10,took+" of "+had);assert.equal(men(away.next,lindon,"Lindon"),had-took);assert.equal(men(away.next,mordor,"Lindon"),took,"they go with the captors");
  // Caught three times on the way, it is told in one sentence.
  const run={next:away.next,months:1,monthly:[],event:{kind:"limit",text:""},to:"January 1693",fights:[away.text,away.text,away.text]},text=root.EVSReport.run(before,run,root.EVSMapModel.make(before,S));assert.match(text,new RegExp("was caught 3 times with nobody fit to fight, lost "+(3*took).toLocaleString("en-CA")+" as prisoners and fell back to"));assert.equal(text.match(/Lindon army/g).length,1);
  go.click();assert.equal(P.contacts(w).length,0);assert.equal(captives(w),took);assert.equal(people(w,"Lindon"),people(before,"Lindon"));assert.equal(w.state.roster.battles.length,0);assert.match(said.text,/people are taken prisoner/)}});
t("bands whose last soldier is taken prisoner do not keep the others from falling back",()=>{
 // Six remnants of Mordor's at one place, some of a single soldier, stopped a long war in April 1701.
 const x=spent(1e9,60),s=x.state,own=s.groups.find(g=>g.id===lindon),from=s.roster.lots.filter(l=>l.place==="group:"+lindon&&l.quantity>1&&["regrouping","wounded"].includes(l.status)&&co.get(l.cohortId)?.kind==="ordinary").slice(0,1)[0],bands=["band-1","band-2","band-3","band-4"];assert.ok(from);
 const y={...x,state:{...s,groups:[...s.groups,...bands.map(id=>({...own,id,stock:0}))],roster:{...s.roster,lots:[...s.roster.lots.map(l=>l===from?{...l,quantity:l.quantity-bands.length}:l),...bands.map(id=>({...from,id:from.id+"#"+id,quantity:1,place:"group:"+id}))]}}};
 const r=guide.unattended(y,hex);assert.ok(r);assert.equal(P.contacts(r.next).length,0);
 const left=bands.filter(id=>men(r.next,id,"Lindon"));assert.ok(left.length&&left.length<bands.length,"some bands are taken whole: "+left.length);assert.ok(left.every(id=>r.next.state.groups.find(g=>g.id===id).hex!==hex))});
t("a small enemy force takes no more prisoners than it has fit soldiers, whichever people is caught",()=>{
 const x=spent(1,1e9),fit=S.fighters(x.state,x.state.groups.find(g=>g.id===mordor)),r=guide.unattended(x,hex);assert.ok(fit>0&&fit<men(x,lindon,"Lindon")/2);assert.equal(captives(r.next),fit);
 const y=met(1e9,1e9),z={...y,state:{...y.state,roster:{...y.state.roster,lots:y.state.roster.lots.map(l=>l.place==="group:"+mordor&&l.status==="ready"&&co.get(l.cohortId).domain!=="hardware"?{...l,status:"regrouping"}:l)}}},q=guide.unattended(z,hex);assert.match(q.text,/Mordor had nobody fit to fight\. [\d,]+ people are taken prisoner/)});
t("an army whose last ready soldiers are riders without mounts falls back too, instead of a battle nobody can set up",()=>{
 const x=met(1e9,1e9),army=x.state.groups.find(g=>["Mordor","Lindon"].includes(g.owner)&&x.state.roster.lots.some(l=>l.place==="group:"+g.id&&l.status==="ready"&&co.get(l.cohortId).kind==="pairedMount"));assert.ok(army);
 const rider=l=>{const c=co.get(l.cohortId);return c.domain==="personnel"&&x.state.roster.cohorts.some(m=>m.kind==="pairedMount"&&m.faction===c.faction&&m.profile===c.profile)},foe=army.owner==="Lindon"?mordor:lindon;
 const s={...x.state,groups:x.state.groups.map(g=>g.id===army.id?{...g,hex}:[mordor,lindon].includes(g.id)&&g.id!==foe?{...g,hex:x.state.groups.find(y=>y.id===spare[g.owner]).hex}:g),roster:{...x.state.roster,lots:x.state.roster.lots.map(l=>l.place==="group:"+army.id&&l.status==="ready"&&!rider(l)&&co.get(l.cohortId).domain!=="hardware"?{...l,status:"regrouping"}:l)}},y={...x,state:s};
 const r=guide.unattended(y,hex,false);assert.ok(r);assert.match(r.text,new RegExp(army.owner+" had nobody fit to fight"));assert.equal(P.contacts(r.next).length,0);w=y;assert.match(show().map(z=>z.textContent).join(" "),/Riders without a mount cannot fight/)});
t("when neither army can fight nobody is taken, and an army that can fight is never overrun",()=>{
 const x=spent(60,60),both={...x,state:{...x.state,roster:{...x.state.roster,lots:x.state.roster.lots.map(l=>l.place==="group:"+mordor&&l.status==="ready"&&co.get(l.cohortId).domain!=="hardware"?{...l,status:"regrouping"}:l)}}},r=guide.unattended(both,hex);assert.ok(r);assert.equal(captives(r.next),0);assert.doesNotMatch(r.text,/prisoner/);
 assert.throws(()=>E.order(met(60,60),{kind:"overrun",groups:[lindon],to:mordor,evidence:"test",reason:"test"}),/nobody fit to fight/)});
t("troops of one kind in one place are counted together, and nobody is gained or lost",()=>{
 const lots=start.state.roster.lots,l=lots.find(l=>l.place==="group:"+mordor&&l.status==="ready"&&l.quantity>400),parts=Array.from({length:150},(_,i)=>({...l,id:l.id+"#"+i,quantity:2}));
 const hurt=lots.find(x=>x.place==="group:"+mordor&&x.status==="ready"&&x!==l&&x.quantity>4&&co.get(x.cohortId).kind==="ordinary"),x={...start,state:{...start.state,roster:{...start.state.roster,lots:[...lots.map(y=>y===l?{...l,quantity:l.quantity-300}:y===hurt?{...hurt,quantity:hurt.quantity-2}:y),...parts,{...hurt,id:"dead-1",status:"dead",quantity:1,battleId:"a"},{...hurt,id:"dead-2",status:"dead",quantity:1,battleId:"b"}]}}};
 const S0=E.context().S,count=w=>{const m={};for(const l of w.state.roster.lots){const k=[l.cohortId,l.status,l.owner,l.place].join();m[k]=(m[k]??0)+l.quantity}return JSON.stringify(Object.entries(m).sort())};
 assert.ok(S0.spareLots(x.state)>=150);const next=E.order(x,{kind:"tidy",reason:"Test"});assert.equal(S0.spareLots(next.state),0);assert.equal(count(next),count(x));assert.equal(next.state.roster.lots.filter(l=>l.status==="dead").length,2,"losses keep their battle");
 assert.equal(E.order(start,{kind:"tidy",reason:"Test"}).state.roster.lots.length,lots.length-S0.spareLots(start.state))});
t("a loser with nowhere to fall back is told apart from one still on the field",()=>{
 const far={...opening,state:{...met(60,60).state,permissions:opening.state.permissions}},x=P.settleEncounter(far,hex,{override:{id:"pitched-battle"},reason:"Both sides fight"}).next;
 const r=guide.estimate(x,hex),e=r.next.state.events.at(-1);assert.ok(["scatter","capitulate","split"].includes(e.kind),e.kind);assert.match(r.back,/has nowhere to fall back/);assert.equal(P.contacts(r.next).length,0);
 const say=root.EVSReport.changes(x,r.next,root.EVSMapModel.make(x,S)).join("\n");assert.match(say,/slip away to|surrenders to/);assert.doesNotMatch(say,/p02b|Order carried out/);
 // With no place of its own in reach its wounded and scattered are taken prisoner with the rest.
 const cut=guide.estimate({...x,state:{...x.state,rules:{...x.state.rules,movement:0}}},hex);assert.match(cut.back,/surrenders to/);assert.equal(P.contacts(cut.next).length,0)});
t("a people at war with only one of the two enemies fights beside whoever faces them, and Continue does not stop",()=>{
 // Eregion stands with Lindon and is at war with Mordor, but not with Rhûn, which stands with Mordor against Lindon.
 const rel=(w,a,b,relation)=>E.order(w,{kind:"relation",a,b,relation,evidence:"estimate regression",reason:"estimate regression"}),want=[["Eregion","Lindon","allied"],["Eregion","Mordor","hostile"],["Eregion","Rhûn","neutral"],["Rhûn","Mordor","allied"],["Rhûn","Lindon","hostile"]];
 const ruled=want.reduce((w,x)=>w.state.relations.find(r=>[r.a,r.b].sort().join()===[x[0],x[1]].sort().join())?.kind===x[2]?w:rel(w,...x),start),one=f=>ruled.state.groups.find(g=>g.owner===f).id,here=[mordor,lindon,one("Eregion"),one("Rhûn")];
 const x={...ruled,state:JSON.parse(JSON.stringify(ruled.state))};for(const g of x.state.groups)if(here.includes(g.id))g.hex=hex;assert.ok(S.validate(x.state));
 const e=P.encounter(x,hex),sides=e.sides.map(y=>[...y.owners].sort().join());assert.deepEqual(e.mixed,[]);assert.deepEqual(e.neutral,[]);assert.deepEqual(sides.sort(),["Eregion,Lindon","Mordor,Rhûn"]);
 const r=guide.unattended(x,hex);assert.ok(r,"it waits for the player");assert.equal(P.contacts(r.next).length,0,"the losers fall back");
 const both=rel(x,"Eregion","Rhûn","hostile"),odd=rel(both,"Eregion","Lindon","hostile");assert.deepEqual(P.encounter(both,hex).mixed,[]);assert.ok(P.encounter(odd,hex).mixed.length>0,"at war with both sides: a ruling")});
console.log(n+" estimate checks passed");

"use strict";
// Suggested diplomacy: who is asked for what, from public facts and own reports only, few at a time,
// at the ordinary odds, and nothing asked without approval.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");const root={};
for(const n of ["runtime.js","engine-tactical.js","engine-campaign.js","data-ledger.js","data-opening.js","data-geography.js","data-map.js","data-hydro.js","data-prices.js","map_model.js","strategic_orders.js","diplomacy_ui.js","campaign_command.js","logistics.js","campaign_play.js","suggest_diplomacy.js","suggest.js"])new Function("globalThis",fs.readFileSync(path.join(__dirname,n),"utf8"))(root);
const E=root.EVS,C=root.EVSCommand,P=root.EVSPlay,L=root.EVSLogistics,G=root.EVSSuggest,V=root.EVSEnvoys,S=E.context().S,R=E.module("./reconnaissance.cjs"),D=E.module("./diplomacy.cjs");
let n=0;const t=(name,f)=>{f();n++;console.log("PASS "+name)};
const names={army:id=>id,place:h=>h},cp=x=>JSON.parse(JSON.stringify(x)),A="Eregion",M="Mordor";
let base=L.configure(E.open("p02f-v4"),{enabled:true,build:true});
base=E.order(base,{kind:"supply-trains",policy:"supply-trains-2026-12-20",rangeKm:100,lossPermillePer100km:100,haulage:true,evidence:"suggested diplomacy regression"});
const on=G.hand(base,A,true),site=base.state.sites.find(d=>d.owner===A&&d.fort>0),foe=base.state.groups.find(g=>g.owner===M).id;
const report=(w,side,hex,size)=>{const recon=cp(w.recon??R.blank(w.state));recon.cursor=w.state.turn*30;(recon.intel[side]??={})[foe]={level:1,label:"Contact",abs:recon.cursor,turn:w.state.turn,day:0,owner:M,by:w.state.groups.find(g=>g.owner===side).id,distance:1,where:{hex},size};return {...w,recon}};
const state=(w,x)=>({...w,state:{...w.state,...x}}),talk=(w,all)=>G.list(w,names,{all}).filter(x=>x.kind==="talk"),dice=(a,b,f)=>{const r=Math.random,q=[a,b];Math.random=()=>(q.shift()-1)/6+.01;try{return f()}finally{Math.random=r}};
const quiet=(w,f)=>{const recon=cp(w.recon);recon.cursor=w.state.turn*30;for(const x of Object.values(recon.intel[f]))Object.assign(x,{abs:recon.cursor,turn:w.state.turn});return {...w,recon}};
const [q,r]=site.hex.split(",").map(Number),near=(q-3)+","+r,pressed=report(on,A,near,"more than 100,000");
t("no proposal without a reported threat, and an army nobody reported changes nothing",()=>{
 assert.deepEqual(talk(on),[]);assert.deepEqual(talk(state(on,{groups:on.state.groups.map(g=>g.id===foe?{...g,hex:near}:g)})),[]);
 assert.deepEqual(talk(report(on,M,near,"more than 100,000")),[],"another faction's report")});
const ask=talk(pressed)[0];
t("a threatened faction asks one neighbour for an alliance, with honest reasons and the ordinary odds",()=>{
 assert.equal(talk(pressed,true).length,1);assert.equal(ask.request,"alliance");assert.ok(!D.profile(ask.b).alignment.startsWith("Evil"));assert.equal(D.political(on.state,A,ask.b),"neutral");
 const m=D.requests.alliance.mod+ask.circumstances.reduce((n,k)=>n+D.circumstances[k],0),c=V.chance(on.state,A,ask.b,"alliance",ask.circumstances);let yes=0;for(let x=1;x<7;x++)for(let y=1;y<7;y++)yes+=x+y+m>=9;
 assert.equal(c.yes,yes/36);assert.match(ask.why,/About 150,000 Mordor troops are reported near/);assert.match(ask.why,/Odds: \d+% yes, \d+% yes on limited terms/);assert.equal(pressed.state.events.length,base.state.events.length)});
t("a well guarded settlement is no reason to ask",()=>assert.deepEqual(talk(report(on,A,near,"121-600")),[]));
t("approving rolls once for the position and shows the answer for confirmation",()=>{
 const a=dice(6,6,()=>G.approve(pressed,ask,names)),b=dice(1,1,()=>G.approve(pressed,ask,names));assert.equal(a.confirm,true);assert.match(a.summary,/rolled 6 \+ 6/);assert.equal(a.summary,b.summary);
 assert.equal(D.political(a.next.state,A,ask.b),"allied");assert.equal(D.political(pressed.state,A,ask.b),"neutral");assert.deepEqual(talk(quiet(a.next,A)),[],"rests after a proposal")});
// What the faction would propose had its earlier proposals been made some months ago (test fixture, never saved).
const later=(w,months)=>{const s={...w.state,events:w.state.events.map(e=>e.kind==="diplomacy"?{...e,turn:e.turn-months}:e)};return V.build({...w,state:s},A,{foes:G.enemies(w,A),names,guard:()=>0})[0]};
t("a refused proposal is not repeated for a year, and then says what changed",()=>{
 const no=dice(1,1,()=>G.approve(state(pressed,{}),ask,names));assert.match(no.summary,/turns? down/);assert.equal(D.political(no.next.state,A,ask.b),"neutral");assert.deepEqual(talk(no.next),[]);
 assert.equal(later(no.next,V.POLICY.restMonths-1),undefined);const x=later(no.next,V.POLICY.restMonths);assert.ok(!x||x.b!==ask.b);
 const y=later({...no.next,state:{...no.next.state,factions:no.next.state.factions.filter(f=>[A,ask.b,M].includes(f))}},V.POLICY.againMonths);assert.equal(y.b,ask.b);assert.match(y.changed,/12 months/);assert.doesNotThrow(()=>G.approve(no.next,y,names))});
t("skipping hides it for six months, also after a save",()=>{
 const w=G.skip(pressed,ask);assert.deepEqual(talk(w),[]);assert.equal(w.command.advice.skipped[0].until,6);const back=E.resume(E.save(G.skip(on,ask)));assert.deepEqual(back.command.advice.skipped,w.command.advice.skipped);
 const next=quiet(E.order(w,{kind:"end-month",reason:"suggested diplomacy regression"}),A);assert.deepEqual(talk(next),[]);assert.equal(talk({...next,command:pressed.command}).length,1);
 assert.equal(G.hand(next,"Lindon",true).command.advice.skipped.length,1)});
t("an ally that stayed out is asked to join the war before any neighbour",()=>{
 const s=pressed.state,w=state(pressed,{relations:s.relations.map(r=>[r.a,r.b].includes("Khazad-dûm")&&[r.a,r.b].includes(M)?{...r,kind:"neutral"}:r)}),x=talk(w)[0];
 assert.deepEqual([x.request,x.b,x.opponent],["join-war","Khazad-dûm",M]);const a=dice(6,6,()=>G.approve(w,x,names));assert.equal(D.political(a.next.state,"Khazad-dûm",M),"hostile")});
t("distance is not held against an ally asked to join a war",()=>{
 const s=pressed.state,far="Iron Hills",w=state(pressed,{relations:[...s.relations.filter(r=>[r.a,r.b].every(f=>[A,M].includes(f))),{a:A,b:far,kind:"allied"}]}),x=talk(w)[0];
 assert.deepEqual([x.request,x.b],["join-war",far]);assert.ok(!x.circumstances.includes("distant-war"));assert.doesNotMatch(x.why,/far from its lands/);
 const T=root.EVSDiplomacy,odds=c=>T.calculate(w.state,A,far,"join-war",c,false,"dice",[4,4],null).total;assert.equal(odds(x.circumstances)-odds([...x.circumstances,"distant-war"]),1)});
// Settlements in other hands, as a capture leaves them (test fixture, never saved).
const take=(w,which,owner)=>{const hs=new Set(w.state.sites.filter(which).map(d=>d.hex));return state(w,{sites:w.state.sites.map(d=>hs.has(d.hex)?{...d,owner,production:0}:d),hexes:w.state.hexes.map(h=>hs.has(h.id)?{...h,owner}:h)})};
const s0=f=>on.state.hexes.find(h=>h.owner===f).id;
const taken=take(on,d=>d.id===site.id,M);
t("a losing faction asks the enemy that took its land for peace, and marches on nobody meanwhile",()=>{
 const l=G.list(taken,names),x=l.find(x=>x.kind==="talk");assert.deepEqual([x.request,x.b],["truce",M]);assert.match(x.why,/has lost \d+% of its land/);assert.deepEqual(x.circumstances,["fair-offer"]);assert.ok(!l.some(x=>x.kind==="offensive"));
 const a=dice(6,6,()=>G.approve(taken,x,names));assert.equal(D.political(a.next.state,A,M),"neutral");assert.ok(!a.next.state.permissions.some(p=>p.actor===M&&p.owner===A&&p.transit))});
t("where the setting is on, a winner with an army in the loser's land is 2 less willing, and the loser still asks",()=>{
 const inside=on.state.hexes.find(h=>h.owner===A).id,put=(w,hex)=>state(w,{groups:w.state.groups.map(g=>g.id===foe?{...g,hex}:g)}),set=(w,enabled=true)=>E.order(w,{kind:"peace-terms",policy:"peace-terms-2026-12-23",enabled,evidence:"suggested diplomacy regression",reason:"suggested diplomacy regression"});
 const there=put(taken,inside),away=put(taken,s0(M)),mod=(w,a,b)=>D.pressure(w.state,{a,b,request:"truce"});
 assert.equal(mod(there,A,M),0);assert.equal(mod(set(there),A,M),-2);assert.equal(mod(set(away),A,M),0);assert.equal(mod(set(there),M,A),0);assert.equal(mod(set(set(there),false),A,M),0);
 const x=talk(set(there))[0],y=talk(there)[0];assert.deepEqual([x.request,x.b],["truce",M]);const c=x.chance,o=y.chance;assert.equal(Math.round((o.yes+o.limited)*36),21);assert.equal(Math.round((c.yes+c.limited)*36),10);
 // The answer recorded in the journal follows the same odds: 4 + 3 is a yes today and a no with the setting.
 assert.equal(D.political(dice(4,3,()=>G.approve(there,y,names)).next.state,A,M),"neutral");assert.equal(D.political(dice(4,3,()=>G.approve(set(there),x,names)).next.state,A,M),"hostile")});
t("the same rules work for every faction, at most three proposals a month, and each side's peace counts in approve all",()=>{
 // Mordor in the same position: it has lost most of its own land to Eregion.
 const w=G.hand(take(base,d=>d.owner===M,A),M,true),x=talk(w)[0];assert.deepEqual([x.faction,x.request,x.b],[M,"truce",A]);
 const many=["Lindon",A,"Khazad-dûm","Mainland Númenóreans"],lost=take(G.hand(base,many,true),d=>many.includes(d.owner),M);
 assert.equal(talk(lost,true).length,4);const shown=talk(lost);assert.equal(shown.length,V.POLICY.monthLimit);
 const a=dice(6,6,()=>G.approve(lost,shown[0],names));assert.equal(V.room(a.next),2);
 const row={...G.list(on,names)[0],kind:"attack",faction:shown[0].faction,against:M,title:"Attack",ids:[],to:near,passage:[],why:""},both=G.approveAll(G.hand(lost,M,true),names,[row,shown[0]]);assert.equal(both.approved,1);assert.match(both.summary,/Left out: .*now at peace with Mordor/)});
t("a proposal to a side the player has kept waits for the player's own yes or no",()=>{
 const x=talk(taken)[0];assert.ok(G.answers(taken,M));assert.ok(!G.answers(G.hand(taken,M,true),M));assert.ok(!G.answers(G.hand(taken,A,false),M));
 const all=G.approveAll(taken,names,[x]);assert.equal(all.approved,0);assert.equal(all.next,taken);assert.match(all.summary,/Waiting for your answer: Eregion: Ask Mordor for peace/);
 const yes=G.approve(taken,x,names,"agreement"),no=G.approve(taken,x,names,"refusal");assert.match(yes.summary,/Mordor says yes/);assert.equal(D.political(yes.next.state,A,M),"neutral");assert.match(no.summary,/Mordor says no/);assert.equal(D.political(no.next.state,A,M),"hostile");
 assert.equal(yes.next.state.events.at(-1).method,"direct");assert.deepEqual(talk(no.next),[],"rests after a refusal");E.resume(E.save(G.approve(on,ask,names,"agreement").next))});
t("after peace an army left on the other side's land is offered the way home, and the campaign goes on",()=>{
 const hex=on.state.hexes.find(h=>h.owner===A).id,w=state(taken,{groups:taken.state.groups.map(g=>g.id===foe?{...g,hex}:g)}),a=dice(6,6,()=>G.approve(w,talk(w)[0],names));assert.match(a.summary,/1 of Mordor's armies stands on Eregion's land/);
 const m=G.hand(a.next,M,true),home=G.list(m,names).find(x=>x.key==="leave:"+hex);assert.deepEqual(home.ids,[foe]);assert.ok(home.passage.includes(A));assert.equal(G.approve(m,home,names).confirm,true);
 const back=E.resume(E.save(dice(6,6,()=>G.approve(state(on,{}),ask,names)).next));assert.equal(D.political(back.state,A,ask.b),"allied");
 assert.notEqual(P.run(back,{maxMonths:1,idleMonth:true,allowShort:true}).months,0)});
console.log(n+" suggested-diplomacy checks passed");

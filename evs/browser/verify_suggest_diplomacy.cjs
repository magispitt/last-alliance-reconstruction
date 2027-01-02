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
// An ally asked again after a refusal: proposals as the game records them, at a given month.
const K="Khazad-dûm",peace=E.order(on,{kind:"relation",a:K,b:M,relation:"neutral",evidence:"test"}),left=(w,turn=w.state.turn)=>D.patience({...w.state,turn},A,K,M);
const again=(w,more={})=>{const p=left(w),e={kind:"diplomacy",action:"negotiate",evidence:"test",a:A,b:K,request:"join-war",opponent:M,coercion:false,circumstances:[],method:"dice",dice:[6,6],direct:null,acceptCounteroffer:true,terms:"test",level:0,expires:null,changedCircumstance:"",again:{percent:p.percent,threat:p.threat,roll:p.percent<100?1:null},...more};e.result=D.preview(w.state,e);return e};
const refuse=w=>E.order(w,again(w,{method:"direct",dice:null,direct:"refusal"}));
t("each refusal to join a war halves the chance of a yes, which recovers evenly over a year",()=>{
 const one=refuse(peace),two=refuse(one);assert.equal(left(peace).percent,100);assert.deepEqual([0,6,12,40].map(m=>left(one,m).percent),[50,75,100,100]);assert.deepEqual([0,6,12].map(m=>left(two,m).percent),[25,63,100]);
 assert.equal(left(one).recovers,12);assert.equal(D.patience(one.state,"Lindon",K,M).percent,100,"others may ask");assert.equal(D.patience(one.state,A,K,"Rhûn").percent,100,"another war");
 assert.equal(again(one,{again:{percent:50,threat:false,roll:50}}).result.agreement,true);const soon=again(one,{again:{percent:50,threat:false,roll:51}});assert.equal(soon.result.outcome,"refusal");assert.equal(soon.result.tooSoon,true);assert.match(root.EVSDiplomacy.describe(soon),/asked again too soon/);
 assert.throws(()=>again(one,{again:{percent:100,threat:false,roll:null}}),/does not match/);assert.throws(()=>again(one,{again:{percent:50,threat:false,roll:null}}),/second roll/);
 assert.equal(left(E.resume(E.save(two))).percent,25);
 const yes=E.order(one,again(one));assert.equal(D.political(yes.state,K,M),"hostile");assert.equal(left(yes).percent,100)});
t("an enemy army that comes into the ally's land clears it at once, one that was there already does not",()=>{
 const land=peace.state.hexes.find(h=>h.owner===K).id,come=w=>state(w,{groups:w.state.groups.map(g=>g.id===foe?{...g,hex:land}:g)}),one=come(refuse(peace)),p=left(one);
 assert.equal(p.percent,100);assert.equal(p.cleared,true);assert.match(root.EVSDiplomacy.refused(one.state,p),/no longer counts/);
 const e=again(one,{method:"direct",dice:null,direct:"refusal"}),after=state(one,{events:[...one.state.events,{...e,turn:0}]});assert.equal(left(after).percent,50)});
t("suggested orders ask a refused ally again once three quarters of the chance is back, and say so",()=>{
 const refused=report(refuse(peace),A,near,"more than 100,000"),ask=m=>later({...refused,state:{...refused.state,factions:[A,K,M]}},m);
 assert.notEqual(ask(5)?.request,"join-war");const x=ask(6);assert.deepEqual([x.request,x.b],["join-war",K]);assert.match(x.why,/Refused in .*75% of the usual chance\. It recovers by/);
 const full=V.chance(refused.state,A,K,"join-war",x.circumstances);assert.ok(Math.abs(x.chance.yes-full.yes*.75)<1e-9)});
t("distance is not held against an ally asked to join a war",()=>{
 const s=pressed.state,far="Iron Hills",w=state(pressed,{relations:[...s.relations.filter(r=>[r.a,r.b].every(f=>[A,M].includes(f))),{a:A,b:far,kind:"allied"}]}),x=talk(w)[0];
 assert.deepEqual([x.request,x.b],["join-war",far]);assert.ok(!x.circumstances.includes("distant-war"));assert.doesNotMatch(x.why,/far from its lands/);
 const T=root.EVSDiplomacy,odds=c=>T.calculate(w.state,A,far,"join-war",c,false,"dice",[4,4],null).total;assert.equal(odds(x.circumstances)-odds([...x.circumstances,"distant-war"]),1)});
t("nobody is asked to fight a people of its own side, not even by an ally",()=>{
 // A people of neither side is threatened, and only peoples of Sauron's side are left to ask.
 const F="Central Anduin frontier Men",evil=["Hostile Mountain Men","Rhûn"],s=base.state,hex=s.sites.find(d=>d.owner===F&&d.production>0).hex;
 const ask=(enemy,kind)=>V.build({...base,state:{...s,factions:[F,enemy,...evil],relations:[{a:F,b:enemy,kind:"hostile"},...evil.map(b=>({a:F,b,kind}))]}},F,{foes:[{owner:enemy,hex,people:9999,might:9999}],names,guard:()=>0});
 for(const kind of ["neutral","allied"])assert.deepEqual(ask(M,kind),[],kind);
 const x=ask("Lindon","allied")[0];assert.equal(x?.request,"join-war");assert.ok(evil.includes(x.b))});
t("a side its enemies outweigh asks an ally into the war at any distance, or a people of its side for an alliance",()=>{
 const s=base.state,on=(f,enemy,friend,kind)=>state(G.hand(base,f,true),{relations:[{a:f,b:enemy,kind:"hostile"},{a:f,b:friend,kind}]}),far=(friend,enemy)=>Math.min(...s.sites.filter(d=>d.owner===friend).flatMap(d=>s.sites.filter(e=>e.owner===enemy).map(e=>C.distance(d.hex,e.hex))));
 assert.ok(far("Khand","Lindon")>V.POLICY.callHexes);
 const x=talk(on(M,"Lindon","Khand","allied"))[0];assert.deepEqual([x?.request,x?.b,x?.opponent],["join-war","Khand","Lindon"]);assert.ok(!x.circumstances.includes("distant-war"));
 const y=V.build(on(M,"Lindon","Khand","neutral"),M,{foes:[],names,guard:()=>0,outweighed:()=>s.sites.find(d=>d.owner==="Lindon"),unhurried:()=>true})[0];assert.deepEqual([y?.request,y?.b],["alliance","Rhûn"],"the largest of its side");assert.ok(y.circumstances.includes("distant-war"));
 // The same for the other side.
 const z=talk(on(A,M,"Greenwood","allied"))[0];assert.deepEqual([z?.request,z?.b,z?.opponent],["join-war","Greenwood",M]);
 // An ally with a hard war of its own is left alone.
 const busy=on(M,"Lindon","Khand","allied");assert.notEqual(talk(state(busy,{relations:[...busy.state.relations,{a:"Khand",b:"Greenwood",kind:"hostile"}]}))[0]?.b,"Khand")});
// Settlements in other hands, as a capture leaves them (test fixture, never saved).
const take=(w,which,owner)=>{const hs=new Set(w.state.sites.filter(which).map(d=>d.hex));return state(w,{sites:w.state.sites.map(d=>hs.has(d.hex)?{...d,owner,production:0}:d),hexes:w.state.hexes.map(h=>hs.has(h.id)?{...h,owner}:h)})};
const taken=take(on,d=>d.id===site.id,M);
t("a losing faction asks the enemy that took its land for peace, and marches on nobody meanwhile",()=>{
 const l=G.list(taken,names),x=l.find(x=>x.kind==="talk");assert.deepEqual([x.request,x.b],["truce",M]);assert.match(x.why,/has lost \d+% of its land/);assert.deepEqual(x.circumstances,["fair-offer"]);assert.ok(!l.some(x=>x.kind==="offensive"));
 const a=dice(6,6,()=>G.approve(taken,x,names));assert.equal(D.political(a.next.state,A,M),"neutral");assert.ok(!a.next.state.permissions.some(p=>p.actor===M&&p.owner===A&&p.transit))});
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
// Courting peoples that take no side, in campaigns with the peace terms.
const terms=E.order(base,{kind:"peace-terms",policy:"good-and-evil-2026-12-24",enabled:true,evidence:"test"}),relate=(w,a,b,relation)=>E.order(w,{kind:"relation",a,b,relation,evidence:"test"}),
 court=(w,f,extra={})=>V.build(w,f,{foes:[],names,guard:()=>0,...extra})[0],feed=(w,b,by)=>state(w,{permissions:[...w.state.permissions,{actor:by,owner:b,transit:true,supply:true}]}),keep=(w,...fs)=>state(w,{factions:w.state.factions.filter(f=>fs.includes(f))});
t("a people at war courts the most valuable neutral in reach, and more so one that feeds the enemy; nobody does in older campaigns",()=>{
 const f="Lindon",only=keep(terms,f,M,"Native Eriador Men","Blue Mountains Dwarves");assert.equal(court(keep(base,f,M,"Native Eriador Men"),f),undefined);
 const x=court(only,f);assert.deepEqual([x.request,x.b,x.court],["alliance","Native Eriador Men",true]);assert.ok(!/draws food/.test(x.why));
 assert.match(court(feed(only,"Native Eriador Men",M),f).why,/Mordor draws food from their land today/);
 // Of two peoples alike in reach, the one the enemy feeds on comes first, although its land yields somewhat less.
 const sites=terms.state.sites.map(d=>["Native Eriador Men","Blue Mountains Dwarves"].includes(d.owner)?{...d,production:0}:d),one=sites.find(d=>d.owner==="Native Eriador Men"),two=sites.find(d=>d.owner==="Blue Mountains Dwarves"),
  pair=state(only,{sites:sites.map(d=>d===one?{...d,hex:two.hex,production:1000}:d===two?{...d,production:800}:d)});
 assert.equal(court(pair,f).b,"Native Eriador Men");assert.equal(court(feed(pair,"Blue Mountains Dwarves",M),f).b,"Blue Mountains Dwarves")});
t("Sauron's side asks a people of the other side for food, the good side asks nothing of his, and nobody courts a friend of the enemy",()=>{
 const w=keep(terms,M,A,"Northmen"),x=court(w,M);assert.deepEqual([x?.request,x?.b],["supply","Northmen"]);assert.match(x.why,/no need to conquer/);
 const yes=G.approve(G.hand(terms,M,true),x,names,"agreement").next;assert.ok(yes.state.permissions.find(p=>p.actor===M&&p.owner==="Northmen").supply);assert.equal(court(keep(feed(terms,"Northmen",M),M,A,"Northmen"),M),undefined);
 assert.equal(court(keep(relate(terms,"Northmen",A,"allied"),M,A,"Northmen"),M),undefined);assert.equal(court(keep(terms,"Greenwood",M,"Khand"),"Greenwood"),undefined)});
t("an ally already called into the war is asked against whoever holds the shared target",()=>{
 const K="Khand",call=(w,opponent)=>{const e={kind:"diplomacy",action:"negotiate",evidence:"test",a:M,b:K,request:"join-war",opponent,coercion:false,circumstances:[],method:"direct",dice:null,direct:"agreement",acceptCounteroffer:true,terms:"test",level:0,expires:null,changedCircumstance:""};e.result=D.preview(w.state,e);return E.order(w,e)};
 const w=call(relate(terms,M,K,"allied"),"Khazad-dûm"),age=w=>state(w,{events:w.state.events.map(e=>e.kind==="diplomacy"?{...e,turn:-9}:e)}),old=age(w),aim={leader:M,hex:site.hex,owner:A},x=court(old,M,{aim:f=>f===M?aim:null,unhurried:f=>f===K});
 assert.deepEqual([x?.request,x?.b,x?.opponent],["join-war",K,A]);assert.match(x.why,/has already joined this war/);
 assert.notEqual(court(age(relate(w,K,A,"hostile")),M,{aim:f=>f===M?aim:null,unhurried:f=>f===K})?.request,"join-war")});
console.log(n+" suggested-diplomacy checks passed");

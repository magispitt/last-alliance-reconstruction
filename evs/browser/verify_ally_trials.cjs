"use strict";
// Trial rules for allies (off unless switched on): a town an enemy takes alarms the whole side of those who lost it, and
// a helper is weighed by its soldiers as well as its food. The same for every people and both starts.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");const root={};
for(const n of ["runtime.js","engine-tactical.js","engine-campaign.js","data-ledger.js","data-opening.js","data-geography.js","data-map.js","data-hydro.js","data-prices.js","map_model.js","strategic_orders.js","diplomacy_ui.js","campaign_command.js","logistics.js","campaign_play.js","suggest_diplomacy.js","suggest.js","report_text.js"])new Function("globalThis",fs.readFileSync(path.join(__dirname,n),"utf8"))(root);
const E=root.EVS,L=root.EVSLogistics,G=root.EVSSuggest,D=E.module("./diplomacy.cjs"),names={army:id=>id,place:h=>h},note={evidence:"ally trials",reason:"ally trials"};
let n=0;const t=(name,f)=>{f();n++;console.log("PASS "+name)};
const open=id=>E.order(L.configure(E.open(id),{enabled:true,build:true}),{kind:"supply-trains",policy:"supply-trains-2026-12-20",rangeKm:100,lossPermillePer100km:100,haulage:true,enemyLand:true,...note});
const rules=(w,lostTowns,soldiers)=>E.order(w,{kind:"ally-trials",policy:"ally-trials-2026-12-27",lostTowns,soldiers,...note});
const talks=w=>G.list(G.hand(w,G.offered(w),true),names).filter(x=>x.kind==="talk"),odds=x=>Math.round(100*(x.chance.yes+x.chance.limited));
// An army of one people takes a town of another without a fight and goes back where it came from.
function take(w,foe,victim){
 const s=w.state,towns=s.sites.filter(d=>d.owner===victim&&d.production>0&&!s.groups.some(g=>g.hex===d.hex&&g.owner!==victim)).sort((a,b)=>a.fort-b.fort),town=towns[0],g=s.groups.find(g=>g.owner===foe),home=s.sites.find(d=>d.owner===victim&&d.hex!==town.hex).hex,put=(w,f)=>({...w,state:{...w.state,groups:w.state.groups.map(f)}});
 w=E.order(put(w,x=>x.id===g.id?{...x,hex:town.hex}:x.hex===town.hex?{...x,hex:home}:x),{kind:"capture-site",group:g.id,site:town.id,...note});return {town,w:put(w,x=>x.id===g.id?{...x,hex:g.hex}:x)}}
const war=(w,a,b)=>E.order(w,{kind:"relation",a,b,relation:"hostile",...note});
let la=open("la3429-v1");for(const f of ["Arnor","Men of the Mountains"])la=war(la,f,"Mordor"); // Gondor's own allies are in the war already
t("in 3429 the fall of a town of Gondor makes the Elves a people to ask, at better odds, only where the rule is on",()=>{
 const off=take(la,"Mordor","Gondor"),on=take(rules(la,true,false),"Mordor","Gondor");
 for(const f of ["Lindon","Imladris","Greenwood","Lórinand"]){assert.ok(D.alarmed(on.w.state,f,"Mordor"),f);assert.ok(!D.alarmed(off.w.state,f,"Mordor"))}
 for(const f of ["Rhûn","Khand"])assert.ok(!D.alarmed(on.w.state,f,"Mordor"),f);
 assert.ok(!D.alarmed(rules(la,true,false).state,"Lindon","Mordor"),"nothing is lost yet");
 const ask=talks(on.w).find(x=>x.faction==="Gondor"),before=talks(off.w).find(x=>x.faction==="Gondor");
 assert.equal(ask.b,"Imladris");assert.equal(odds(ask),72);assert.ok(ask.circumstances.includes("shared-threat"));assert.match(ask.why,/the fall of a town of its side alarms Imladris/);assert.notEqual(before?.b,"Imladris")});
t("in 1693 it works the same way for Sauron's side and for the Elves'",()=>{
 const w=rules(open("p02f-v9"),true,false),a=take(w,"Lindon","Mordor").w.state,b=take(w,"Mordor","Eregion").w.state;
 for(const f of ["Rhûn","Khand","Near Harad"]){assert.ok(D.alarmed(a,f,"Lindon"),f);assert.ok(!D.alarmed(b,f,"Mordor"),f)}
 for(const f of ["Khazad-dûm","Greenwood","Lórinand"]){assert.ok(D.alarmed(b,f,"Mordor"),f);assert.ok(!D.alarmed(a,f,"Lindon"),f)}});
t("a town that falls after a refusal is news to the ally, once; a town won back alarms nobody",()=>{
 let w=rules(la,true,false);w=E.order(w,{kind:"relation",a:"Gondor",b:"Lindon",relation:"allied",...note});
 const e={kind:"diplomacy",action:"negotiate",a:"Gondor",b:"Lindon",request:"join-war",opponent:"Mordor",coercion:false,circumstances:[],method:"direct",dice:null,direct:"refusal",acceptCounteroffer:true,terms:"x",level:0,expires:null,changedCircumstance:"",...note},ask=w=>{const p=D.patience(w.state,"Gondor","Lindon","Mordor"),x={...e,again:{percent:p.percent,threat:p.threat,roll:null}};return E.order(w,{...x,result:D.preview(w.state,x)})};
 w=ask(w);assert.equal(D.patience(w.state,"Gondor","Lindon","Mordor").percent,50);
 const lost=take(w,"Mordor","Gondor");assert.equal(D.patience(lost.w.state,"Gondor","Lindon","Mordor").percent,100);
 assert.equal(D.patience(ask(lost.w).state,"Gondor","Lindon","Mordor").percent,50,"the same town does not count again");
 const back={...lost.w.state,sites:lost.w.state.sites.map(d=>d.id===lost.town.id?{...d,owner:"Gondor"}:d)};assert.ok(!D.alarmed(back,"Lindon","Mordor"))});
t("with soldiers counted, a people with more of them than a hard-pressed one is a helper though it grows less food",()=>{
 const find=w=>talks(w).find(x=>x.faction==="Lindon"&&x.b==="Arnor"&&x.request==="alliance");assert.equal(find(la),undefined);assert.ok(find(rules(la,false,true)),"Lindon offers itself to Arnor")});
t("in 3429, where all soldiers stand in armies, a people still knows whom it is too weak to beat alone",()=>{
 const x=talks(open("la3429-v1")).find(x=>x.faction==="Mordor"&&x.request==="join-war");assert.ok(x,"Mordor calls an ally in")});
t("switched off again, or never on, nothing of the rules is left; a saved campaign replays",()=>{
 assert.equal(la.state.allyTrials,undefined);const on=rules(la,true,true);assert.equal(rules(on,false,false).state.allyTrials,undefined);assert.deepEqual(E.resume(E.save(on)).state.allyTrials,{lostTowns:true,soldiers:true});
 assert.throws(()=>E.order(la,{kind:"ally-trials",policy:"x",lostTowns:true,soldiers:true,...note}),/policy/)});
console.log("PASS ally trials: "+n+" checks");

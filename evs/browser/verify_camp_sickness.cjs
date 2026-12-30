"use strict";
// Camp sickness (trial, off unless ordered, the same rule for both starts): a tenth of the fit soldiers in a crowded camp
// falls ill each month, a tenth of those die, and Elves, Dwarves, small bands, marching armies and armies at home are spared.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");const root={};
for(const n of ["runtime.js","engine-tactical.js","engine-campaign.js","data-ledger.js","data-opening.js","data-geography.js","data-map.js","data-hydro.js","data-prices.js","map_model.js","strategic_orders.js","campaign_command.js","logistics.js","campaign_play.js","report_text.js"])new Function("globalThis",fs.readFileSync(path.join(__dirname,n),"utf8"))(root);
const E=root.EVS,P=root.EVSPlay,L=root.EVSLogistics,S=E.context().S,note={evidence:"trial",reason:"trial"},NEW={kind:"camp-sickness",policy:"camp-sickness-2026-12-28",enabled:true,...note},sum=(a,f)=>a.reduce((n,x)=>n+f(x),0);
let n=0;const t=(name,f)=>{f();n++;console.log("PASS "+name)},end=w=>E.order(w,{kind:"end-month",...note});
const men=(w,id,st)=>{const c=new Map(w.state.roster.cohorts.map(c=>[c.id,c]));return sum(w.state.roster.lots.filter(l=>l.place==="group:"+id&&c.get(l.cohortId).domain==="personnel"&&!["administrative","hero","magic"].includes(c.get(l.cohortId).kind)&&l.status===st),l=>l.quantity)};
const dead=w=>sum(w.state.roster.lots.filter(l=>l.status==="dead"),l=>l.quantity);
// The armies of one people in one town, from the largest gathering down, step out together onto their own open land; then
// the month ends, and from there on they stand in camp. ok: the size of the gathering that is wanted.
function camp(w,f,ok){const s=w.state,at=new Map();for(const g of s.groups)if(g.owner===f&&men(w,g.id,"ready"))at.set(g.hex,[...(at.get(g.hex)??[]),g.id]);
 for(const [hex,ids] of [...at].filter(([,ids])=>ok(sum(ids,id=>men(w,id,"ready")))).sort((a,b)=>b[1].length-a[1].length)){const [q,r]=hex.split(",").map(Number);
  for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1],[1,-1],[-1,1]]){const h=(q+a)+","+(r+b);if(s.sites.some(d=>d.hex===h)||s.hexes.find(x=>x.id===h)?.owner!==f)continue;try{return [ids,ids.reduce((x,id)=>E.order(x,{kind:"march",group:id,path:[h],transportEvidence:"test",...note}),w)]}catch{}}}
 assert.fail("no camp of "+f)}
const all=(w,ids,st)=>sum(ids,id=>men(w,id,st));
for(const [open,f] of [["p02f-v9","Mordor"],["la3429-v2","Rhûn"]])t(open+": a great army in camp loses a tenth to sickness and a hundredth for good, not while it marches and not without the order",()=>{
 const [ids,x]=camp(E.open(open),f,n=>n>=10000),on=end(E.order(x,NEW)),off=end(x);assert.equal(dead(on),0);assert.equal(all(on,ids,"ready"),all(off,ids,"ready"));
 const a=end(on),b=end(off),fit=all(b,ids,"ready");assert.equal(dead(b),0);const down=fit-all(a,ids,"ready");assert.ok(Math.abs(down-fit/10)<=ids.length,down+" of "+fit);assert.ok(Math.abs(dead(a)-fit/100)<=ids.length,dead(a)+" dead of "+fit+" in "+ids.length);assert.equal(all(a,ids,"regrouping")-all(b,ids,"regrouping"),down-dead(a));
 assert.deepEqual(E.resume(E.save(a)).state,a.state)});
t("armies at home, small bands, Elves and Dwarves stay well",()=>{
 const w=E.order(E.open("la3429-v2"),NEW);let h=w;for(let i=0;i<3;i++)h=end(h);assert.equal(dead(h),0);
 for(const [f,ok] of [["Lindon",n=>n>=10000],["Gondor",n=>n>500&&n<9000]]){const [,x]=camp(w,f,ok);assert.equal(dead(end(end(x))),0,f)}
 const D=E.module("./camp_sickness.cjs"),r={sick:100,dead:100},lots=Array.from({length:700},(_,i)=>({id:"l"+i,quantity:7}));
 const many=D.ill(lots,r);assert.equal(sum(many,m=>m.quantity),490);assert.equal(sum(many.filter(m=>m.to==="dead"),m=>m.quantity),49);
 // 4,900 left of 5,000 after hunger took 100: a tenth of 5,000, less the 100. Hunger above a tenth leaves nobody for sickness.
 assert.equal(sum(D.ill(lots,r,100),m=>m.quantity),400);assert.deepEqual(D.ill(lots,r,600),[]);assert.deepEqual(D.ill([],r),[])});
t("an army without food loses to hunger or to sickness, not to both",()=>{
 const HUNGER={kind:"hunger-losses",policy:"hunger-losses-2026-12-28",enabled:true,permille:120,gone:500,...note};
 const [ids,x]=camp(E.open("la3429-v2"),"Rhûn",n=>n>=10000);let h=end(E.order(x,HUNGER)),ready=0;
 // It stands still until its bags are empty and a whole month goes by without food.
 for(let i=0;i<12;i++){const before=all(h,ids,"ready"),a=end(h),b=end(E.order(h,NEW)),lost=before-all(a,ids,"ready"),both=before-all(b,ids,"ready");
  assert.ok(Math.abs(both-Math.max(lost,before/10))<=ids.length*2,i+": "+both+" with sickness, "+lost+" to hunger, of "+before);if(lost>=before*.1){assert.equal(dead(b),dead(a));ready++}h=a;if(ready)break}
 assert.ok(ready,"never without food")});
t("the sick come back after a month with food, so that about a tenth is ill at any time",()=>{
 let w=L.configure(E.open("la3429-v2"),{enabled:true,build:true});w=E.order(w,{kind:"supply-trains",policy:"supply-trains-2026-12-20",rangeKm:100,lossPermillePer100km:100,...note});const [ids,x]=camp(E.order(w,NEW),"Rhûn",n=>n>=15000&&n<50000);w=x;const first=all(w,ids,"ready");
 for(let i=0;i<7;i++)w=P.run(w,{idleMonth:true,allowShort:true,maxMonths:1,others:()=>true}).next;
 const sick=all(w,ids,"regrouping"),fit=all(w,ids,"ready");assert.ok(sick/(sick+fit)>.07&&sick/(sick+fit)<.12,sick+" / "+fit);assert.ok(fit+sick<first&&fit+sick>first*.92,fit+sick+" of "+first)});
t("the switch can be put off again",()=>{const w=E.order(E.order(E.open("p02f-v9"),NEW),{...NEW,enabled:false});assert.equal(w.state.camps,undefined)});
console.log(n+" checks passed: camp sickness");

"use strict";
// Losses to hunger in the field (trial, 2026-12-28; evidence in the project's notes/hunger-losses-evidence.md): an army
// without any food for a month loses 12% of its fit soldiers, half of them for good; without part of it, that part.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");const root={};
for(const n of ["runtime.js","engine-tactical.js","engine-campaign.js","data-ledger.js","data-opening.js","data-geography.js","data-map.js","data-hydro.js","data-prices.js"])new Function("globalThis",fs.readFileSync(path.join(__dirname,n),"utf8"))(root);
const E=root.EVS,S=E.context().S;let n=0;const t=(name,f)=>{f();n++;console.log("PASS "+name)};
const o=(w,e)=>E.order(w,{evidence:"regression",reason:"regression",...e}),sum=(a,f)=>a.reduce((n,x)=>n+f(x),0);
const rule=(w,more={})=>o(w,{kind:"hunger-losses",policy:"hunger-losses-2026-12-28",enabled:true,permille:120,gone:500,...more});
const base=E.open("p02f-v5"),of=(s,g,status,domain="personnel")=>S.groupLots(s,g).filter(l=>l.status===status&&S.cohort(s,l.cohortId).domain===domain),men=(s,g,status,domain)=>sum(of(s,g,status,domain),l=>l.quantity);
// Fixture change (never saved): every bag and store is empty, so armies in a town share what it yields and the others get nothing.
const empty=w=>{const s=w.state,gone=sum(s.sites,d=>d.stock)+sum(s.groups,g=>g.stock);return {...w,state:{...s,sites:s.sites.map(d=>({...d,stock:0})),groups:s.groups.map(g=>({...g,stock:0})),food:{...s.food,initial:s.food.initial-gone}}}};
const month=w=>o(w,{kind:"end-month"}).state;
t("off until ordered, and can be taken back",()=>{assert.equal(base.state.hunger,undefined);const on=rule(base);assert.deepEqual([on.state.hunger.permille,on.state.hunger.gone],[120,500]);
 assert.equal(o(on,{kind:"hunger-losses",policy:"hunger-losses-2026-12-28",enabled:false}).state.hunger,undefined);for(const bad of [{permille:0},{permille:1001},{gone:1001},{policy:"x"}])assert.throws(()=>rule(base,bad))});
const was=empty(base).state,off=month(empty(base)),on=month(empty(rule(base))),ratio=(s,g)=>s.groups.find(x=>x.id===g)?.lastSupply.ratio;
t("without the rule a hungry army loses 2 in 100 at the most, and nobody for good",()=>{let hungry=0;for(const g of was.groups){const r=ratio(off,g.id);if(!r)continue;hungry++;assert.equal(men(off,g.id,"missing"),0);assert.equal(men(was,g.id,"ready")-men(off,g.id,"ready"),Math.floor(men(was,g.id,"ready")*.02*r+1e-9))}assert.ok(hungry>5)});
t("with it an army loses 12 in 100 in a month without food, and that part of it which it went without",()=>{let whole=0,part=0;for(const g of was.groups){const r=ratio(on,g.id),n=men(was,g.id,"ready"),lost=n-men(on,g.id,"ready");assert.equal(r,ratio(off,g.id));if(r===1)whole++;else if(r>0)part++;
  assert.ok(Math.abs(lost-n*.12*r)<=1,g.id+" "+lost+" of "+n+" at "+r)}assert.ok(whole>2&&part>0,whole+" "+part)});
t("half of these are lost for good and the rest scattered; no named hero is lost for good",()=>{let gone=0,all=0;for(const g of was.groups){const m=men(on,g.id,"missing")-men(was,g.id,"missing");gone+=m;all+=m+men(on,g.id,"regrouping")-men(was,g.id,"regrouping");assert.ok(!of(on,g.id,"missing").some(l=>S.cohort(on,l.cohortId).kind==="hero"))}assert.ok(all>1000&&Math.abs(gone/all-.5)<.01,gone+" of "+all)});
t("every kind of soldier in a starving army loses its share",()=>{const g=was.groups.find(g=>ratio(on,g.id)>.5&&of(was,g.id,"ready").filter(l=>l.quantity>20).length>1);assert.ok(g);for(const l of of(was,g.id,"ready")){const left=sum(of(on,g.id,"ready").filter(x=>x.cohortId===l.cohortId),x=>x.quantity),n=sum(of(was,g.id,"ready").filter(x=>x.cohortId===l.cohortId),x=>x.quantity);assert.ok(Math.abs(n-left-n*.12*ratio(on,g.id))<=3)}});
t("fed armies and garrisons lose no more than before",()=>{for(const g of was.groups)if(!ratio(on,g.id))assert.equal(men(on,g.id,"ready"),men(off,g.id,"ready"));for(const d of was.sites){const n=s=>sum(s.roster.lots.filter(l=>l.place==="site:"+d.id&&l.status==="ready"),l=>l.quantity);assert.equal(n(on),n(off))}});
t("an army shut in a besieged fortress loses no more than before",()=>{const hostile=(a,b)=>S.relation(was,a,b)==="hostile";let g,at,d;for(const x of was.groups)if(!at&&men(was,x.id,"ready")>5000){g=x;d=was.sites.filter(d=>d.owner===g.owner&&d.production>0).sort((a,b)=>a.production-b.production)[0];at=d&&was.groups.find(y=>hostile(y.owner,g.owner)&&men(was,y.id,"ready")>1000)}assert.ok(at);
 // The site's own hex, with everybody else who stood there gone to another place of theirs.
 const shut=w=>{const x=empty(w).state,away=x.sites.find(y=>y.owner===g.owner&&y.id!==d.id).hex;return {...w,state:{...x,sites:x.sites.map(y=>y.id===d.id?{...y,fort:1}:y),groups:x.groups.map(y=>y.id===g.id||y.id===at.id?{...y,hex:d.hex}:y.hex===d.hex?{...y,hex:away}:y),sieges:[{id:"z",site:d.id,attacker:at.owner,status:"active",months:0,groups:[g.id,at.id]}]}}};
 const a=month(shut(base)),b=month(shut(rule(base)));assert.ok(ratio(b,g.id)>.1);assert.equal(men(b,g.id,"ready"),men(a,g.id,"ready"));assert.equal(men(b,g.id,"missing"),0);if(ratio(b,at.id))assert.ok(men(b,at.id,"ready")<men(a,at.id,"ready"))});
t("a campaign with the rule saves and loads",()=>{const w=o(rule(base),{kind:"end-month"});assert.deepEqual(E.resume(E.save(w)).state.hunger,w.state.hunger)});
console.log(n+" checks passed");

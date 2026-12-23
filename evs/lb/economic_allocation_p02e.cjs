"use strict";
// A single conserved SP budget, split into physical provisions and
// unconverted local military purchasing power. No purchasing power for capture,
// construction or conditional/delayed sites. All spending is journalled
// by the strategic order that causes it.
const ok=(v,m)=>{if(!v)throw Error(m)},nat=n=>Number.isSafeInteger(n)&&n>=0,sum=(a,f)=>a.reduce((n,x)=>n+f(x),0);
const MODULE=100000,MODULE_PRICE=15000; // recovered v42 campaign.py build_depot
// Captured settlements (Angus 2026-12-22, decision card; the half is a gameplay judgement, not a sourced figure):
// once a journalled "captured-output" order sets it, a settlement held by anyone but its opening owner issues that
// share of its monthly SP as food from the month after its capture. It gives the captor no purchasing power, and
// output that finds no storage is lost. The opening owner's account stays suspended until the settlement is retaken.
// Absent = nothing for a captor, so older saves replay unchanged.
const CAPTURED_POLICY="captured-output-2026-12-22";
const output=(m,a,owner)=>owner===a.owner?a.monthlySP:Math.floor(a.monthlySP*(m.captured?.permille??0)/1000);
function setCaptured(s,permille){
 s.military.captured={policy:CAPTURED_POLICY,permille};
 for(const a of s.military.accounts){const d=s.sites.find(x=>x.id===a.site);if(d.owner===a.owner)continue;d.production=output(s.military,a,d.owner);a.capturedTurn??=s.turn}
}
// Call after the settlement has changed hands.
function capture(s,d){
 const m=s.military,a=m.accounts.find(a=>a.site===d.id);if(!a){d.production=0;return}
 d.production=output(m,a,d.owner);
 if(d.owner===a.owner)delete a.capturedTurn;else if(m.captured)a.capturedTurn=s.turn;
}
const captorIssue=(s,a,d,active)=>s.military.captured&&d&&d.owner!==a.owner&&a.capturedTurn<s.turn&&active(d,d.owner)?Math.min(d.production,d.capacity-d.stock):0;
function create(s){
 const policy=s.genesis.p02e;
 ok(Array.isArray(policy.accounts)&&new Set(policy.accounts.map(a=>a.site)).size===policy.accounts.length,"duplicate issue site");
 return {schema:"EVS-military-sp-v1",lastIssueTurn:0,accounts:policy.accounts.map(a=>{
  const d=s.sites.find(x=>x.id===a.site);
  ok(d&&d.owner===a.owner&&d.production===a.monthlySP&&nat(a.monthlySP)&&nat(a.firstIssueDebitSP)&&a.firstIssueDebitSP<=a.monthlySP,"invalid military allocation "+a.site);
  return {...a,issuedSP:0,convertedSP:0,constructionSP:0,purchaseSP:0,balanceSP:0,suspendedSP:0};
 })};
}
function issue(s,active){
 const m=s.military;ok(m.lastIssueTurn===s.turn,"duplicate/early military issue");
 for(const a of m.accounts){
  const d=s.sites.find(x=>x.id===a.site),eligible=d?.owner===a.owner&&active(d,a.owner);
  if(!eligible){
   a.suspendedSP+=a.monthlySP;const n=captorIssue(s,a,d,active);
   if(n){a.capturedSP=(a.capturedSP??0)+n;d.stock+=n;s.food.produced+=n}
   continue;
  }
  a.issuedSP+=a.monthlySP;a.balanceSP+=a.monthlySP;
  const charge=a.firstIssueDebitSP-a.purchaseSP;ok(charge<=a.balanceSP,"unfunded approved purchase");
  a.purchaseSP+=charge;a.balanceSP-=charge;
  const n=Math.min(a.balanceSP,d.capacity-d.stock);
  a.balanceSP-=n;a.convertedSP+=n;d.stock+=n;s.food.produced+=n;
 }
 m.lastIssueTurn=s.turn+1;
}
// The provisions issue() would convert this month, without changing anything: monthly SP plus
// previously saved balance, less any approved purchase still owed, up to free storage.
function forecast(s,active){
 const out=new Map();
 for(const a of s.military.accounts){
  const d=s.sites.find(x=>x.id===a.site);
  if(!(d?.owner===a.owner&&active(d,a.owner))){const n=captorIssue(s,a,d,active);if(n)out.set(d.id,n);continue}
  const balance=a.balanceSP+a.monthlySP-(a.firstIssueDebitSP-a.purchaseSP);
  out.set(d.id,(out.get(d.id)??0)+Math.max(0,Math.min(balance,d.capacity-d.stock)));
 }
 return out;
}
function constructionCost(capacity){return MODULE_PRICE*Math.ceil(capacity/MODULE)}
function payConstruction(s,owner,capacity,active){
 const price=constructionCost(capacity),a=s.military.accounts.filter(x=>x.owner===owner&&active(s.sites.find(d=>d.id===x.site),owner));
 ok(nat(price)&&price>0&&sum(a,x=>x.balanceSP)>=price,"insufficient unconverted military SP for paid depot construction ("+price+" SP)");
 let need=price;for(const x of a){const n=Math.min(need,x.balanceSP);x.balanceSP-=n;x.constructionSP+=n;need-=n;if(!need)break}
}
function validate(s){
 const m=s.military,p=s.genesis.p02e;
 ok(m?.schema==="EVS-military-sp-v1"&&m.lastIssueTurn===s.turn&&m.accounts.length===p.accounts.length,"invalid military ledger calendar");
 ok(m.captured===undefined||m.captured.policy===CAPTURED_POLICY&&nat(m.captured.permille)&&m.captured.permille<=1000,"invalid captured settlement output");
 for(let i=0;i<m.accounts.length;i++){
  const a=m.accounts[i],b=p.accounts[i],d=s.sites.find(x=>x.id===a.site);
  ok(a.site===b.site&&a.owner===b.owner&&a.monthlySP===b.monthlySP&&a.firstIssueDebitSP===b.firstIssueDebitSP&&d,"military issue identity changed");
  ok([a.issuedSP,a.convertedSP,a.constructionSP,a.purchaseSP,a.balanceSP,a.suspendedSP].every(nat),"negative/invalid military credit");
  ok(a.issuedSP+a.suspendedSP===s.turn*a.monthlySP&&a.issuedSP===a.convertedSP+a.constructionSP+a.purchaseSP+a.balanceSP&&a.purchaseSP===(a.issuedSP?a.firstIssueDebitSP:0),"military account not conserved "+a.site);
  ok(d.production===output(m,a,d.owner),"captured/foreign production credit");
  ok((a.capturedSP===undefined||nat(a.capturedSP)&&a.capturedSP<=a.suspendedSP)&&(m.captured&&d.owner!==a.owner?nat(a.capturedTurn)&&a.capturedTurn<=s.turn:a.capturedTurn===undefined),"invalid captured settlement record "+a.site);
 }
 ok(sum(m.accounts,a=>a.convertedSP+(a.capturedSP??0))===s.food.produced,"duplicate/unfunded provision issue");
 ok(s.sites.every(d=>m.accounts.some(a=>a.site===d.id)||d.production===0),"unauthorised production");
 return true;
}
module.exports={CAPTURED_POLICY,setCaptured,capture,create,issue,forecast,payConstruction,constructionCost,validate};

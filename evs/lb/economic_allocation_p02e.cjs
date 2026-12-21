"use strict";
// A single conserved SP budget, split into physical provisions and
// unconverted local military purchasing power. No credits for capture,
// construction or conditional/delayed sites. All spending is journalled
// by the strategic order that causes it.
const ok=(v,m)=>{if(!v)throw Error(m)},nat=n=>Number.isSafeInteger(n)&&n>=0,sum=(a,f)=>a.reduce((n,x)=>n+f(x),0);
const MODULE=100000,MODULE_PRICE=15000; // recovered v42 campaign.py build_depot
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
  if(!eligible){a.suspendedSP+=a.monthlySP;continue}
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
  const d=s.sites.find(x=>x.id===a.site);if(!(d?.owner===a.owner&&active(d,a.owner)))continue;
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
 for(let i=0;i<m.accounts.length;i++){
  const a=m.accounts[i],b=p.accounts[i],d=s.sites.find(x=>x.id===a.site);
  ok(a.site===b.site&&a.owner===b.owner&&a.monthlySP===b.monthlySP&&a.firstIssueDebitSP===b.firstIssueDebitSP&&d,"military issue identity changed");
  ok([a.issuedSP,a.convertedSP,a.constructionSP,a.purchaseSP,a.balanceSP,a.suspendedSP].every(nat),"negative/invalid military credit");
  ok(a.issuedSP+a.suspendedSP===s.turn*a.monthlySP&&a.issuedSP===a.convertedSP+a.constructionSP+a.purchaseSP+a.balanceSP&&a.purchaseSP===(a.issuedSP?a.firstIssueDebitSP:0),"military account not conserved "+a.site);
  ok(d.production===(d.owner===a.owner?a.monthlySP:0),"captured/foreign production credit");
 }
 ok(sum(m.accounts,a=>a.convertedSP)===s.food.produced,"duplicate/unfunded provision issue");
 ok(s.sites.every(d=>m.accounts.some(a=>a.site===d.id)||d.production===0),"unauthorised production");
 return true;
}
module.exports={create,issue,forecast,payConstruction,constructionCost,validate};

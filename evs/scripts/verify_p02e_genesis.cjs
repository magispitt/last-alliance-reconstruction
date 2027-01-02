"use strict";
const assert=require("assert/strict"),fs=require("fs"),path=require("path");
const root=path.join(__dirname,".."),source=n=>fs.readFileSync(path.join(root,"reference",n),"utf8");
const ledger=JSON.parse(source("v47a_lb_reconstruction.json")),S=require("../lb/strategic_campaign.cjs"),O=require("../lb/evs_opening_p02e.cjs"),P=require("../lb/tabletop_roster.cjs"),F=require("../lb/economic_allocation_p02e.cjs");
const refs=P.references({SBG:source("v46b_sbg_points_by_model.csv"),WotR:source("v46a_wotr_points_by_profile.csv"),SBGIndependent:source("v46b_sbg_independent_points.csv"),WotRIndependent:source("v46a_wotr_independent_points.csv")});
const input=JSON.parse(source("p02e_genesis_input.json")),sum=(xs,f)=>xs.reduce((n,x)=>n+f(x),0);
function apply(s,kind,fields={}){return S.apply(s,ledger,refs,{id:"p02e-test-"+s.events.length,turn:s.turn,kind,reason:"P02E verification",...fields})}
let s=O.opening(ledger,refs,source);assert.deepEqual(s,O.opening(ledger,refs,source));assert(S.validate(s));
assert.equal(s.groups.length,142);assert.equal(s.military.accounts.length,101);assert.equal(s.food.initial,154473840);
assert.equal(sum(s.sites,d=>d.stock),77238360);assert.equal(sum(s.groups,g=>g.stock),77235480);
const co=new Map(s.roster.cohorts.map(c=>[c.id,c])),active=s.roster.lots.filter(l=>l.status==="ready");
assert.equal(sum(active.filter(l=>co.get(l.cohortId).domain==="personnel"),l=>l.quantity),1041952);
assert.equal(sum(active.filter(l=>co.get(l.cohortId).domain==="creature"),l=>l.quantity),122677);
assert.equal(sum(active.filter(l=>co.get(l.cohortId).domain==="hardware"),l=>l.quantity),1623);
assert(active.every(l=>!co.get(l.cohortId).conditional&&!(s.genesis.releaseTurn[l.owner]>0)));
assert.equal(sum(s.groups,g=>S.demand(s,g))*30+sum(input.fixed,x=>sum(x.parts,([i,n])=>n*2))*30,38619180);
assert.equal(s.rules.edgeFreight,100000);assert.deepEqual(s.permissions,require("../lb/evs_opening_v64a.cjs").make(ledger,source).options.permissions);
assert.equal(sum(s.military.accounts,a=>a.monthlySP),171111636);
assert.equal(sum(s.military.accounts,a=>a.balanceSP),0);
console.log("PASS deterministic genesis: all 142 legally sized formations, 101 funded depots, 1,041,952 active personnel, 122,677 active creatures (24 fixed), 1,623 hardware, exact revised stock and no rights/early relief");
const opening=s; const d0=opening.sites.find(d=>d.id==="home-27"),d1=opening.sites.find(d=>d.id==="p02c-133,13"),path0=S.route(opening,d0.owner,d0.hex,d1.hex,{freight:true}).path;let freight=apply(opening,"freight",{from:d0.id,to:d1.id,path:path0,quantity:100000});assert.equal(freight.sites.find(d=>d.id===d0.id).stock,d0.stock-100000);assert.equal(freight.sites.find(d=>d.id===d1.id).stock,d1.stock+100000);assert.throws(()=>apply(freight,"freight",{from:d0.id,to:d1.id,path:path0,quantity:1}),/shared edge freight capacity/);assert.equal(freight.food.initial,opening.food.initial);assert.deepEqual(S.replay(ledger,refs,freight),freight);console.log("PASS actual Mordor freight, exact physical transfer, shared 100,000 SP cap and replay");const kh=s.military.accounts.find(a=>a.firstIssueDebitSP);assert.equal(kh.firstIssueDebitSP,1690560);assert.equal(F.constructionCost(100001),30000);
let move;
for(const g of s.groups){let h=s.hexes.find(h=>h.id===g.hex),target=s.hexes.find(t=>t.owner===g.owner&&S.dist(t,h)===1&&!s.sites.some(d=>d.hex===t.id)&&!s.groups.some(a=>a.hex===t.id)&&(()=>{try{return S.edge(s,h.id,t.id)<=s.rules.movement}catch{return false}})());if(target){move={g,target};break}}
assert(move);
let m=apply(s,"march",{group:move.g.id,path:[move.target.id],transportEvidence:"Test compatible transport"});assert.throws(()=>apply(m,"depot",{group:move.g.id,site:"p02e-test-depot",capacity:100000,evidence:"test"}),/insufficient unconverted military SP/);
assert.equal(m.food.initial,opening.food.initial);
s=apply(s,"end-month");assert.equal(s.turn,1);assert.equal(s.food.consumed,38619180);assert.equal(s.military.accounts.find(a=>a.firstIssueDebitSP).purchaseSP,1690560);assert(s.groups.every(g=>g.lastSupply.deficit===0));assert(s.sites.every(d=>d.lastSupply.deficit===0));
const first=s.military.accounts.reduce((a,x)=>a+x.balanceSP,0);assert.equal(first,0);
s=apply(s,"end-month");assert.equal(s.turn,2);assert.equal(s.food.consumed,2*38619180);assert.equal(s.military.accounts.find(a=>a.firstIssueDebitSP).purchaseSP,1690560);assert(s.groups.every(g=>g.lastSupply.deficit===0));
assert.deepEqual(S.replay(ledger,refs,s),s);
console.log("PASS two home monthly turns, exact ration charge, one Khand purchase, finite unconverted credit",first,"after month one; exact replay");
let paid;
for(const g of s.groups){if(sum(s.military.accounts.filter(a=>a.owner===g.owner),a=>a.balanceSP)<15000||!s.sites.some(d=>d.hex===g.hex&&d.stock>=30*S.demand(s,g)))continue;const h=s.hexes.find(h=>h.id===g.hex),target=s.hexes.find(t=>t.owner===g.owner&&S.dist(t,h)===1&&!s.sites.some(d=>d.hex===t.id)&&!s.groups.some(a=>a.hex===t.id)&&(()=>{try{return S.edge(s,h.id,t.id)<=s.rules.movement}catch{return false}})());if(target){paid={g,target};break}}
assert(paid);s=apply(s,"load",{site:s.sites.find(d=>d.hex===paid.g.hex).id,group:paid.g.id,quantity:30*S.demand(s,paid.g)});s=apply(s,"march",{group:paid.g.id,path:[paid.target.id],transportEvidence:"Test compatible transport"});
const before=sum(s.military.accounts,a=>a.balanceSP),stock=s.food.initial+s.food.produced-s.food.consumed-s.food.discarded;
s=apply(s,"depot",{group:paid.g.id,site:"p02e-test-depot",capacity:100000,stock:1000,evidence:"Paid module; test"});
assert.equal(sum(s.military.accounts,a=>a.balanceSP),before-15000);assert.equal(sum(s.military.accounts,a=>a.constructionSP),15000);assert.equal(s.sites.at(-1).production,0);assert.equal(sum(s.sites,d=>d.stock)+sum(s.groups,g=>g.stock),stock);assert.deepEqual(S.replay(ledger,refs,s),s);
assert.throws(()=>apply(s,"draft",{site:"home-17",faction:"Khand",stockId:"free",quantity:1,evidence:"test"}),/paid procurement/);
console.log("PASS pre-issue build rejected; funded own build debits 15,000 SP, no duplicate provisions/production, free draft rejected, exact paid journal replay");
const fixture=process.argv[2];
function browser(dir,modern){const r={};for(const n of ["runtime.js","engine-tactical.js","engine-campaign.js","data-ledger.js","data-geography.js","data-map.js","data-hydro.js","data-prices.js",...(modern?["data-opening.js"]:[])])new Function("globalThis",fs.readFileSync(path.join(dir,n),"utf8"))(r);return r.EVS}
const modern=browser(path.join(root,"browser"),true),nw=modern.open("p02e-v1");assert.deepEqual(nw.state,opening);assert.equal(modern.serialize(modern.resume(modern.serialize(nw))),modern.serialize(nw));
const sha=x=>require("crypto").createHash("sha256").update(x).digest("hex");const legacyNew=modern.open("v81a"),legacyNext=modern.order(legacyNew,{kind:"end-month",reason:"Legacy test"});assert.equal(sha(modern.serialize(legacyNew)),"0d0f16975993418914173d839386cd16f55eb662fdeae260f9654ef52882e999");assert.equal(sha(modern.serialize(legacyNext)),"f012d841b9bf80beea7777a031365b59c3134c088dad48ab7e13b65c94d1bcff");assert.equal(modern.serialize(modern.resume(modern.serialize(legacyNext))),modern.serialize(legacyNext));console.log("PASS pinned old-engine genesis and monthly-save SHA256 and replay");if(fixture){const old=browser(fixture,false),legacy=old.open(),same=modern.open("v81a");assert.equal(modern.serialize(same),old.serialize(legacy));const after=old.order(legacy,{kind:"end-month",reason:"Legacy test"});const saved=old.serialize(after);assert.equal(modern.serialize(modern.resume(saved)),saved);assert.equal(modern.serialize(modern.order(same,{kind:"end-month",reason:"Legacy test"})),saved);console.log("PASS exact v81a legacy opening and old engine monthly save replay, byte-for-byte")}
console.log("PASS P02E browser genesis and round-trip");
// No automatic domestic freight is implied by a stationary end-month. Keep
// the actual local shortfalls as diagnostics, not artificial expansion.
let idle=opening;const diagnostic=[];
for(let i=1;i<=6;i++){
 idle=apply(idle,"end-month");
 const bad=idle.groups.filter(g=>g.lastSupply.deficit),sites=idle.sites.filter(d=>d.lastSupply.deficit);
 diagnostic.push({turn:i,groups:bad.length,sites:sites.length,deficitSP:sum(bad,g=>g.lastSupply.deficit)+sum(sites,d=>d.lastSupply.deficit),unconvertedSP:sum(idle.military.accounts,a=>a.balanceSP),owners:[...new Set(bad.map(g=>g.owner))]});
}
assert.deepEqual(diagnostic.map(x=>x.deficitSP),[0,0,0,0,674420,4492984]);
console.log("PASS explicit stationary no-freight diagnostic",JSON.stringify(diagnostic));





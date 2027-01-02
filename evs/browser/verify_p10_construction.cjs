"use strict";
// Depot construction time (owner-approved 2026-12-20): 40 builders per 100,000-ration module,
// about 30 days on site; more builders build more modules side by side, never one module faster.
// The depot exists only once the work is done, and only days the builder spends on the site count.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
const root={};
for(const n of ["runtime.js","engine-tactical.js","engine-campaign.js","data-ledger.js","data-geography.js","data-map.js","data-hydro.js","data-prices.js","map_model.js","strategic_orders.js","campaign_command.js","logistics.js","campaign_play.js"])new Function("globalThis",fs.readFileSync(path.join(__dirname,n),"utf8"))(root);
const E=root.EVS,L=root.EVSLogistics,P=root.EVSPlay,{S,ledger,C:Player}=E.context();
let n=0;const t=(name,f)=>{f();n++;console.log("PASS "+name)};
const opts={assumption:"Disposable construction-time test",calendarStart:{year:1693,month:3},factions:["Eregion","Mordor"],roster:{baseline:"inactive",assumption:"Explicit synthetic muster",day:0},hexes:[{id:"0,0",q:0,r:0,terrain:"open",owner:"Eregion"},{id:"1,0",q:1,r:0,terrain:"open",owner:"Mordor"},{id:"0,1",q:0,r:1,terrain:"open",owner:"Eregion"}],sites:[{id:"west",hex:"0,0",owner:"Eregion",stock:400000,capacity:400000,production:100000,recruitCap:6000,fort:0},{id:"east",hex:"1,0",owner:"Mordor",stock:200000,capacity:200000,production:100000,recruitCap:3000,fort:0}],relations:[{a:"Eregion",b:"Mordor",kind:"hostile"}]};
let bw=Player.create(S.create(ledger,opts));const go=(kind,x={})=>{bw=E.order(bw,{kind,reason:"Disposable construction diagnostic",...x})};
for(const [f,profile,code,site,group,quantity] of [["Eregion","he","VHI","west","elves",1200],["Mordor","mor","AHI","east","orcs",1600],["Eregion","he","VHI","west","other",200]]){
 const c=bw.state.roster.cohorts.find(c=>c.faction===f&&c.profile===profile&&c.code===code&&c.kind==="ordinary"&&!c.roleStockId),lot=()=>bw.state.roster.lots.find(l=>l.cohortId===c.id&&l.status==="inactive"&&!l.place);
 go("deploy",{site,evidence:"synthetic",moves:[{lotId:lot().id,quantity}]});go("recruit",{site,evidence:"synthetic",moves:[{lotId:bw.state.roster.lots.find(l=>l.cohortId===c.id&&l.place==="site:"+site&&l.status==="inactive").id,quantity}]});go("form",{site,group,capacity:100000,stock:100000,moves:[{lotId:bw.state.roster.lots.find(l=>l.cohortId===c.id&&l.place==="site:"+site&&l.status==="ready").id,quantity}]});
}
go("seal");const local=bw;

t("build time: 30 days per round of modules, 40 builders per module working at once",()=>{
 assert.deepEqual([[39,100000],[40,100000],[200,100000],[40,200000],[80,200000],[4000,1100000],[400,1100000]].map(([p,c])=>L.buildDays(p,c)),[null,30,30,60,30,30,60])});
t("a relay is started, not founded, when its builder arrives; it is founded once the builder has stood 30 days on the site",()=>{
 const network=P.draft(local,{scope:"army:elves",ids:["elves"],target:"0,1",radius:0});assert.ok(!network.issue&&network.next.logistics.projects.some(j=>j.group==="other"));
 let w=network.next,months=[];
 for(let k=0;k<10;k++){const r=P.advance(w);assert.ok(!r.stop||r.spotted?.length,r.stopReason);w=r.next;if(!r.advanced)continue;const job=w.logistics.building?.find(b=>b.hex==="0,1");months.push({turn:w.state.turn,site:w.state.sites.some(d=>d.hex==="0,1"),days:job?.days??null,need:job?.need??null,arrived:w.state.groups.find(g=>g.id==="elves").hex==="0,1"});if(months.at(-1).arrived)break}
 const first=months.findIndex(m=>m.site);assert.ok(first>=1,"no depot in the builder's first month: "+JSON.stringify(months));
 assert.ok(months.slice(0,first).every(m=>m.need===30&&m.days<30),JSON.stringify(months));
 assert.ok(months.at(-1).arrived&&months.at(-1).site);assert.ok(!w.logistics.building?.some(b=>b.hex==="0,1"),"finished work is cleared");
 assert.ok(w.state.groups.every(g=>g.lastSupply?.deficit===0));assert.ok(S.validate(w.state));
 assert.equal(E.serialize(E.resume(E.serialize(w))),E.serialize(w))});
t("only days on the site count, and a formation that stays on a finished site gets its depot at month end",()=>{
 const moved=E.order(L.configure(local,{enabled:true,build:true}),{kind:"march",group:"other",path:["0,1"],reason:"builder to site"}),g=moved.state.groups.find(g=>g.id==="other");
 assert.equal(g.hex,"0,1");const job={hex:"0,1",group:g.id,owner:g.owner,capacity:100000,need:30,days:0,startTurn:moved.state.turn,lastTurn:moved.state.turn,fromDay:g.marchDays};
 const w={...moved,logistics:{...moved.logistics,building:[job]}};
 // On the site from its arrival day: the rest of the month counts; not yet founded.
 const a=E.order(w,{kind:"end-month",reason:"construction month 1"});assert.equal(a.logistics.building[0].days,30-g.marchDays);assert.ok(!a.state.sites.some(d=>d.hex==="0,1"));
 // Recorded for a different hex (builder not on it): no progress.
 const away={...a,logistics:{...a.logistics,building:[{...a.logistics.building[0],hex:"1,0"}]}},b=E.order(away,{kind:"end-month",reason:"away"});assert.equal(b.logistics.building[0].days,30-g.marchDays);
 // Left before any work was done: the site is forgotten, so a long war does not fill up with them.
 const none={...away,logistics:{...away.logistics,building:[{...away.logistics.building[0],days:0}]}};assert.deepEqual(E.order(none,{kind:"end-month",reason:"left"}).logistics.building,[]);
 // Still on the site: the work completes and the depot is founded at month end with no order running.
 const c=E.order(a,{kind:"end-month",reason:"construction month 2"});assert.ok(c.state.sites.some(d=>d.hex==="0,1"&&d.id.startsWith("relay-")));assert.ok(!(c.logistics.building??[]).length)});
console.log(n+" construction-time checks passed");

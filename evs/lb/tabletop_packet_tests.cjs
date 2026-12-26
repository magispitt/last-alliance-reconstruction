"use strict";
// Focused tests for tabletop setup packets (roadmap P14). Synthetic manifests/rosters in the exact
// shapes produced by battle_components.build and tabletop_roster.pack; no historical figures.
const assert=require("node:assert/strict"),T=require("./tabletop_packet.cjs");
const comp=(id,side,profile,quantity,extra={})=>({id,side,profile,quantity,faction:side?"Mordor":"Eregion",kind:"ordinary",domain:"personnel",scope:"main",...extra});
const line=(id,side,profile,items,points,dims,ref=true)=>({id,side,profile,items,options:null,reference:ref?{table:"t",line:id}:null,points,pointScope:ref?"reference valuation":"manual/unpriced",dimensions:{personnel:0,creature:0,hardware:0,nonfield:0,...dims},members:[]});
function fixture(system="SBG",big=false){
 const n=big?100000:1200;
 const manifest={battleId:"b1",day:40,location:"76,19",scopes:[{id:"main",system}],components:[comp("c-hero",0,"Elf captain",1),comp("c-war",0,"Elf warrior",n),comp("c-cav",0,"Elf rider",60),comp("c-mnt",0,"Horse",60,{kind:"pairedMount",domain:"creature"}),comp("c-orc",1,"Orc warrior",5000),comp("c-tr",1,"Cave troll",3,{domain:"creature"}),comp("c-wolf",1,"Warg",7,{domain:"creature"}),comp("c-left",0,"Elf warrior",13)]};
 const lines=[line("l1",0,"Elf captain",1,80,{personnel:1}),line("l2",0,"Elf warrior",n,8,{personnel:n}),line("l3",0,"Elf rider",60,15*60,{personnel:60,creature:60}),line("l4",1,"Orc warrior",5000,5*5000,{personnel:5000}),line("l5",1,"Cave troll",3,85*3,{creature:3}),line("l6",1,"Warg pack (manual)",7,null,{creature:7},false)];
 lines[1].points=8*n;
 return {manifest,roster:{schema:"EVS-tabletop-roster-v1",battleId:"b1",scope:"main",system,lines,residuals:[{componentId:"c-left",quantity:13}],points:[],notes:["roster note"]}};
}
let n=0;const t=(name,f)=>{f();n++;console.log("ok "+name)};

t("1:1 packet keeps every campaign item and point",()=>{const {manifest,roster}=fixture();const p=T.tabletop(manifest,roster,{scale:1});
 assert.equal(p.sides[0].totals.tableItems,1261);assert.equal(p.sides[0].totals.tablePoints,80+9600+900);assert.equal(p.sides[1].totals.tableItems,5010);assert.equal(p.sides[1].totals.unpricedLines,1);
 assert.equal(p.sides[0].totals.residualTroops,13);assert.match(p.sides[0].residuals[0].reason,/referee/)});
t("scaling keeps lone heroes and engines and conserves the scaled total",()=>{const {manifest,roster}=fixture();const p=T.tabletop(manifest,roster,{scale:100});
 const s0=p.sides[0].lines,s1=p.sides[1].lines;assert.equal(s0.find(l=>l.profile==="Elf captain").tableItems,1);assert.equal(s1.find(l=>l.profile==="Cave troll").tableItems,1);
 assert.equal(s0.find(l=>l.profile==="Elf warrior").tableItems,12);assert.equal(s1.find(l=>l.profile==="Orc warrior").tableItems,50);
 assert.equal(p.sides[0].totals.campaignItems,1261,"campaign counts unchanged")});
t("without keep-every-profile, sub-scale lines can drop to zero but rounding stays fair",()=>{const {manifest,roster}=fixture();const p=T.tabletop(manifest,roster,{scale:100,keepEveryProfile:false});
 assert.equal(p.sides[0].lines.find(l=>l.profile==="Elf captain").tableItems,0);assert.equal(p.sides[0].totals.tableItems,Math.round(1261/100))});
t("largest remainder distributes seats by fractional share",()=>{assert.deepEqual(T.apportion([{items:150},{items:149},{items:1}],100,false),[2,1,0]);assert.deepEqual(T.apportion([{items:150},{items:149},{items:1}],100,true),[2,1,1])});
t("an impossible points target is reported, never labelled as fitting",()=>{const {manifest,roster}=fixture();const p=T.tabletop(manifest,roster,{targetPoints:1}),max=Math.max(...p.sides.map(x=>x.totals.tablePoints));if(!(max>1&&p.targetFits===false&&p.targetOverage===max-1&&!T.html(p).includes("fits 1 pts")&&T.html(p).includes("cannot fit 1 pts")))throw Error("impossible target not reported")});
t("target points picks one shared scale that fits the larger side",()=>{const {manifest,roster}=fixture();const p=T.tabletop(manifest,roster,{targetPoints:700});
 assert.ok(Math.max(...p.sides.map(s=>s.totals.tablePoints))<=700);const tighter=T.tabletop(manifest,roster,{scale:p.scale-1});assert.ok(Math.max(...tighter.sides.map(s=>s.totals.tablePoints))>700,"smallest fitting scale");
 assert.ok(p.sides[1].totals.tablePoints>p.sides[0].totals.tablePoints,"asymmetry survives scaling")});
t("large armies scale without blowing up",()=>{const {manifest,roster}=fixture("SBG",true);const p=T.tabletop(manifest,roster,{targetPoints:1000});
 assert.ok(p.scale>=500);assert.ok(Math.max(...p.sides.map(s=>s.totals.tablePoints))<=1000);assert.equal(p.sides[0].totals.campaignItems,100061)});
t("WotR packets carry the base-points caveat and company unit",()=>{const {manifest,roster}=fixture("WotR");const p=T.tabletop(manifest,roster,{scale:2});assert.equal(p.unit,"company");assert.ok(p.notes.some(x=>/battlehost/.test(x)))});
t("mounted packages report riders and mounts together",()=>{const {manifest,roster}=fixture();const s=T.tabletop(manifest,roster).sides[0];assert.equal(s.totals.creatures,60);assert.equal(s.totals.personnel,1261)});
t("rejects roster from another battle and bad scale",()=>{const {manifest,roster}=fixture();assert.throws(()=>T.tabletop(manifest,{...roster,battleId:"x"}),/this battle/);assert.throws(()=>T.tabletop(manifest,roster,{scale:0}),/positive/)});
t("HTML and CSV render both sides, sources and residual warnings, escaped",()=>{const {manifest,roster}=fixture();roster.lines[0].profile="Captain <Gil>";const p=T.tabletop(manifest,roster,{scale:10,context:{sides:["Eregion","Mordor"],terrain:"open"}});
 const h=T.html(p);assert.match(h,/Eregion/);assert.match(h,/Mordor/);assert.match(h,/Captain &lt;Gil&gt;/);assert.match(h,/Not on the table/);assert.match(h,/manual \(unpriced\)/);assert.match(h,/Terrain: <b>open/);
 const c=T.csv(p).trim().split("\n");assert.equal(c.length,1+6);assert.match(c[0],/table_items/)});
t("LB packet groups counters by code with generals, reserves and unrepresented troops",()=>{
 const manifest={battleId:"lb1",day:3,location:"1,0",scopes:[{id:"main",system:"LB"}],components:[comp("r1",1,"Orc warrior",40,{scope:"reserve"})],config:{units:[{id:"0:VHI:1",side:0,code:"VHI",zone:2},{id:"0:VHI:2",side:0,code:"VHI",zone:null},{id:"1:AHI:1",side:1,code:"AHI",zone:17}],generals:[{id:"g0",side:0,code:"HC"}]},
  ordinaryAllocation:{M:200,membership:{"0:VHI:1":{capacity:400},"0:VHI:2":{capacity:400},"1:AHI:1":{capacity:600}},audit:[{side:1,code:"AHI",committed:700,unrepresented:100}],notes:["alloc note"]}};
 const p=T.packet(manifest,null);assert.equal(p.system,"LB");assert.deepEqual(p.sides[0].counters[0],{code:"VHI",counters:2,personnel:800,placed:1,ids:["0:VHI:1","0:VHI:2"]});
 assert.equal(p.sides[0].generals.length,1);assert.equal(p.sides[1].totals.unrepresented,100);assert.equal(p.sides[1].reserves[0].quantity,40);
 const h=T.html(p);assert.match(h,/M = 200/);assert.match(h,/Not on the board/);assert.match(T.csv(p),/VHI,2,800,1/)});
console.log(n+" tabletop packet tests passed");

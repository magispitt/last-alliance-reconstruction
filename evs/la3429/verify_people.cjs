"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),{baseline,proposal,sp,SCALE}=require("./build_people.cjs");
const p=JSON.parse(fs.readFileSync(path.join(__dirname,"people.json"))),b=baseline(),U=n=>Math.round(n*SCALE),keys=["low","middle","high"];
assert.deepEqual(p,proposal(b),"generated artifact differs");
const marks=new Set(["source","derived","guess"]);
function mark(obj){assert(marks.has(obj.mark));assert(obj.source&&obj.reason)}
for(const e of Object.values(p.evidence))mark(e);
const hexes=new Set(), ids=new Set(p.regions.map(r=>r.id));
for(const r of p.regions){mark(r);mark(r.baseline);assert(marks.has(r.mapMark));assert(r.mapReason);assert.equal(r.hexes.length,r.hexCount);for(const h of r.hexes){assert(!hexes.has(h),"duplicate hex "+h);hexes.add(h)}const base=b.regions.find(x=>x.id===r.id);assert.deepEqual(r.hexes,base.hexes);assert.deepEqual(r.baseline,base.baseline);if(r.ethnicity)mark(r.ethnicity)}
assert.equal(hexes.size,b.totals.hexes);assert.equal(p.peoples.reduce((n,x)=>n+x.hexCount,0),hexes.size);
for(const f of ["residents","outputTgve"]){assert.equal(p.regions.reduce((n,r)=>n+U(r.baseline[f]),0),U(b.totals[f]));assert.equal(p.peoples.reduce((n,r)=>n+U(r.baseline[f]),0),U(b.totals[f]))}
mark(p.proposalTotals);mark(p.totals);
for(const k of keys){
 const balances=new Map(p.regions.map(r=>[r.id,U(r.baseline.residents)]));let external=0;
 for(const e of p.demographicLedgers[k]){mark(e);assert(Number.isSafeInteger(e.residentsMicro)&&e.residentsMicro>0);assert(e.from!==e.to);for(const v of [e.from,e.to])assert(v===null||ids.has(v));if(e.from!==null){balances.set(e.from,balances.get(e.from)-e.residentsMicro);assert(balances.get(e.from)>=0,"flow overdraw")}else external+=e.residentsMicro;if(e.to!==null)balances.set(e.to,balances.get(e.to)+e.residentsMicro);else external-=e.residentsMicro}
 let totP=0,totV=0;
 for(const r of p.regions){
  const val=r.scenarioValues[k],n=U(val.residents),v=U(val.outputTgve),baseN=U(r.baseline.residents),baseV=U(r.baseline.outputTgve);
  assert.equal(n,balances.get(r.id));assert.equal(v,Number((BigInt(baseV)*BigInt(n)+BigInt(baseN)/2n)/BigInt(baseN)));assert.equal(val.monthlySupplyPoints,sp(v).monthly);assert.equal(val.yearlySupplyPoints,sp(v).yearly);totP+=n;totV+=v;
 }
 const sumRegions=new Set();
 for(const f of p.peoples){mark(f);mark(f.baseline);const regions=f.regions.map(id=>{assert(!sumRegions.has(id));sumRegions.add(id);const r=p.regions.find(x=>x.id===id);assert.equal(r.people,f.people);return r});for(const field of ["residents","outputTgve"])assert.equal(U(f.scenarioValues[k][field]),regions.reduce((n,r)=>n+U(r.scenarioValues[k][field]),0));assert.equal(f.scenarioValues[k].monthlySupplyPoints,sp(U(f.scenarioValues[k].outputTgve)).monthly)}
 assert.equal(sumRegions.size,p.regions.length);assert.equal(totP,U(b.totals.residents)+external);assert.equal(totP,p.peoples.reduce((n,f)=>n+U(f.scenarioValues[k].residents),0));assert.equal(totV,p.peoples.reduce((n,f)=>n+U(f.scenarioValues[k].outputTgve),0));assert.equal(totP,U(p.proposalTotals.scenarioValues[k].residents));assert.equal(totV,U(p.proposalTotals.scenarioValues[k].outputTgve));
 console.log(k,"population",totP/SCALE,"external balance",external/SCALE,"tGVE",totV/SCALE);
}
for(const r of [...p.regions,...p.peoples,p.proposalTotals])for(const field of ["residents","outputTgve","monthlySupplyPoints","yearlySupplyPoints"]){const vals=keys.map(k=>r.scenarioValues[k][field]);assert.deepEqual(r[field],{low:Math.min(...vals),middle:vals[1],high:Math.max(...vals)})}
const im=p.regions.find(r=>r.id==="imladris");
for(const k of keys)assert.equal(U(im.ethnicity.elves[k])+U(im.ethnicity.men[k]),U(im.residents[k]));
console.log("PASS: exact baseline and three balanced scenarios; 26,053 unique map hexes; all regions, peoples, output, SP and evidence marks.");
const sizes=require("./build_sizes.cjs");assert.equal(fs.readFileSync(sizes.FILE,"utf8"),sizes.text(),"army_sizes.json is out of date");
for(const r of sizes.build(p).peoples)assert(r.soldiers.middle>0&&r.reason,r.people);

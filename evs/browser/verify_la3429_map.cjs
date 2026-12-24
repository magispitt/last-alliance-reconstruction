"use strict";
// The draft political map of 3429: every land hex has a holder, the file matches its script, and known places are on the right side.
const assert=require("node:assert/strict"),fs=require("node:fs"),{execFileSync}=require("node:child_process"),path=require("node:path");
const script=path.join(__dirname,"../scripts/la3429_map.cjs"),L=require(script);let n=0;const t=(name,f)=>{f();n++;console.log("PASS "+name)};
const data=JSON.parse(fs.readFileSync(L.FILE,"utf8")),land=L.hexes(data),at=new Map(land.map(h=>[h.q+","+h.r,h])),map=L.read("v63a_recovered_map.json");
t("the file is what the script makes",()=>{execFileSync(process.execPath,[script,"--check"])});
t("no land is unclaimed",()=>{
 const side=[[1,0],[0,1],[-1,1],[-1,0],[0,-1],[1,-1]];
 for(const [q,r,,ter] of map.cells){const name=map.terrains[ter];if(["water","outside"].includes(name)||at.has(q+","+r))continue;
  assert.equal(name,"review",q+","+r);assert.ok(side.every(([a,b])=>!at.has((q+a)+","+(r+b))),"unsurveyed hex beside land "+q+","+r)}
 for(const h of land)assert.ok(data.peoples[h.holder],h.holder);assert.equal(new Set(land.map(h=>h.region)).size,data.regions.length);
 for(const x of data.sourcedBorders.flat())assert.ok(data.regions.some(y=>y.id===x),x)});
t("places are held by the right people",()=>{
 const want={"59,3":"Arnor","36,23":"Arnor","30,26":"Lindon","15,31":"Lindon","91,-5":"Imladris","76,19":"Dunlendings","88,10":"Khazad-dûm","98,-29":"Mountain Orcs","37,43":"Men of Eryn Vorn","46,44":"Arnor","63,25":"Arnor","82,24":"Gondor","126,21":"Gondor","122,23":"Gondor","119,26":"Gondor","113,38":"Gondor","91,34":"Men of the Mountains","116,24":"Drúedain","65,44":"Drúedain","100,4":"Lórinand","115,-4":"Lórinand","121,-29":"Greenwood","136,12":"Mordor","126,12":"Mordor","128,19":"Mordor","104,85":"Umbar","117,55":"Harondor Men","150,-50":"Iron Hills","136,-41":"Iron Hills","135,-40":"Greenwood"};
 const wrong=Object.entries(want).filter(([k,v])=>at.get(k)?.holder!==v).map(([k,v])=>k+" is "+at.get(k)?.holder+", not "+v);assert.deepEqual(wrong,[])});
t("a choice changes its own region and nothing else",()=>{
 for(const [k,c] of Object.entries(data.choices)){assert.equal(data.regions.find(x=>x.id===c.region).holder,c.holders[0]);
  const other=L.hexes(data,{[k]:c.holders[1]});other.forEach((h,i)=>assert.equal(h.holder,h.region===c.region?c.holders[1]:land[i].holder))}
 assert.throws(()=>L.hexes(data,{harondor:"Mordor"}),/Unknown choice/)});
console.log(n+" draft 3429 map checks passed");

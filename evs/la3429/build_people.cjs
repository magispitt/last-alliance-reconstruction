"use strict";
// LA1: territorial accounting, not a census of the holder's ethnicity or a playable opening.
// The map's PR #188 is a separate lane. When not merged, LA3429_MAP_ROOT must point
// to a checkout of claude/project-thread-tfucfs (audited eb2000b).
const fs=require("node:fs"),path=require("node:path"),zlib=require("node:zlib"),crypto=require("node:crypto"),assert=require("node:assert/strict");
const evs=path.resolve(__dirname,".."),regFile=path.join(evs,"runs/p01r/reconciled/cohort-hex-register.csv.gz");
const mapRoot=process.env.LA3429_MAP_ROOT?path.resolve(process.env.LA3429_MAP_ROOT,"evs"):evs;
const mapPath=path.join(mapRoot,"reference/la3429_political_map.json"),helper=path.join(mapRoot,"scripts/la3429_map.cjs");
const SCALE=1000000;
function micro(s){assert(/^\d+(\.\d{1,6})?$/.test(s),s);const [a,b=""]=s.split(".");return Number(a)*SCALE+Number(b.padEnd(6,"0"))}
const unit=n=>n/SCALE,sha=f=>crypto.createHash("sha256").update(fs.readFileSync(f)).digest("hex");
function csv(line){const a=[];let v="",q=false;for(let i=0;i<line.length;i++){const ch=line[i];if(ch==='"'){if(q&&line[i+1]==='"'){v+='"';i++}else q=!q}else if(ch===","&&!q){a.push(v);v=""}else v+=ch}assert(!q,"multiline field");a.push(v);return a}
function sp(valueMicro){const annual=BigInt(valueMicro)*450n/(17n*1000000n);return {yearly:Number(annual),monthly:Number(annual/12n)}}
const add=(a,p,v)=>{a.p+=p;a.v+=v;assert(Number.isSafeInteger(a.p)&&Number.isSafeInteger(a.v))};
function baseline(){
 const data=JSON.parse(fs.readFileSync(mapPath)),map=require(helper).hexes(data,{harondor:"Harondor Men"});
 const regions=new Map(data.regions.map(r=>[r.id,{id:r.id,name:r.name,people:r.holder,thin:r.thin,mapBasis:r.basis,mapMark:r.basis==="guess"?"guess":"derived",mapReason:r.why,hexes:[],p:0,v:0,sourceGroups:new Map()}]));
 const index=new Map();for(const h of map){const k=h.q+","+h.r,r=regions.get(h.region);assert(r&&r.people===h.holder,h.region);assert(!index.has(k),"duplicate map hex "+k);index.set(k,r);r.hexes.push(k)}
 const lines=zlib.gunzipSync(fs.readFileSync(regFile)).toString("utf8").trimEnd().split(/\r?\n/),head=csv(lines.shift()),ix=k=>{const i=head.indexOf(k);assert(i>=0,k);return i},hi=ix("hex"),pi=ix("population"),vi=ix("value_tgve"),gi=ix("source_group");
 const total={p:0,v:0},registered=new Set();
 for(const line of lines){const a=csv(line),k=a[hi],p=micro(a[pi]),v=micro(a[vi]),r=index.get(k);assert(r,"register hex outside political map "+k);registered.add(k);add(total,p,v);add(r,p,v);let g=r.sourceGroups.get(a[gi]);if(!g){g={p:0,v:0};r.sourceGroups.set(a[gi],g)}add(g,p,v)}
 const source="evs/runs/p01r/reconciled/cohort-hex-register.csv.gz, population/value_tgve; exact sums over the 3429 owner map";
 const out=[...regions.values()].map(({p,v,sourceGroups,...r})=>({...r,hexCount:r.hexes.length,baseline:{residents:unit(p),outputTgve:unit(v),supplyPoints:sp(v),mark:"derived",source,reason:"Territorial sum of all 1693 register cohorts, including withheld/zero-population economic rows; not the 3429 ethnic census.",sourceGroups:[...sourceGroups].sort((a,b)=>a[0].localeCompare(b[0])).map(([group,g])=>({group,residents:unit(g.p),outputTgve:unit(g.v)}))}}));
 const groups=Object.keys(data.peoples).map(people=>{const rr=out.filter(r=>r.people===people),p=rr.reduce((n,r)=>n+Math.round(r.baseline.residents*SCALE),0),v=rr.reduce((n,r)=>n+Math.round(r.baseline.outputTgve*SCALE),0);return {people,regions:rr.map(r=>r.id),hexCount:rr.reduce((n,r)=>n+r.hexCount,0),baseline:{residents:unit(p),outputTgve:unit(v),supplyPoints:sp(v),mark:"derived",source,reason:"Sum of disjoint territorial regions; SP national aggregate before catchment/depot rounding."}}});
 assert.equal(groups.reduce((n,r)=>n+Math.round(r.baseline.residents*SCALE),0),total.p);assert.equal(groups.reduce((n,r)=>n+Math.round(r.baseline.outputTgve*SCALE),0),total.v);
 return {schema:"LA3429-people-v1",date:"March S.A. 3429",status:"DRAFT, territorial 1693 register diagnostic, not adopted",inputs:{registerSHA256:sha(regFile),politicalMapSHA256:sha(mapPath),mapHelperSHA256:sha(helper),harondor:"Harondor Men"},method:{mark:"derived",reason:"Exact micro-unit sums; SP=floor(floor(tGVE*450/17)/12), indicative pooled issue, before separate depot rounding; no new depots or rights.",source:"BRIEF.md §5; P01R approved allocation",rate:0.0225,tgvePerSP:0.00085},totals:{hexes:index.size,registerHexes:registered.size,cohortRows:lines.length,residents:unit(total.p),outputTgve:unit(total.v),mark:"derived",source,reason:"All register rows joined; one mapped region for each land hex."},peoples:groups,regions:out};
}
// The scenario output preserves each destination's own baseline tGVE/person.
function proposal(b=baseline()){
 const plan=require("./population_plan.cjs"),{keys,U}=plan,scenarios=keys.map((_,i)=>plan.scenario(b,i));
 const range=ns=>({low:Math.min(...ns),middle:ns[1],high:Math.max(...ns)});
 const ratio=(x,y,z)=>{assert(y>0,"unresolved zero-population rate");return Number((BigInt(x)*BigInt(z)+BigInt(y)/2n)/BigInt(y))};
 const make=(ps,vs)=>({residents:range(ps.map(unit)),outputTgve:range(vs.map(unit)),monthlySupplyPoints:range(vs.map(v=>sp(v).monthly)),yearlySupplyPoints:range(vs.map(v=>sp(v).yearly)),scenarioValues:Object.fromEntries(keys.map((key,i)=>[key,{residents:unit(ps[i]),outputTgve:unit(vs[i]),monthlySupplyPoints:sp(vs[i]).monthly,yearlySupplyPoints:sp(vs[i]).yearly}]))});
 const regions=b.regions.map(r=>{
  const ps=scenarios.map(s=>s.p.get(r.id)),baseP=U(r.baseline.residents),baseV=U(r.baseline.outputTgve),vs=ps.map(n=>ratio(baseV,baseP,n));
  const [mark,source,reason]=plan.regionEvidence[r.id]||["guess","carry",plan.evidence.carry.reason];
  return {...r,...make(ps,vs),outputPerResidentTgve:baseV/baseP,mark,source,reason,...(r.id==="imladris"?{ethnicity:{elves:range(scenarios.map(s=>unit(s.imladrisEthnicity.elves))),men:range(scenarios.map(s=>unit(s.imladrisEthnicity.men))),mark:"guess",source:"refugees, refugeeScenario, thin",reason:"Source-group proxies and explicit refugee sensitivity, not census."}}:{})};
 });
 const sum=(rs,key,field)=>rs.reduce((a,r)=>a+U(r.scenarioValues[key][field]),0);
 const aggregate=rs=>make(keys.map(k=>sum(rs,k,"residents")),keys.map(k=>sum(rs,k,"outputTgve")));
 const peoples=b.peoples.map(p=>({...p,...aggregate(regions.filter(r=>r.people===p.people)),mark:"derived",source:"Disjoint regional scenario sums; see each region's evidence.",reason:"Pooled sum, not racial census; range is min/max of joint scenarios, not the sum of independent extrema."}));
 return {...b,status:"DRAFT, proposed 3429 demographic scenarios; no adopted opening or working army change",method:{...b.method,outputMark:"derived",outputReason:"Each region's baseline tGVE/resident multiplied by scenario residents, rounded to nearest micro-tGVE; destination rate applies to all arrivals. No new productivity coefficient. Pooled national SP before future per-depot rounding; no depot allocation in LA1.",rangeReason:"Three joint scenarios named low/middle/high by parameter rank; each row shows min/middle/max across them. Migration recipients can have reversed extrema; sum scenarioValues, not independent extrema.",age:"No unsupported compounded growth over 1693–3429; explicit balances for population differences."},evidence:plan.evidence,peoples,regions,proposalTotals:{...aggregate(regions),mark:"derived",source:"All disjoint regions and scenario ledgers",reason:"Baseline plus net external demographic balances; internal transfers cancel."},demographicLedgers:Object.fromEntries(keys.map((key,i)=>[key,scenarios[i].ledger]))};
}
module.exports={baseline,proposal,SCALE,sp};
if(require.main===module){const b=baseline();if(process.argv.includes("--baseline"))process.stdout.write(JSON.stringify(b)+"\n");else{const p=proposal(b);const file=path.join(__dirname,"people.json");fs.writeFileSync(file,JSON.stringify(p)+"\n");console.log("Wrote",file,p.totals);for(const row of p.peoples)console.log(row.people,row.residents,row.outputTgve.middle,row.monthlySupplyPoints.middle)}}

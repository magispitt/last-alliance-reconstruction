"use strict";
// Node-only reproducible import. The exact source-by-hex register stays in P01;
// no second copy of the 7 MB CSV is needed for the runtime accounting input.
const fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto"),zlib=require("node:zlib"),assert=require("node:assert/strict");
const A=require("../lb/economic_allocation_p02a.cjs");
const SOURCE_COMMIT="750a88be3551a5b09380c3635d8028f01ef04da2";
const BLOBS={
  "cohort-hex-register.csv.gz":"5976e3be2e997a751fef939c7444b022276da871",
  "actor-accounts.csv":"9465b900505b110e752581c9ac6c0bf4b20630e9",
  "depot-allocation.csv":"9a042c8cf92907b3625ca0ccf7c10df26ef91740",
  "economic-to-depot-crosswalk.csv":"bacaf72b85a406abc50c7ec203fc045f639bac8f",
  "independent-populations.csv":"e5479b99208ad0c5397aeeabf4af9edfb17dec45",
  "source-groups.csv":"422373a870cfea6ae0b799621b3b51e45a3ead0d",
  "withheld-and-unissued.csv":"63bcf38b6f4469946fa634e49d326b5643772e6b",
  "summary.json":"dd24ace3771c2caa3a920681757382901d5e57ed"
};
const sha=(b,alg="sha256")=>crypto.createHash(alg).update(b).digest("hex"),gitBlob=b=>sha(Buffer.concat([Buffer.from("blob "+b.length+"\0"),b]),"sha1");
const cmp=(a,b)=>a<b?-1:a>b?1:0;
function csv(s){
  const lines=[];let row=[],field="",quoted=false,closed=false,started=false;
  function value(){row.push(field);field="";closed=false;started=false}
  function end(){value();lines.push(row);row=[]}
  for(let i=0;i<s.length;i++){const c=s[i];if(quoted){if(c==='"'){if(s[i+1]==='"'){field+='"';i++}else{quoted=false;closed=true}}else field+=c;continue}
    if(c==='"'){assert(!started&&!closed,"invalid quote");quoted=true;started=true}
    else if(c===",")value();
    else if(c==="\n")end();
    else if(c==="\r"&&s[i+1]==="\n"){end();i++}
    else {assert(!closed,"trailing text after quote");field+=c;started=true}
  }
  assert(!quoted,"unclosed CSV field");if(row.length||field||started||closed)end();
  const header=lines.shift();assert(header.length===new Set(header).size,"duplicate CSV column");
  return lines.map((l,i)=>{assert.equal(l.length,header.length,"CSV width row "+(i+2));return Object.fromEntries(header.map((k,j)=>[k,l[j]]))});
}
function index(rows,key){const m=new Map();for(const r of rows){assert(!m.has(r[key]),"duplicate "+key+" "+r[key]);m.set(r[key],r)}return m}
function add(map,key,r){const x=map.get(key)??{key,records:0,populationMicro:0,valueMicro:0,oldPopulationMicro:0,oldValueMicro:0};x.records++;x.populationMicro+=A.toMicro(r.population);x.valueMicro+=A.toMicro(r.value_tgve);x.oldPopulationMicro+=A.toMicro(r.old_population);x.oldValueMicro+=A.toMicro(r.old_value_tgve);map.set(key,x);return x}
const ordered=m=>[...m.values()].sort((a,b)=>cmp(a.key,b.key));
// P01 CSV rows were independently rounded to six decimals. The maximum
// difference versus its full-precision aggregates is half a micro per row.
function near(micro,decimal,rows,label){const delta=Math.abs(micro-A.toMicro(decimal));assert(delta<=Math.ceil((rows+1)/2),label+" difference "+delta+" micro exceeds source rounding bound")}
function readSources(dir){
  const buffers={},provenance={};
  for(const [name,blob] of Object.entries(BLOBS)){const b=fs.readFileSync(path.join(dir,name));assert.equal(gitBlob(b),blob,"unexpected P01 source "+name);buffers[name]=b;provenance[name]={gitBlob:blob,sha256:sha(b),bytes:b.length}}
  const raw=zlib.gunzipSync(buffers["cohort-hex-register.csv.gz"]);assert.equal(sha(raw),"c031278b2eb6ce66d5ce533d73be589354873e7cd5446ec05ac9d9a549e909e2","uncompressed register");
  const tables=Object.fromEntries(Object.keys(BLOBS).filter(n=>n.endsWith(".csv")).map(n=>[n,csv(buffers[n].toString("utf8"))]));
  return {rows:csv(raw.toString("utf8")),tables,summary:JSON.parse(buffers["summary.json"]),provenance,registerSha256:sha(raw)};
}
function build(dir){
  const {rows,tables,summary,provenance,registerSha256}=readSources(dir);
  const actorRows=tables["actor-accounts.csv"],home=actorRows.filter(a=>a.classification==="ordinary home military actor"),sites=tables["depot-allocation.csv"],siteIndex=index(sites,"site"),actorIndex=index(actorRows,"actor"),groups=index(tables["source-groups.csv"],"source_group");
  assert.equal(home.length,30);assert.equal(sites.length,42);assert.equal(rows.length,26659);assert.equal(groups.size,29);
  const noOwner=actorRows.find(a=>a.actor.startsWith("UNASSIGNED")&&a.actor.endsWith("no current owner"));assert(noOwner);
  const factions=home.map(a=>a.actor),factionSet=new Set(factions),nodes=sites.map(s=>{assert(factionSet.has(s.owner));return {id:s.site,owner:s.owner,hex:s.hex,authorizedAccounts:[]}});
  const nodeIndex=index(nodes,"id"),cross=new Map(),creditMap=new Map(),reasonMap=new Map(),dim={sourceGroup:new Map(),currentTerritory:new Map(),recruitmentIdentity:new Map(),economicAccount:new Map(),archiveEligibility:new Map()},bySource=new Set(),sourcePieces=new Set(),hexes=new Set();
  const expectedScope={assignedMicro:0,unissuedIncludedMicro:0,withheldMicro:0,assignedPopulationMicro:0,unissuedIncludedPopulationMicro:0,withheldPopulationMicro:0,recordCount:0};
  for(const r of rows){
    assert(groups.has(r.source_group)&&r.source_hex&&r.hex,"invalid source record");
    const sourceKey=JSON.stringify([r.source_hex,r.source_group,r.source_actor,r.archive_account,r.archive_eligibility,r.archive_primary_claim]);
    const pieceKey=JSON.stringify([sourceKey,r.recruitment_identity]);assert(!sourcePieces.has(pieceKey),"duplicate source/recruitment contribution "+pieceKey);sourcePieces.add(pieceKey);bySource.add(sourceKey);hexes.add(r.hex);
    const included=r.archive_eligibility==="included",v=A.toMicro(r.value_tgve),p=A.toMicro(r.population);
    if(r.site){assert(included&&!r.issue&&siteIndex.has(r.site)&&actorIndex.has(r.economic_actor),"invalid issued source record");const node=nodeIndex.get(r.site);if(!node.authorizedAccounts.includes(r.economic_actor))node.authorizedAccounts.push(r.economic_actor)}
    else assert(r.issue,"unissued/withheld source lacks reason");
    const key=r.site?"assigned":included?"unissuedIncluded":"withheld";expectedScope[key+"Micro"]+=v;expectedScope[key+"PopulationMicro"]+=p;expectedScope.recordCount++;
    const c={sourceGroup:r.source_group,economicActor:r.economic_actor,eligibility:r.archive_eligibility,site:r.site,reason:r.issue};const id=A.creditKey(c),credit=creditMap.get(id)??{id,...c,records:0,valueMicro:0,populationMicro:0};credit.records++;credit.valueMicro+=v;credit.populationMicro+=p;creditMap.set(id,credit);
    add(dim.sourceGroup,r.source_group,r);add(dim.currentTerritory,r.current_owner||noOwner.actor,r);add(dim.recruitmentIdentity,r.recruitment_identity,r);add(dim.archiveEligibility,r.archive_eligibility,r);
    if(included){add(dim.economicAccount,r.economic_actor||"UNRESOLVED",r);add(cross,JSON.stringify([r.economic_actor||"UNRESOLVED",r.site||"UNISSUED"]),r)}
    if(r.issue)add(reasonMap,r.issue,r);
  }
  assert.equal(bySource.size,summary.source_rows,"source row count");assert.equal(hexes.size,23225);assert.equal(sourcePieces.size,summary.reconciled_rows);
  for(const [k,m] of Object.entries(dim)){const a=ordered(m).reduce((s,x)=>s+x.populationMicro,0),b=ordered(m).reduce((s,x)=>s+x.valueMicro,0);assert.equal(a,k==="economicAccount"?expectedScope.assignedPopulationMicro+expectedScope.unissuedIncludedPopulationMicro:expectedScope.assignedPopulationMicro+expectedScope.unissuedIncludedPopulationMicro+expectedScope.withheldPopulationMicro);assert.equal(b,k==="economicAccount"?expectedScope.assignedMicro+expectedScope.unissuedIncludedMicro:expectedScope.assignedMicro+expectedScope.unissuedIncludedMicro+expectedScope.withheldMicro)}
  // Independently match all prior crosswalk records and reasons; not just the total.
  for(const r of tables["economic-to-depot-crosswalk.csv"]){const k=JSON.stringify([r.economic_actor,r.recipient_site]),x=cross.get(k);assert(x,k);assert.equal(x.records,Number(r.records));near(x.populationMicro,r.population,x.records,k+" population");near(x.valueMicro,r.coupled_value_tgve,x.records,k+" value");assert.equal(r.recipient_owner,r.recipient_site==="UNISSUED"?"":siteIndex.get(r.recipient_site).owner);cross.delete(k)}assert.equal(cross.size,0);
  for(const r of tables["withheld-and-unissued.csv"]){const x=reasonMap.get(r.reason);assert(x,r.reason);assert.equal(x.records,Number(r.records));near(x.populationMicro,r.population,x.records,r.reason+" population");near(x.valueMicro,r.value_tgve,x.records,r.reason+" value");near(x.oldPopulationMicro,r.old_population,x.records,r.reason+" old population");reasonMap.delete(r.reason)}assert.equal(reasonMap.size,0);
  for(const [name,r] of groups){const x=dim.sourceGroup.get(name);assert(x,name);near(x.populationMicro,r.revised_population,x.records,name+" population");near(x.valueMicro,r.coupled_value_tgve,x.records,name+" value")}
  for(const r of actorRows){for(const [dimName,col,field] of [["currentTerritory","current_owner_resident_population","populationMicro"],["recruitmentIdentity","recruitment_proxy_population","populationMicro"],["economicAccount","revised_economic_population","populationMicro"],["economicAccount","revised_economic_value_tgve","valueMicro"]]){
      if(r[col]==="")continue;const x=dim[dimName].get(r.actor);assert(x,r.actor+" "+col);near(x[field],r[col],x.records,r.actor+" "+col)
    }}
  for(const n of nodes)n.authorizedAccounts.sort(cmp);
  const independent=tables["independent-populations.csv"];assert(independent.every(r=>r.ordinary_population_total_included==="false"&&r.economic_sp_issued==="0"),"conditional inventory credits");
  const input={schema:A.SCHEMA,policy:A.POLICY,source:{commit:SOURCE_COMMIT,path:"evs/runs/p01r/reconciled",files:provenance,registerSha256,sourceRows:bySource.size,registerRows:rows.length,hexes:hexes.size,sourceGroups:groups.size},
    factions,nodes,credits:[...creditMap.values()].sort((a,b)=>cmp(a.id,b.id)),expectedScope,
    dimensions:Object.fromEntries(Object.entries(dim).map(([k,m])=>[k,ordered(m)])),
    actorReference:actorRows,independentReference:independent};
  const out=A.allocate(input);
  // Exactly integral western Mordor entitlement was evaluated as 27812690.999...
  // by P01's floating point floor. Recompute exactly; monthly credit is unchanged.
  for(const x of out.siteAllocations){const r=siteIndex.get(x.id),correction=x.id==="home-27"?1:0;assert.equal(x.records,Number(r.source_records));near(x.assignedValueMicro,r.assigned_value_tgve,x.records,x.id);near(x.assignedPopulationMicro,r.assigned_population,x.records,x.id);if(correction){assert.equal(x.assignedValueMicro,1050701660000);assert.equal(x.fractionalAnnualNumerator,0)}assert.equal(x.annualSP,Number(r.annual_allocation_sp)+correction,x.id+" annual");assert.equal(x.monthlySP,Number(r.monthly_production_sp),x.id+" monthly");assert.equal(x.annualUnissuedWholeSP,Number(r.annual_unissued_rounding_sp)+correction,x.id+" rounding")}
  for(const x of out.factionAllocations){const r=actorIndex.get(x.faction);assert.equal(x.monthlySP,Number(r.new_monthly_home_production),x.faction);near(x.assignedValueMicro,r.assigned_home_value_tgve,rows.length,x.faction)}
  assert.equal(out.totals.monthlySP,summary.monthly_site_production_sp);assert.equal(out.totals.annualSP,summary.annual_site_allocations_sp+1);assert.equal(out.totals.annualUnissuedWholeSP,summary.annual_rounding_unissued+1);assert.equal(home.reduce((n,r)=>n+Number(r.v81_total_personnel),0),summary.personnel);
  return {input,out};
}
function encode(input){return JSON.stringify(input)+"\n"}
function factionCSV(input,out){
  const refs=index(input.actorReference,"actor"),q=x=>'"'+String(x).replaceAll('"','""')+'"',decimal=m=>String(Math.floor(m/1000000))+"."+String(m%1000000).padStart(6,"0");
  const header=["faction","recruitment_population_p01","ordinary_personnel_reference","economic_account_tgve_p01","assigned_recipient_value_tgve","annual_sp","monthly_sp","v81_monthly_sp","annual_whole_rounding_unissued_sp","annual_fraction_numerator_over_17000000"];
  return [header,...out.factionAllocations.map(a=>{const r=refs.get(a.faction);return [a.faction,r.recruitment_proxy_population,r.v81_total_personnel,r.revised_economic_value_tgve,decimal(a.assignedValueMicro),a.annualSP,a.monthlySP,r.v81_home_production,a.annualUnissuedWholeSP,a.fractionalAnnualNumerator]})].map(r=>r.map(q).join(",")).join("\n")+"\n";
}
if(require.main===module){const dir=process.argv[2]??path.join(__dirname,"../runs/p01r/reconciled"),dest=process.argv[3]??path.join(__dirname,"../reference/p02a_economic_input.json"),report=process.argv[4]??path.join(__dirname,"../runs/p02a/faction-allocations.csv");const {input,out}=build(dir);fs.writeFileSync(dest,encode(input));fs.writeFileSync(report,factionCSV(input,out));console.log(JSON.stringify({source:input.source.registerRows,credits:input.credits.length,siteCount:out.siteAllocations.length,factions:out.factionAllocations.length,scope:out.scope,totals:out.totals,bytes:fs.statSync(dest).size,sha256:sha(fs.readFileSync(dest))},null,2))}
module.exports={csv,readSources,build,encode,factionCSV};

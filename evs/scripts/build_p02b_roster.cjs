"use strict";
const fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto"),zlib=require("node:zlib"),assert=require("node:assert/strict");
const R=require("../lb/opening_roster_p02b.cjs"),A=require("../lb/economic_allocation_p02a.cjs");
const BASE="0495c5ed22f6c4b87057a1bd86cafba8ed84440a",P02A="a8965324bc784be5274c269f1763249a113e7a14";
const blobs={
 "runtime.js":"d526bb93e1ca41f94242675e91e5d19a70412f76",
 "engine-tactical.js":"6deabc833c597ca2e525652702ec8ea88820050c",
 "engine-campaign.js":"f05e2f23f09caf9087dbe06d12a99a83290d7b27",
 "data-ledger.js":"eb62360d88353cf9299ea12ca99de8ac9d7c0397",
 "data-geography.js":"39aace72a0d4ff32bb47c635c0fea718c5c21791",
 "data-map.js":"3580164ab02db9fef3d9be94b5f1220319f41346",
 "data-hydro.js":"d6b62452962d4ba4bc4ac95b76a6e7b0123c4b31",
 "data-prices.js":"1b71fa1ae80fbbe20569d7ca1e87cc995cf32291",
 "map_model.js":"d319bab2834cde7330c2316dc852af9977e756f0",
 "strategic_orders.js":"6f465d1b0ec2fad0b87e20c5902685291898660d",
 "campaign_command.js":"75d83351a9c6fe326c34714aa64b522cc778f283",
 "logistics.js":"34e38084a086355bdf2554763ef5a9db512b54bc",
 "campaign_play.js":"a60e75c70ee16312f98e7c4cbc753c9ce6075ec7"
};
const sha=(b,alg="sha256")=>crypto.createHash(alg).update(b).digest("hex"),gitBlob=b=>sha(Buffer.concat([Buffer.from("blob "+b.length+"\0"),b]),"sha1");
function loadSource(browser,economic){
  const r={};for(const [n,blob] of Object.entries(blobs)){const b=fs.readFileSync(path.join(browser,n));assert.equal(gitBlob(b),blob,n+" changed baseline");new Function("globalThis",b.toString("utf8"))(r)}
  const E=r.EVS,w=E.open(),s=w.state,{ledger,S}=E.context();
  assert.equal(E.version,"v81a");assert(S.validate(s));
  const economicBytes=fs.readFileSync(economic);assert.equal(sha(economicBytes),"024d1f6d3a61d742d06d968bc967a398dd4396725b6dfe0036b8667621b5c49f","unverified P02A input");
  const econ=JSON.parse(economicBytes);assert.equal(A.allocate(econ).totals.monthlySP,168719984);
  const source={cohorts:s.roster.cohorts,lots:s.roster.lots,sites:s.sites,groups:s.groups,rules:s.rules,releaseTurn:s.genesis.releaseTurn,
    factions:s.factions,ledgerAudit:ledger.auditSum,catalog:r.EVSModules["evs_tactical_manifest.cjs"].catalog(ledger)};
  return {source,econ,runtime:r,provenance:{baseline:BASE,p02a:P02A,browserBlobs:blobs,economicSha256:sha(economicBytes),sourceSha256:sha(JSON.stringify(source)),openingSha256:sha(E.serialize(w))}};
}
const sum=(a,f)=>a.reduce((n,x)=>n+f(x),0);
function csv(header,rows){const q=x=>'"'+String(x).replaceAll('"','""')+'"';return [header,...rows].map(r=>r.map(q).join(",")).join("\n")+"\n"}
function reports(m,source){
  const factionCSV=csv(["faction","reference_personnel","field_foot_excl_heroes","mounted_riders","heroes","mobile_crew","active_home_support_personnel","administrative_reserve","active_personnel","paired_mounts","other_active_creatures","mumak","marauder","active_artillery","active_rams","held_chariots","minimum_missing_draft","formations","daily_sp","monthly_sp","p02a_monthly_sp","ration_only_margin","mobile_60d_reference_sp"],m.factions.map(f=>[f.faction,f.personnelReference,f.field.foot,f.field.mountedRiders,f.field.heroes,f.field.crew,f.support.personnel,f.adminReserve,f.activePersonnel,f.field.pairedMounts,f.activeCreatures-f.field.pairedMounts,f.field.mumak,f.field.marauder,f.field.artillery,f.field.ram,f.heldHardware,f.minimumDraftMissing,f.formationCount,f.activeDailySP,f.activeMonthlySP,f.monthlyAllocation,f.monthlyRationMargin,f.field.legacyCarry60dSP]));
  const formationCSV=csv(["formation","faction","opening_anchor","hex","fort","personnel","foot_excl_heroes","mounted_riders","heroes","crew","paired_mounts","other_creatures","hardware","physical_slots","daily_sp","monthly_sp","60d_carry_reference_sp"],m.formations.map(g=>{let t=g.metrics;return [g.id,g.owner,g.site,g.hex,g.fort,t.personnel,t.foot,t.mountedRiders,t.heroes,t.crew,t.pairedMounts,t.creatures-t.pairedMounts,t.hardware,t.physicalSlots,t.dailySP,t.monthlySP,t.legacyCarry60dSP]}));
  const c=new Map(source.cohorts.map(x=>[x.id,x])),cross=[];
  for(const g of m.formations)for(const p of g.packages)for(const x of [{lot:p.primary,quantity:p.quantity,role:"primary"},...p.companions]){const l=m.sourceLots[x.lot],co=c.get(l.cohortId);if(l.anchor!==g.site)cross.push([g.owner,l.anchor,g.site,co.kind,co.profile,x.role,x.quantity,l.id,l.cohortId])}
  const relocationCSV=csv(["faction","prior_anchor","new_anchor","kind","profile","package_role","quantity","source_lot_id","cohort_id"],cross);
  const reserveScopes={};for(const x of m.reserves){const l=m.sourceLots[x.lot],co=c.get(l.cohortId),r=reserveScopes[x.reason]??={personnel:0,creature:0,hardware:0,nonfield:0};r[co.domain]+=x.quantity;reserveScopes[x.reason]=r}
  const totals={factions:m.factions.length,formations:m.formations.length,sourceLots:m.sourceLots.length,sourceCohorts:source.cohorts.length,referencePersonnel:sum(m.factions,f=>f.personnelReference),activePersonnel:sum(m.factions,f=>f.activePersonnel),mobilePersonnel:sum(m.factions,f=>f.field.personnel),activeHomeSupport:sum(m.factions,f=>f.support.personnel),activeCreatures:sum(m.factions,f=>f.activeCreatures),mobileCreatures:sum(m.factions,f=>f.field.creatures),activeHomeCreatures:sum(m.factions,f=>f.support.creatures),pairedMounts:sum(m.factions,f=>f.field.pairedMounts),activeHardware:sum(m.factions,f=>f.activeHardware),heldChariots:sum(m.factions,f=>f.heldHardware),minimumDraftMissing:sum(m.factions,f=>f.minimumDraftMissing),dailySP:sum(m.factions,f=>f.activeDailySP),monthlySP:sum(m.factions,f=>f.activeMonthlySP),allocation:sum(m.factions,f=>f.monthlyAllocation),mobileCarry60dSP:sum(m.factions,f=>f.field.legacyCarry60dSP),largestPhysicalSlots:Math.max(...m.formations.map(g=>g.slots)),crossAnchorLotPieces:cross.length,crossAnchorQuantity:sum(cross,x=>x[6]),reserveScopes};
  return {totals,factionCSV,formationCSV,relocationCSV};
}
function build(browser,economic){
  const {source,econ,runtime,provenance}=loadSource(browser,economic),m=R.make(source,econ);m.provenance=provenance;
  const report=reports(m,source);return {source,econ,runtime,manifest:m,...report};
}
const encode=m=>Buffer.from(JSON.stringify(m)+"\n");
const compress=b=>zlib.gzipSync(b,{level:9});
if(require.main===module){const browser=process.argv[2]??path.join(__dirname,"../browser"),economic=process.argv[3]??path.join(__dirname,"../reference/p02a_economic_input.json"),dest=process.argv[4]??path.join(__dirname,"../reference/p02b_formation_manifest.json.gz"),reportDir=process.argv[5]??path.join(__dirname,"../runs/p02b");const r=build(browser,economic),raw=encode(r.manifest),gzip=compress(raw);
  fs.writeFileSync(dest,gzip);fs.writeFileSync(path.join(reportDir,"faction-rosters.csv"),r.factionCSV);fs.writeFileSync(path.join(reportDir,"formations.csv"),r.formationCSV);fs.writeFileSync(path.join(reportDir,"package-anchor-adjustments.csv"),r.relocationCSV);
  const summary={...r.totals,manifestBytes:raw.length,gzipBytes:gzip.length,manifestSha256:sha(raw),gzipSha256:sha(gzip),sourceSha256:r.manifest.provenance.sourceSha256};
  fs.writeFileSync(path.join(reportDir,"summary.json"),JSON.stringify(summary,null,2)+"\n");console.log(JSON.stringify(summary,null,2));
}
module.exports={loadSource,build,reports,encode,compress};

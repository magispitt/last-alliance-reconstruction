"use strict";
// Developer parity test, independent Node require vs packaged browser runtime in node:vm.
// Run node evs/browser/verify_browser.cjs [--full] (no npm dependencies).
const fs=require("node:fs"),path=require("node:path"),vm=require("node:vm"),assert=require("node:assert/strict");
const src=n=>fs.readFileSync(path.join(__dirname,n),"utf8"),source=n=>src("../reference/"+n);
require("node:child_process").execFileSync(process.execPath,[path.join(__dirname,"build_browser.cjs"),"--check"],{stdio:"inherit"}); // verify without rewriting
const names=["runtime.js","engine-tactical.js","engine-campaign.js","data-ledger.js","data-geography.js","data-map.js","data-hydro.js","data-prices.js","verification.js"];
const sandbox=vm.createContext({});for(const n of names)vm.runInContext(src(n),sandbox,{filename:n});
const E=sandbox.EVS,C=require("../lb/campaign_player.cjs"),O=require("../lb/evs_opening_v64a.cjs"),P=require("../lb/tabletop_roster.cjs");
const ledger=JSON.parse(source("v47a_lb_reconstruction.json")),refs=P.references({SBG:source("v46b_sbg_points_by_model.csv"),WotR:source("v46a_wotr_points_by_profile.csv"),SBGIndependent:source("v46b_sbg_independent_points.csv"),WotRIndependent:source("v46a_wotr_independent_points.csv")});
const same=(a,b)=>assert.equal(JSON.stringify(a),JSON.stringify(b));
let b=E.open(),n=C.create(O.opening(ledger,refs,source));same(b,n);
const input={kind:"end-month",reason:"Parity diagnostic"},before=E.serialize(b),p=E.order(b,input);{const {recon,...core}=p;same(core,C.order(n,ledger,refs,input));assert.equal(recon?.schema,"EVS-recon-v1","browser end-month adds the P10 reconnaissance record")}assert.equal(E.serialize(b),before);
same(E.resume(E.serialize(p)),p);same(E.resume(JSON.stringify(n.state)),n);
assert.throws(()=>E.order(b,{kind:"invalid"}));assert.equal(E.serialize(b),before);
assert.throws(()=>E.resume('{"schema":"EVS-player-workspace-v1","drafts":[]}'));
if(process.argv.includes("--full")){same(E.runVerification(),require("../lb/verify_v55b.cjs")(id=>require("../lb/"+id.slice(2)),ledger,refs,source))}
console.log("Browser bundle / native Node parity checks passed"+(process.argv.includes("--full")?" (full integration)":" (opening and workspace)"));

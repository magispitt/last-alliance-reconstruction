"use strict";
// Bounded, local-only phase benchmark. Usage: node benchmark_v77a.cjs <v76a-extracted> <v77a-extracted> <earlier-save.json> <turn107-save.json> [report.json]
// Does not run months, launch subprocesses, use profilers, or access network. No checkpoints are modified.
const fs=require("node:fs"),path=require("node:path"),vm=require("node:vm"),crypto=require("node:crypto"),assert=require("node:assert/strict"),{performance}=require("node:perf_hooks");
const [base,next,early,mature,out]=process.argv.slice(2);
const names=["runtime.js","engine-tactical.js","engine-campaign.js","data-ledger.js","data-geography.js","data-map.js","data-hydro.js","data-prices.js","map_model.js","strategic_orders.js","campaign_command.js","logistics.js"];
const sha=x=>crypto.createHash("sha256").update(typeof x==="string"?x:JSON.stringify(x)).digest("hex"),measure=fn=>{let t=performance.now(),value=fn();return {value,seconds:(performance.now()-t)/1000}};
const earlyText=fs.readFileSync(early,"utf8"),matureText=fs.readFileSync(mature,"utf8");
function engine(dir){const root=vm.createContext(Object.create(null),{codeGeneration:{strings:false,wasm:false}});for(const n of names)vm.runInContext(fs.readFileSync(path.join(dir,n),"utf8"),root,{filename:n});return root}
function checkpoint(root,text){return vm.runInContext("JSON.parse("+JSON.stringify(text)+")",root)}
function measureOne(dir){
 const root=engine(dir),E=root.EVS,S=E.context().S,L=root.EVSLogistics,C=root.EVSCommand,result={version:E.version};
 const cold=measure(()=>E.resume(earlyText));assert.equal(E.serialize(cold.value),earlyText);
 const warm=measure(()=>E.resume(earlyText));assert.equal(E.serialize(warm.value),earlyText);
 result.resume={coldSeconds:cold.seconds,warmSeconds:warm.seconds,exact:true,outputSha:sha(E.serialize(warm.value))};console.log(JSON.stringify({version:E.version,resume:result.resume}));
 const w=checkpoint(root,matureText),before=sha(w);assert(S.validate(w.state));C.validate(w.state,C.data(w));L.validate(w.state,L.data(w));
 const validate=measure(()=>{for(let i=0;i<10;i++)assert(S.validate(w.state))});
 const report=measure(()=>L.report(w));result.mature={turn:w.state.turn,events:w.state.events.length,validation10Seconds:validate.seconds,reportSeconds:report.seconds,reportSha:sha(report.value),policies:report.value.policies.length};
 // A physically valid local load/unload cycle on the same mature checkpoint.
 const g=w.state.groups.find(g=>{const d=w.state.sites.find(d=>d.hex===g.hex&&d.owner===g.owner);return d&&d.stock>0&&g.stock<g.capacity&&!w.state.engagements.some(e=>e.status==="reserved"&&e.groups.includes(g.id))});
 const d=w.state.sites.find(d=>d.hex===g.hex&&d.owner===g.owner),orders=Array.from({length:20},(_,i)=>({kind:i%2?"unload":"load",site:d.id,group:g.id,quantity:1,reason:"v77 benchmark reversible resource transaction"}));
 const transactions=measure(()=>E.resourceBatch?E.resourceBatch(w,orders):orders.reduce((x,e)=>E.order(x,e),w));assert(S.validate(transactions.value.state));
 const trusted=measure(()=>{for(let i=0;i<10;i++)assert(S.validate(transactions.value.state))});
 const policy=L.data(w).policies[0],survey=measure(()=>L.planLine(w,policy.from,policy.to));
 Object.assign(result.mature,{resource20Seconds:transactions.seconds,resourceSha:sha(transactions.value),trustedValidation10Seconds:trusted.seconds,surveySeconds:survey.seconds,surveySha:sha(survey.value)});
 const preview=measure(()=>L.run(w,{budget:12}));assert(S.validate(preview.value.next.state));assert.equal(sha(w),before);
 Object.assign(result.mature,{previewSeconds:preview.seconds,commands:preview.value.commands,stop:preview.value.stopReason,stateSha:sha(preview.value.next),resultsSha:sha(preview.value.results),issuesSha:sha(preview.value.issues),riskSha:sha(preview.value.risk)});
 console.log(JSON.stringify({version:E.version,mature:result.mature}));return result
}
const a=measureOne(base),b=measureOne(next);
for(const k of ["outputSha"])assert.equal(a.resume[k],b.resume[k]);
for(const k of ["reportSha","resourceSha","surveySha","commands","stop","stateSha","resultsSha","issuesSha","riskSha"])assert.equal(a.mature[k],b.mature[k],k);
const result={node:process.version,early:{sha:sha(earlyText),events:JSON.parse(earlyText).state.events.length},mature:{sha:sha(matureText),events:JSON.parse(matureText).state.events.length},base:a,next:b,allComparedOutputsMatch:true};
if(out)fs.writeFileSync(out,JSON.stringify(result,null,2)+"\n");console.log(JSON.stringify(result));

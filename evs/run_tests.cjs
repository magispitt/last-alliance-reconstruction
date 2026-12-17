"use strict";
// One command for the browser campaign engine: `npm test` (from evs/) or `node evs/run_tests.cjs`.
// Runs the bundle/source check, every evs/lb unit test and the evs/browser verify scripts,
// two at a time, and exits non-zero if any fails. Pass name fragments to run a subset,
// e.g. `npm test -- v66a lb/strategic`.
const {spawn}=require("node:child_process"),fs=require("node:fs"),path=require("node:path"),os=require("node:os");
const here=__dirname,browser=path.join(here,"browser"),lb=path.join(here,"lb");
// Not run here, on purpose:
const excluded={
 "verify_v68a_core.cjs":"superseded by verify_v69a_core.cjs, which runs the same scenarios with the assertions updated for v69a+ staging and v71a ration holds",
 "verify_v72a_deployment.cjs":"stress tool; needs a checkpoint argument",
 "verify_v73a_deployment.cjs":"stress tool; needs a checkpoint argument",
 "verify_v75a_deployment.cjs":"stress tool; needs a checkpoint argument",
 "verify_v75a_departure.cjs":"stress tool; needs a checkpoint argument",
 "verify_v75a_step9_complete.cjs":"acceptance stress replay; needs turn-102 checkpoint, scenario, month limit and output; run separately using the archived instructions"
};
const jobs=[{name:"bundle matches evs/lb source",cwd:browser,args:["build_browser.cjs","--check"]}];
for(const f of fs.readdirSync(lb).filter(f=>f.endsWith("_tests.cjs")).sort())jobs.push({name:"lb/"+f,cwd:lb,args:[f]});
for(const f of fs.readdirSync(browser).filter(f=>/^verify_.*\.cjs$/.test(f)).sort())if(!excluded[f])jobs.push({name:"browser/"+f,cwd:browser,args:[f]});
const filter=process.argv.slice(2),todo=filter.length?jobs.filter(j=>filter.some(x=>j.name.includes(x))):jobs;
const limit=Math.max(1,Math.min(Number(process.env.EVS_TEST_JOBS)||2,os.cpus().length)),results=[];
function run(j){return new Promise(done=>{const t=Date.now();let out="";const p=spawn(process.execPath,j.args,{cwd:j.cwd});
 p.stdout.on("data",d=>out+=d);p.stderr.on("data",d=>out+=d);
 p.on("close",code=>{const r={...j,code,ms:Date.now()-t,out};results.push(r);console.log((code===0?"PASS ":"FAIL ")+j.name+" ("+(r.ms/1000).toFixed(1)+"s)");if(code!==0)console.log(out.split("\n").filter(l=>!/^\s+at /.test(l)).slice(-12).join("\n"));done()})})}
(async()=>{
 console.log("Running "+todo.length+" EVS test scripts, "+limit+" at a time");
 const queue=[...todo];await Promise.all(Array.from({length:limit},async()=>{while(queue.length)await run(queue.shift())}));
 const failed=results.filter(r=>r.code!==0);
 if(!filter.length)for(const [f,why] of Object.entries(excluded))console.log("SKIP browser/"+f+": "+why);
 console.log("\n"+(results.length-failed.length)+" passed, "+failed.length+" failed");
 if(failed.length){console.log("Failed: "+failed.map(r=>r.name).join(", "));process.exitCode=1}
})();

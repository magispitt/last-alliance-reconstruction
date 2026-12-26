"use strict";
function run(T,A,ledger,fixtures){
 let rows=[],clone=x=>JSON.parse(JSON.stringify(x));
 for(let f of fixtures(T,ledger))for(let order of [[0,1],[1,0]])for(let seed of [1234,12345,20261212,8675309]){
  let x=clone(f.config);x.order=order;
  let versions=[{mode:"adapted",config:x}];
  if(x.evsTactical.supports.length){
   let z=clone(f.input);z.config.order=order;
   z.request.allocations=z.request.allocations.filter(a=>a.mode!=="support").map(a=>{delete a.magicHost;delete a.heroicHost;return a});
   versions.push({mode:"support-withheld",config:T.prepare(ledger,z.config,z.request)});
  }
  for(let v of versions)try{
   let t=A.play(v.config,seed,{style:"balanced"}),ss=t.state.evsTactical.supports;
   if(!ss.every(a=>a.used+a.remaining===a.budget&&a.events.length===a.used&&new Set(a.events.map(e=>e.serial)).size===a.events.length))throw Error("support budget not conserved");
   let events=ss.flatMap(a=>a.events),keys=events.map(e=>[e.side,e.serial,e.zone].join(":"));
   if(new Set(keys).size!==keys.length)throw Error("support stacked in one zone");
   if(!t.outcome.specialDisposition.assignments.every(a=>a.assetFate==="unassessed"))throw Error("inferred asset fate");
   rows.push({fixture:f.name,order,seed,mode:v.mode,field:t.outcome.fieldPossession,score:t.score,actions:t.actions,attacks:t.attacks,turns:t.turns,support:ss.map(a=>({id:a.id,kind:a.kind,budget:a.budget,used:a.used})),commandCost:events.reduce((n,e)=>n+e.commandCost,0)});
  }catch(e){rows.push({fixture:f.name,order,seed,mode:v.mode,error:String(e)})}
 }
 let summary=[];for(let name of [...new Set(rows.map(r=>r.fixture))])for(let mode of ["adapted","support-withheld"]){
  let a=rows.filter(r=>r.fixture===name&&r.mode===mode);if(!a.length)continue;let good=a.filter(r=>!r.error);
  summary.push({fixture:name,mode,games:a.length,errors:a.length-good.length,field:[0,1,null].map(i=>good.filter(r=>r.field===i).length),supportUsed:good.reduce((n,r)=>n+r.support.reduce((s,x)=>s+x.used,0),0),commandCost:good.reduce((n,r)=>n+r.commandCost,0)});
 }
 return {status:"Synthetic diagnostic comparisons; no lore, casualty or balance calibration claim.",summary,rows};
}
module.exports=run;
if(require.main===module){const T=require("./evs_tactical_manifest.cjs"),G=require("./native_game.cjs").withExperiment(require("./evs_tactical_rules.cjs")),A=require("./tactical_ai.cjs").withGame(G);let x=run(T,A,require("../reference/v47a_lb_reconstruction.json"),require("./evs_tactical_fixtures.cjs"));process.stdout.write(JSON.stringify(x,null,2)+"\n");if(x.rows.some(r=>r.error))process.exitCode=1;}

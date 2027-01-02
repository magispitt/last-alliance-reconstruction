"use strict";
function run(A,P,fixtures,part="all"){
 if(!["all","1","2","self"].includes(part))throw Error("part must be all, 1, 2 or self");
 const out=[],self=[],legacy=[],summarize=(x,extra)=>({fixture:x.name,...extra});
 if(part!=="self")for(let f of part==="1"?fixtures.slice(0,4):part==="2"?fixtures.slice(4):fixtures)for(let seed of [12345,20261212,8675309,11939])for(let side of [0,1]){
  try{let x=P.play(f,seed,"aggressive",{sequential:true,reinforce:true,advance:true,opponent:{agent:A,side}});out.push(summarize(f,{seed,side,field:x.outcome.fieldPossession,score:x.score,actions:x.actions,attacks:x.trace.reduce((n,a)=>n+a.attacks,0),turns:x.turns}))}catch(e){out.push(summarize(f,{seed,side,error:String(e)}))}
 }
 if(part==="all"||part==="self")for(let f of fixtures){
  for(let [seed,styles] of [[3012027,["balanced","balanced"]],[3122027,["cautious","aggressive"]],[3122027,["aggressive","cautious"]]])try{let x=A.play(f,seed,{sides:styles.map(style=>({style}))});self.push(summarize(f,{seed,styles,field:x.outcome.fieldPossession,score:x.score,actions:x.actions,attacks:x.attacks,turns:x.turns}))}catch(e){self.push(summarize(f,{seed,styles,error:String(e)}))}
  try{let x=P.play(f,3012027,"aggressive",{sequential:true,reinforce:true,advance:true});legacy.push(summarize(f,{field:x.outcome.fieldPossession,score:x.score}))}catch(e){legacy.push(summarize(f,{error:String(e)}))}
 }
 return {status:"Policy diagnostics, not historical validation.",counts:{wins:out.filter(x=>x.field===x.side).length,losses:out.filter(x=>x.field===1-x.side).length,unresolved:out.filter(x=>x.field===null).length,errors:out.filter(x=>x.error).length,selfCompleted:self.filter(x=>!x.error).length,selfUnresolved:self.filter(x=>x.field===null).length,selfErrors:self.filter(x=>x.error).length,legacyErrors:legacy.filter(x=>x.error).length},trials:out,self,legacy};
}
module.exports=run;
if(require.main===module){let x=run(require("./tactical_ai.cjs"),require("./historical_pilot.cjs"),["historical_fixtures.cjs","historical_holdouts.cjs","historical_mixed_arms.cjs","historical_elephants.cjs","historical_cannae.cjs"].flatMap(n=>require("./"+n)),process.argv[2]??"all");process.stdout.write(JSON.stringify(x,null,2)+"\n");if(x.counts.errors+x.counts.selfErrors+x.counts.legacyErrors)process.exitCode=1;}

"use strict";
function consoleTests(api,play){
 let u=(id,side,zone)=>({id,side,zone,code:"AHI",facing:side?0:2});
 let s=api.create({startTurn:2,units:[u("a",0,7),u("b",0,6),u("c",0,6),u("d",1,12),u("e",1,13),u("f",1,13)]}),out=[],saved={},queue=[{kind:"nonsense"},{kind:"begin",roll:6},{kind:"activate",ids:["a"],actions:[{kind:"attack"}]},{kind:"attack"},{id:"a"},"random","random",false,{kind:"save",path:"test.json"},{kind:"quit"}].map(JSON.stringify);
 play(api,s,{read:()=>queue.shift()??null,write:t=>out.push(t),save:(p,d)=>saved[p]=d,die:()=>1});
 let checks=[];const ok=(n,b)=>{if(!b)throw Error(n);checks.push(n)};
 ok("console rejects bad command and continues",out.some(x=>x.includes("Rejected: unknown command")));
 ok("console records random dice values not random instruction",s.journal[2].decisions.filter(x=>x.prompt.kind==="die").every(x=>x.answer===1));
 ok("console save replays exactly",JSON.stringify(api.exportSession(api.replay(saved["test.json"])))===JSON.stringify(api.exportSession(s)));
 ok("console completed attack without advance prompt",!s.state.pending&&queue.length===0);
 return checks
}
module.exports=consoleTests;
if(require.main===module)process.stdout.write(JSON.stringify(consoleTests(require("./manual_session.cjs"),require("./manual_cli.cjs")),null,2)+"\n");

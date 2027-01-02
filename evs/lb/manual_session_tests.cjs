"use strict";
function tests(api){
 let checks=[];const ok=(n,b)=>{if(!b)throw Error(n);checks.push(n)},reject=(n,fn)=>{let r=false;try{fn()}catch{r=true}ok(n,r)},clone=x=>JSON.parse(JSON.stringify(x));
 const u=(id,side,zone)=>({id,side,zone,code:"AHI",facing:side?0:2});
 let cfg={startTurn:2,units:[u("a",0,7),u("b",0,7),u("c",0,6),u("d",0,6),u("e",1,12),u("f",1,12),u("g",1,13),u("h",1,13)]};
 let s=api.create(cfg);api.apply(s,{kind:"begin",roll:6});
 let cmd={kind:"activate",ids:["a","b"],actions:[{kind:"attack"}]};
 let before=JSON.stringify(s);ok("activation preview has target without changing session",api.preview(s,cmd).attack.to===12&&JSON.stringify(s)===before);
 api.apply(s,cmd);before=JSON.stringify(s);reject("invalid attack decision leaves session intact",()=>api.apply(s,{kind:"attack"},()=>({id:"invalid"})));ok("failed action leaves both state and journal intact",JSON.stringify(s)===before);
 let dice=[5,5,1,1],result=api.apply(s,{kind:"attack"},p=>{switch(p.kind){case"attacker":return{id:p.context.choices[0].id};case"die":return dice.shift();case"defender":return p.context.eligible[0].id;case"allOut":return false;default:throw Error("unexpected prompt "+p.kind)}});
 ok("sequential attack prompts include previous result",result.decisions.filter(d=>d.prompt.kind==="attacker")[1].prompt.context.performed.length===1);
 ok("four dice recorded exactly",result.decisions.filter(d=>d.prompt.kind==="die").map(d=>d.answer).join(",")==="5,5,1,1");
 ok("no advance prompt if defenders remain",!result.decisions.some(d=>d.prompt.kind==="advance"));
 api.apply(s,{kind:"finish"},p=>p.context.eligible[0].id);let doc=api.exportSession(s);ok("exact full transcript replay",JSON.stringify(api.exportSession(api.replay(doc)))===JSON.stringify(doc));
 let bad=clone(doc);bad.journal[2].decisions[0].prompt.kind="fake";reject("reject mismatched decision context",()=>api.replay(bad));
 bad=clone(doc);bad.journal[2].decisions.push(bad.journal[2].decisions[0]);reject("reject surplus decisions",()=>api.replay(bad));bad=clone(doc);bad.finalState.commands++;reject("reject changed final state",()=>api.replay(bad));ok("view displays 20 zones and no pending combat",api.view(s).board.flat().length===20&&!api.view(s).pending);
 return {checks,example:doc}
}
module.exports=tests;
if(require.main===module)process.stdout.write(JSON.stringify(tests(require("./manual_session.cjs")),null,2)+"\n");

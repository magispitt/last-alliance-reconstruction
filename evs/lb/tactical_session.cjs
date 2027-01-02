"use strict";
// Human/AI control of the existing replayable manual session. All actual choices are journaled.
function build(A,S){
 const ok=(v,m)=>{if(!v)throw Error(m)},clone=x=>JSON.parse(JSON.stringify(x));
 function settings(opt={}){
  let aiSides=opt.aiSides??[1];ok(Array.isArray(aiSides)&&new Set(aiSides).size===aiSides.length&&aiSides.every(i=>i===0||i===1),"invalid AI sides");
  return {...opt,aiSides,profiles:opt.profiles??{},defaultProfile:opt.defaultProfile??{style:"balanced"}};
 }
 function profile(opt,side){return opt.profiles[side]??opt.defaultProfile}
 function owner(prompt,s){
  switch(prompt.kind){
   case "attacker":return prompt.context.side;
   case "allOut":return prompt.context.attacker.side;
   case "advance":return s.side;
   case "rally":return prompt.context.general.side;
   case "support":return prompt.context.side;
   case "defender":case "lead":return prompt.context.eligible[0].side;
   case "die":return null;
   default:throw Error("unknown prompt owner "+prompt.kind);
  }
 }
 function apply(session,command,opt={}){
  opt=settings(opt);return S.apply(session,command,(p,s)=>{
   let side=owner(p,s);
   if(side===null){ok(typeof opt.die==="function","dice source required");return opt.die(p,s)}
   if(opt.aiSides.includes(side))return A.answer(s,p,profile(opt,side));
   ok(typeof opt.human==="function","human decision required for side "+side);
   return opt.human(clone(p),clone(s),side);
  })
 }
 function next(session,opt={}){
  opt=settings(opt);let s=session.state;
  if(s.ended)return null;
  if(s.phase==="ready"){
   let side=s.order[s.orderIndex],rev=A.reversalSide(s);
   if(rev!==null&&opt.aiSides.includes(rev)&&A.wantsReverse(s,rev))side=rev;
   if(!opt.aiSides.includes(side))return null;
   ok(typeof opt.die==="function","dice source required");
   let roll=opt.die(),weatherRoll=opt.die(),actual=side;
   if(s.dust&&s.orderIndex===0&&s.turn>1)actual=(weatherRoll>=4?[...s.scenarioOrder].reverse():s.scenarioOrder)[0];
   let begin=opt.aiSides.includes(actual)?A.beginOptions(s,actual,weatherRoll):{};
   return {kind:"begin",roll,weatherRoll,options:begin};
  }
  if(!opt.aiSides.includes(s.side))return null;
  if(s.pending)return {kind:"attack"};
  return A.select(s,profile(opt,s.side)).command;
 }
 function auto(session,opt={},onEntry=()=>{}){
  let count=0;
  while(true){let c=next(session,opt);if(!c)return count;if(count>=2500)throw Error("automated session action bound exceeded");let e=apply(session,c,opt);count++;onEntry(e,session)}
 }
 return {apply,next,auto,owner};
}
module.exports=build(require("./tactical_ai.cjs"),require("./manual_session.cjs"));

module.exports.withSession=(A,S)=>build(A,S);

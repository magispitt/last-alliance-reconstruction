"use strict";
// Native manual tactical choices presented as numbered prompts, with the same
// transactional session API used by the tactical console. No rules reimplemented.
function play(M,Q,A,session,io,options={},ui){
 const {pick,num,yes,say}=ui,select=(p,a,label)=>pick(p,a,label),label=u=>u.id+" "+u.code+" "+(u.status??"")+" @ "+(u.zone??"reserve"),facing=()=>num("Facing 0=N, 1=E, 2=S, 3=W",0,0,3);
 function many(p,a,optional=false){
  let out=[];if(optional&&!yes("Select units for "+p))return out;
  while(a.length){let u=select(p,a,label);out.push(u.id);a=a.filter(x=>x.id!==u.id);if(!a.length||!yes("Add another unit"))break}return out
 }
 const human=(p,s,side)=>{
  let c=p.context;say("Side "+side+" — "+p.kind);
  switch(p.kind){
  case "attacker":{let x=select("Attacker",c.choices,u=>label(u)+" | weight "+u.weight+" | optional bonus "+u.optionalBonusAffordable);let out={id:x.id,bonus:x.optionalBonusAffordable&&yes("Spend optional attack bonus")};if(x.helperIds.length&&yes("Use eligible supporting unit"))out.helperId=select("Support",x.helperIds);return out}
  case "defender":case "lead":return select("Lead unit",c.eligible,label).id;
  case "allOut":say({attacker:c.attacker.id,defender:c.defender.id,dice:c.dice,result:c.result});return yes("All-out attack");
  case "rally":say({general:c.general.id,unit:c.unit.id});return yes("Attempt rally");
  case "support":return select("Special support",[null,...c.eligible],x=>x?x.id:"Decline")?.id??null;
  case "advance":{let ids=many("Advance into zone "+c.to,c.units,true);return c.commander?{ids,commander:ids.length>0&&yes("Advance commander too",true)}:ids}
  default:throw Error("Unsupported human prompt "+p.kind)
  }
 };
 let cfg={...options,human};
 function board(){let v=M.view(session);say("LB turn "+v.turn+" | side "+(v.side??v.nextSide)+" | "+v.phase+" | commands "+v.commands+" | score "+v.score.join(" / "));for(let row of v.board)say(row.map(z=>String(z.zone).padStart(2)+":"+z.units.map(u=>u.id+" "+u.code+(u.status==="spent"?"*":"")).join(",")+(z.terrain.length?" ["+z.terrain.join(",")+"]":"")).join(" | "));if(v.undeployed.length)say("Reserve: "+v.undeployed.map(label).join("; "));if(v.ended)say("Ended. Field loser: "+v.fieldLoser)}
 while(true){
  try{
   board();let s=session.state;if(s.ended)return session;
   let k=select("Tactical order",["Auto AI until human turn","Begin turn","Activate units","Resolve pending attack","Move commander","Finish turn","Hint (not executed)","Save transcript file","Back to campaign"]);
   if(k==="Back to campaign")return session;
   if(k==="Save transcript file"){let p=io.read("New transcript path: ");if(p&&p.trim()&&p!=="!")io.save(p.trim(),M.exportSession(session));continue}
   if(k==="Auto AI until human turn"){let n=Q.auto(session,cfg);say(n+" AI actions");continue}
   if(k==="Hint (not executed)"){if(s.phase!=="acting"||s.pending)throw Error("Hint needs acting phase without pending attack");say(A.select(s,cfg.defaultProfile??{}));continue}
   let cmd;
   if(k==="Begin turn"){
    let opt={},rev=A.reversalSide(s);if(rev!==null&&yes("Reverse initiative with brilliant commander"))opt.reverse=true;
    let side=opt.reverse?s.order[1]:s.order[s.orderIndex],gs=s.generals.filter(g=>g.side===side&&g.status==="active");if(gs.length>1&&yes("Explicit adjacent-general exemption selection"))opt.exemptionGeneral=select("General",gs,label).id;
    let roll=cfg.die(),weatherRoll=cfg.die();say("Command die "+roll+", weather die "+weatherRoll);cmd={kind:"begin",roll,weatherRoll,options:opt}
   }else if(k==="Activate units"){
    let eligible=s.units.filter(u=>u.side===s.side&&["fresh","spent"].includes(u.status)&&!u.activated),first=select("First unit",eligible,label),ids=[first.id],other=eligible.filter(u=>u.id!==first.id&&u.zone===first.zone&&u.facing===first.facing);
    while(other.length&&yes("Add co-located unit")){let x=select("Unit",other,label);ids.push(x.id);other=other.filter(u=>u.id!==x.id)}
    let mode=select("Activation mode",["normal","discount","double","triple","fastDeployment"]),options={mode},actions=[];
    let gs=s.generals.filter(g=>g.side===s.side&&g.status==="active"&&g.code[1]==="C"&&!g.activated&&g.zone===first.zone);if(gs.length&&yes("Accompany with commander"))options.commander=select("Commander",gs,label).id;
    while(true){let a=select("Add action",["deploy","turn","move","attack","exit","Finish activation plan"]);
     if(a==="Finish activation plan")break;
     actions.push(a==="deploy"?{kind:a,zone:num("Deployment zone",s.side?17:2,0,19),facing:facing()}:a==="turn"?{kind:a,facing:facing()}:{kind:a});if(["attack","exit"].includes(a))break
    }
    cmd={kind:"activate",ids,actions,options};say(M.preview(session,cmd));if(!yes("Execute activation"))continue
   }else if(k==="Resolve pending attack")cmd={kind:"attack"};
   else if(k==="Move commander"){let g=select("Commander",s.generals.filter(g=>g.side===s.side&&g.status==="active"&&g.code[1]==="C"&&!g.activated),label),z=num("Destination zone (-1=withdraw)",g.zone??-1,-1,19);cmd={kind:"commander",id:g.id,zone:z<0?null:z}}
   else cmd={kind:"finish"};
   say(Q.apply(session,cmd,cfg).result)
  }catch(e){say("Rejected tactical action: "+e.message);if(io.ended?.())return session}
 }
}
module.exports=play;

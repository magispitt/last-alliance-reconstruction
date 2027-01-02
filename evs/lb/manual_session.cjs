"use strict";
function manualSession(game){
 const clone=x=>JSON.parse(JSON.stringify(x)),ok=(v,m)=>{if(!v)throw Error(m)},same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),alive=u=>["fresh","spent"].includes(u.status);
 function create(config){return{schema:"LB-manual-session-v1",config:clone(config),state:game.create(config),journal:[]}}
 function view(session){let s=session.state;return{turn:s.turn,side:s.side,phase:s.phase,commands:s.commands,ended:s.ended,fieldLoser:s.fieldLoser,nextSide:s.ended?null:s.order[s.orderIndex],blockedAttacks:s.blockedAttacks,pending:s.pending??null,board:Array.from({length:4},(_,r)=>Array.from({length:5},(_,c)=>{let z=r*5+c;return{zone:z,terrain:s.terrain[z]??[],lead:s.leads[z]??null,units:s.units.filter(u=>alive(u)&&u.zone===z).map(u=>({id:u.id,code:u.code,side:u.side,facing:u.facing,status:u.status,activated:u.activated})),generals:s.generals.filter(g=>g.status==="active"&&(g.code[1]==="L"?s.units.find(u=>u.id===g.guardId)?.zone:g.zone)===z).map(g=>({id:g.id,code:g.code,side:g.side,activated:g.activated,activationLeft:g.activationLeft,attackLeft:g.attackLeft}))}})),undeployed:s.units.filter(u=>alive(u)&&u.zone===null),removed:s.units.filter(u=>!alive(u)).map(u=>({id:u.id,status:u.status,departure:u.departure??null})),score:game.score(s),...(s.evsTactical?{specialSupport:s.evsTactical.supports.map(x=>({id:x.id,kind:x.kind,host:x.host,side:x.side,budget:x.budget,remaining:x.remaining,used:x.used})),specialPackets:s.evsTactical.packets.map(x=>({id:x.id,target:x.target,quantity:x.quantity,crew:x.crew})),handoffs:s.evsTactical.assignments.filter(x=>["encounter","siege"].includes(x.mode)).map(x=>({id:x.id,system:x.system,reason:x.reason}))}:{})}}
 function apply(session,command,provider=()=>{throw Error("decision required")}){
  ok(command&&typeof command==="object"&&!Array.isArray(command),"command object required");
  const s=clone(session.state),decisions=[];
  // One who answers from the prompt alone, as a replay does for every die, is not handed a copy of the whole game.
  const ask=(kind,context)=>{let prompt={kind,context:clone(context)},answer=provider(clone(prompt),provider.length===1?undefined:clone(s));ok(answer!==undefined,"missing answer for "+kind);decisions.push({prompt,answer:clone(answer)});return clone(answer)};
  const choose=(kind,us,z)=>us.length===1?us[0].id:ask(kind,{zone:z,eligible:us});
  const boolean=(kind,context)=>{let b=ask(kind,context);ok(typeof b==="boolean","boolean decision required");return b};
  let result;
  switch(command.kind){
   case "begin":result=game.begin(s,command.roll,command.weatherRoll,command.options??{});break;
   case "activate":result=game.activate(s,command.ids,command.actions,command.options??{});break;
   case "commander":result=game.moveCommander(s,command.id,command.zone);break;
   case "finish":result=game.finish(s,{chooseLead:(us,z)=>choose("lead",us,z)});break;
   case "attack":result=game.attack(s,context=>ask("attacker",context),{die:()=>ask("die",{}),chooseDefender:(us,z)=>choose("defender",us,z),chooseAllOut:context=>boolean("allOut",context),chooseRally:context=>boolean("rally",context),chooseSupport:context=>ask("support",context),advance:context=>ask("advance",context)});break;
   default:throw Error("unknown command "+command.kind)
  }
  let entry={command:clone(command),decisions,result:result===undefined?null:clone(result)};
  session.state=s;session.journal.push(entry);return clone(entry)
 }
 function exportSession(session){return{schema:session.schema,config:clone(session.config),journal:clone(session.journal),finalState:clone(session.state)}}
 function replay(document){
  ok(document?.schema==="LB-manual-session-v1"&&Array.isArray(document.journal),"unsupported session format");
  let session=create(document.config);
  for(let event of document.journal){ok(Array.isArray(event.decisions),"missing decision transcript");let i=0;let actual=apply(session,event.command,prompt=>{let item=event.decisions[i++];ok(item&&same(item.prompt,prompt),"transcript prompt mismatch at decision "+i);return item.answer});ok(i===event.decisions.length,"unused decision transcript");ok(same(actual,event),"transcript result mismatch")}
  if(document.finalState!==undefined)ok(same(session.state,document.finalState),"final state mismatch");return session
 }
 function preview(session,command){ok(command.kind==="activate","preview only supports activation");let copy={state:clone(session.state),journal:[]};return apply(copy,command).result}
 return{create,view,apply,exportSession,replay,preview}
}
module.exports=manualSession(require("./native_game.cjs"));

module.exports.withGame=manualSession;

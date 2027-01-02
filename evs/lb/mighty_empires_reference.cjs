"use strict";
function strategy(){
 const ok=(v,m)=>{if(!v)throw Error(m)},int=n=>Number.isSafeInteger(n)&&n>=0;
 const phases=["subsistence","scouting","movement","battle","siege","raze","reorganization"],capacity={capital:4,city:2,fortress:1,village:1,barren:0};
 // Mighty Empires (1990), pp15–17. This is an abstract source-rule comparator:
 // no conversion of EVS people or points into a native Warhammer banner.
 function season(year,turn,order){
  ok(int(year)&&Number.isInteger(turn)&&turn>=1&&turn<=6&&Array.isArray(order)&&order.length&&new Set(order).size===order.length&&order.every(x=>typeof x==="string"&&x),"invalid season/initiative");
  return {year,turn,order:[...order],playerIndex:0,phaseIndex:0,complete:false,winterPending:false,phase:phases[0],player:order[0]}
 }
 function advance(s){
  ok(!s.complete&&s.phase===phases[s.phaseIndex]&&s.player===s.order[s.playerIndex],"invalid phase state");
  let x={...s,order:[...s.order]};x.phaseIndex++;
  if(x.phaseIndex===phases.length){x.phaseIndex=0;x.playerIndex++}
  if(x.playerIndex===x.order.length){x.complete=true;x.winterPending=x.turn===6;x.phase=null;x.player=null;return x}
  x.phase=phases[x.phaseIndex];x.player=x.order[x.playerIndex];return x
 }
 // A single player's friendly banners, co-located in a tile at start of turn.
 // Each abstract native banner consumes one supply point. Caller explicitly
 // assigns forage and existing baggage, including transfers, without double use.
 function subsistence({tileType,besieged=false,banners,foraging,baggageAfter}){
  ok(Object.hasOwn(capacity,tileType)&&Array.isArray(banners)&&banners.length&&new Set(banners.map(b=>b.id)).size===banners.length&&banners.every(b=>typeof b.id==="string"&&b.id&&int(b.baggage)&&b.baggage<=6),"invalid abstract banner group");
  ok(Array.isArray(foraging)&&new Set(foraging).size===foraging.length&&foraging.every(id=>banners.some(b=>b.id===id))&&foraging.length<=(besieged?0:capacity[tileType]),"foraging exceeds tile capacity");
  ok(baggageAfter&&Object.keys(baggageAfter).length===banners.length&&banners.every(b=>Object.hasOwn(baggageAfter,b.id)&&int(baggageAfter[b.id])&&baggageAfter[b.id]<=6),"invalid baggage allocation");
  let totalBefore=banners.reduce((n,b)=>n+b.baggage,0),totalAfter=banners.reduce((n,b)=>n+baggageAfter[b.id],0);
  let paid=totalBefore-totalAfter;ok(paid>=0&&paid<=banners.length-foraging.length,"baggage balance mismatch");
  // Forage recipients and baggage-fed recipients are specified by caller via
  // separate deterministic ordering (remaining banners in given order).
  let fedByBaggage=banners.filter(b=>!foraging.includes(b.id)).slice(0,paid).map(b=>b.id),shortfall=banners.filter(b=>!foraging.includes(b.id)&&!fedByBaggage.includes(b.id)).map(b=>b.id);
  return {tileType,besieged,capacity:besieged?0:capacity[tileType],foraging:[...foraging],fedByBaggage,shortfall,baggageBefore:totalBefore,baggageAfter:totalAfter,banners:banners.map(b=>({id:b.id,baggage:baggageAfter[b.id]})),note:"Native abstract banner supply only; shortage is not a calibrated EVS casualty estimate. No strategic stock mutation."}
 }
 function shortfall(roll,lossRoll){
  ok(Number.isInteger(roll)&&roll>=1&&roll<=6&&Number.isInteger(lossRoll)&&lossRoll>=1&&lossRoll<=6,"two valid dice required");
  return {roll,lossRoll,warhammerPointsLost:([50,20,10,5,0,0][roll-1])*lossRoll,note:"Native Warhammer-point loss, not personnel killed. EVS conversion unresolved."}
 }
 return{phases,capacity,season,advance,subsistence,shortfall}
}
module.exports=strategy();

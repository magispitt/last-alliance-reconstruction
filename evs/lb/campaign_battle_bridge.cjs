"use strict";
function bridge(commitment){
 const ok=(v,m)=>{if(!v)throw Error(m)},int=n=>Number.isSafeInteger(n)&&n>=0;
 function prepare(state,battleId,scale,placements,{AL=4,terrain={},startTurn=2,order=[0,1]}={}){
  let a=commitment.allocate(state,battleId,scale);ok(a.eligible,"below native break threshold; choose another scale or ruleset");
  ok(placements&&Object.keys(placements).length===a.units.length&&a.units.every(u=>Object.hasOwn(placements,u.id)),"explicit placement for every counter");
  let units=a.units.map(u=>{let p=placements[u.id];ok(p&&(p.zone===null&&p.facing===null||Number.isInteger(p.zone)&&p.zone>=0&&p.zone<20&&Number.isInteger(p.facing)&&p.facing>=0&&p.facing<4),"invalid placement");return {...u,zone:p.zone,facing:p.facing}});
  return {battleId,scale,allocation:a,config:{units,AL,terrain,startTurn,order,generals:[]},notes:["Ordinary personnel only; no general or special asset mobilisation inferred.","Placement is scenario input; the native game validates legal stacking and terrain."]}
 }
 function settlement(state,prepared,outcome,{eventId,day,reason,assessments,reserveAssessments}){
  let a=commitment.allocate(state,prepared.battleId,prepared.scale);ok(JSON.stringify(a)===JSON.stringify(prepared.allocation),"allocation changed");
  ok(!outcome?.evsAdapted,"adapted battle requires unified special asset settlement (Step 4)");
  ok(outcome&&Array.isArray(outcome.sides)&&outcome.sides.length===2&&[0,1,null].includes(outcome.fieldPossession),"invalid terminal outcome");
  let seen=new Set(),unitStatus={};
  for(let side of outcome.sides){ok([0,1].includes(side.side),"invalid outcome side");for(let k of ["fresh","spent","withdrawn","routed","shattered"]){ok(Array.isArray(side.states[k]),"missing terminal status");for(let id of side.states[k]){ok(!seen.has(id)&&a.units.some(u=>u.id===id&&u.side===side.side),"outcome counter mismatch");seen.add(id);unitStatus[id]=k}}}
  ok(seen.size===a.units.length,"incomplete terminal outcome");
  const expected=Object.entries(a.membership).flatMap(([counter,c])=>c.members.map(m=>({counter,stockId:m.stockId,quantity:m.quantity})));
  ok(Array.isArray(assessments)&&assessments.length===expected.length,"one explicit assessment per counter/stock membership required");
  ok(Array.isArray(reserveAssessments)&&reserveAssessments.length===a.reserves.length,"one explicit assessment per unrepresented reserve required");
  let counts=new Map(),details=[];
  function add(row,report,kind){
   ok(report&&report.counts&&Object.entries(report.counts).every(([k,v])=>commitment.statuses.includes(k)&&k!=="committed"&&k!=="unassessed"&&int(v)),"bad assessment counts");
   let total=Object.values(report.counts).reduce((n,v)=>n+v,0);ok(total<=row.quantity,"assessment exceeds membership");
   let x=counts.get(row.stockId)??{};for(let [k,v] of Object.entries(report.counts))x[k]=(x[k]??0)+v;counts.set(row.stockId,x);
   details.push({...row,kind,terminalStatus:kind==="counter"?unitStatus[row.counter]:null,counts:report.counts,unassessed:row.quantity-total});
  }
  for(let r of expected){let rs=assessments.filter(x=>x.counter===r.counter&&x.stockId===r.stockId);ok(rs.length===1,"duplicate or missing membership assessment");add(r,rs[0],"counter")}
  for(let r of a.reserves){let rs=reserveAssessments.filter(x=>x.stockId===r.stockId);ok(rs.length===1,"duplicate or missing reserve assessment");add(r,rs[0],"unrepresented")}
  const reports=[...counts].map(([stockId,counts])=>({stockId,counts}));
  let next=commitment.settle(state,{battleId:prepared.battleId,eventId,day,reason,reports});
  return {state:next,record:{battleId:prepared.battleId,eventId,day,fieldPossession:outcome.fieldPossession,fieldStatus:outcome.fieldStatus,details,reports,notes:["Assessments supplied explicitly; no tactical terminal status implies a medical disposition.","Field possession does not itself change strategic territory."]}}
 }
 return {prepare,settlement}
}
module.exports=bridge(require("./campaign_commitment.cjs"));

"use strict";
// Standalone movement/general rule primitives; not integrated into lane policy.
function buildBoard(core){
 const fail=m=>{throw Error(m)}, valid=z=>Number.isInteger(z)&&z>=0&&z<20;
 const step=(z,f)=>{if(!valid(z))return null;let x=z%5,y=Math.floor(z/5);x+=[0,1,0,-1][f];y+=[-1,0,1,0][f];return x<0||x>4||y<0||y>3?null:y*5+x};
 const near=z=>[0,1,2,3].map(f=>step(z,f)).filter(valid);
 const t=(s,z)=>s.terrain?.[z]??[];
 const has=(s,z,tags)=>tags.some(x=>t(s,z).includes(x));
 const living=u=>["fresh","spent"].includes(u.status);
 const at=(s,z)=>valid(z)?s.units.filter(u=>living(u)&&u.zone===z):[];
 const occupied=(s,z,side)=>at(s,z).some(u=>u.side===side);
 const parent=u=>core.type(u),sub=u=>u.code.slice(1),vet=u=>u.code[0]==="V",levy=u=>u.code[0]==="L";
 const cap=(s,z)=>has(s,z,["river","shoreline","marsh","woods"])?8:12;
 const weight=us=>us.reduce((n,u)=>n+(levy(u)?2:1),0);
 const movementCost=(s,u,z)=>["HC","LC","CH"].includes(parent(u))&&sub(u)!=="CA"&&(has(s,z,["hill","woods","marsh","fortifiedCamp"])||at(s,z).some(v=>v.side!==u.side&&parent(v)==="EL"))?2:1;
 const isCamp=(s,z)=>has(s,z,["camp","fortifiedCamp"]);
 const forward=s=>s===0?2:0;
 const backrow=s=>s===0?0:3;
 const ownHalf=(z,s)=>s===0?z<10:z>=10;
 function activationPlan(s,ids,actions,opt={}){
  if(!ids.length||new Set(ids).size!==ids.length)fail("empty or duplicate group");
  let us=ids.map(id=>s.units.find(u=>u.id===id));
  if(us.some(u=>!u||!living(u)||u.activated))fail("unit missing, removed or already activated");
  let side=us[0].side,start=us[0].zone,facing=us[0].facing;
  if(us.some(u=>u.side!==side||u.zone!==start||start!==null&&u.facing!==facing))fail("group must begin together");
  let mode=opt.mode??"normal",discount=mode==="discount",double=mode==="double",triple=mode==="triple",specialDeploy=mode==="fastDeployment";
  if(!["normal","discount","double","triple","fastDeployment"].includes(mode))fail("invalid activation mode");
  if((double||triple||specialDeploy)&&us.length!==1)fail("special movement must activate one unit");
  if(triple&&!(us[0].code==="VLE"))fail("treble movement only veteran legionaries");
  if(specialDeploy&&(start!==null||!(parent(us[0])==="EL"||parent(us[0])==="LI"&&!vet(us[0]))))fail("ineligible discounted deployment");
  if(discount&&start===null)fail("discount group cannot deploy");
  let cost=double?(vet(us[0])?1:2):triple?2:specialDeploy?1:core.groupCost(us,discount);
  let left=us.map(u=>core.moveAllowance(u)*(double||specialDeploy?2:triple?3:1)),free=us.map(u=>specialDeploy?0:parent(u)==="LI"?1:parent(u)==="LC"?2:0);
  let removals=[],removed=new Set(),remaining=()=>us.filter(u=>!removed.has(u.id)),removeScythed=(z,reason)=>{for(let u of remaining().filter(u=>sub(u)==="SCH")){removed.add(u.id);removals.push({id:u.id,zone:z,facing,reason})}};
  let initialFacing=facing,zone=start, deployed=start===null, enteredOccupied=false, enteredCamp=false, moved=false, turned=false, attack=null, exit=false, visits=[], mustAlign=null;
  const outside=(z)=>at(s,z).filter(u=>!ids.includes(u.id));
  const pay=(charges)=>{for(let i=0;i<us.length;i++){if(removed.has(us[i].id))continue;left[i]-=charges[i];if(left[i]<0)fail("movement allowance exceeded")}};
  const enemy=z=>occupied(s,z,1-side);
  const friendly=z=>outside(z).filter(u=>u.side===side);
  function enter(z){
   if(!valid(z)||has(s,z,["impassable"])||enemy(z))fail("cannot enter destination");
   let friends=friendly(z);if(friends.length)removeScythed(z,"scythed-entered-friendly-zone");if(weight(friends)+weight(remaining())>cap(s,z))fail("stacking exceeded");
   if(friends.length){enteredOccupied=true;mustAlign=friends[0].facing}
   zone=z;visits.push(z);
  }
  for(let i=0;i<actions.length;i++){
   let a=actions[i];if(attack||exit||!remaining().length)fail("activation already ended");if(mustAlign!==null&&facing!==mustAlign&&a.kind!=="turn")fail("must immediately align on entry");
   if(a.kind==="deploy"){
    if(zone!==null||i!==0||discount)fail("deployment must begin activation");
    let row=backrow(side),z=a.zone,col=z%5;let forwardDir=forward(side),allFast=us.every(u=>["HC","LC","CH"].includes(parent(u)));
    if(!valid(z)||Math.floor(z/5)!==row)fail("not deployment row");
    let wide=s.turn===1||s.surprised?.[side];
    if(col===0||col===4||(!wide&&col!==2))fail("invalid rear deployment zone");
    let sideways=wide&&allFast&&(col===1&&a.facing===3||col===3&&a.facing===1);
    if(a.facing!==forwardDir&&!sideways)fail("invalid rear deployment facing");
    facing=a.facing;
    if(s.surprised?.[side]&&((s.deployedWeight?.[side]??0)+us.reduce((n,u)=>n+(s.turn===1&&["HI","EL"].includes(parent(u))?2:1),0)>4))fail("surprise deployment cap");
    enter(z);pay(us.map(()=>has(s,z,["camp"])&&!has(s,z,["fortifiedCamp"])?0:1));moved=true;
   } else if(a.kind==="turn"){
    if(zone===null||specialDeploy&&parent(us[0])==="LI")fail("cannot turn here");
    if(![0,1,2,3].includes(a.facing)||a.facing===facing)fail("bad facing");
    if(enteredOccupied&&mustAlign!==null&&a.facing!==mustAlign)fail("must align with occupied zone");
    let old=facing,newf=a.facing,delta=(newf-old+4)%4;removeScythed(zone,"scythed-facing-change");
    let initial=zone===start&&!moved&&!turned;
    let about=initial&&delta===2&&remaining().every(u=>sub(u)!=="HO")&&!enemy(step(zone,(old+1)%4))&&!enemy(step(zone,(old+3)%4));
    if(about){let back=step(zone,newf);if(valid(back)&&(enemy(back)||near(back).some(enemy)))about=false}
    let faceAttack=initial&&!enemy(step(zone,initialFacing))&&enemy(step(zone,newf))&&actions[i+1]?.kind==="attack";
    let charges=us.map((u,k)=>{if(about||faceAttack)return 0;if(free[k]>0){free[k]--;return 0}return 1});
    pay(charges);facing=newf;turned=true;if(enteredOccupied)mustAlign=null;
    if(remaining().length&&friendly(zone).some(u=>u.facing!==facing)&&actions[i+1]?.kind!=="move")fail("cannot leave incompatible facing in occupied zone");
   } else if(a.kind==="move"){
    if(zone===null||discount||enteredOccupied||enteredCamp)fail("movement prohibited");
    let z=step(zone,facing);if(!valid(z))fail("off board use exit");
    if(deployed&&!ownHalf(z,side))fail("deployment cannot cross midline");
    pay(us.map(u=>movementCost(s,u,z)));enter(z);moved=true;enteredCamp=isCamp(s,z);
   } else if(a.kind==="attack"){
    if(zone===null||double||triple||specialDeploy||deployed||enteredOccupied||enteredCamp)fail("attack prohibited");
    let dest=step(zone,facing);if(!valid(dest)||!enemy(dest))fail("no enemy ahead");
    if(friendly(zone).length)fail("attack must include entire zone");
    let frontrow=side===0?2:1;if(turned&&!ownHalf(zone,side)&&(zone%5===0||zone%5===4||Math.floor(zone/5)!==frontrow)&&Math.floor(dest/5)===frontrow&&dest%5>=1&&dest%5<=3)fail("turning attack into enemy centre prohibited");
    pay(us.map(u=>movementCost(s,u,dest)));attack={from:zone,to:dest,discount,movedOrTurned:moved||turned};
   } else if(a.kind==="exit"){
    if(zone===null||discount||enteredOccupied||enteredCamp||has(s,zone,["shoreline"])||valid(step(zone,facing)))fail("cannot exit");
    pay(us.map(()=>1));exit=true;
   } else fail("unknown action "+a.kind);
  }
  if(zone===null)fail("undeployed group must deploy");
  if(!exit&&remaining().length&&friendly(zone).some(u=>u.facing!==facing))fail("end facing mismatch");
  return{side,ids:remaining().map(u=>u.id),removals,cost,zone,facing,moved,turned,attack,exit,remainingMoves:left,visits,deployed,mode};
 }
 function generalExemption(g){return ({U:1,T:2,A:2,I:4,B:4})[g.code[0]]}
 function rally(g,u,roll,{ownGuard=false,leaderHasHopliteGuard=false,enemyTurn=true,ownAllOut=false,eligible=true}={}){
  let leader=g.code[1]==="L",q=g.code[0],allowed=g.status==="active"&&!g.closeShave&&q!=="T"&&enemyTurn&&!ownAllOut&&eligible&&!levy(u)&&!["LI","EL"].includes(parent(u))&&sub(u)!=="SCH"&&(leader||u.status==="spent");
  if(!allowed)return{allowed:false,success:false,killed:false,closeShave:false,mandatory:false};
  let killed=leader?roll===2||roll===3&&["U","A"].includes(q):roll<=3||roll===4&&["U","A"].includes(q);
  let closeShave=leader&&roll===3&&["I","B"].includes(q);
  let target=({U:10,A:9,I:9,B:8})[q];
  return{allowed:true,success:!killed&&roll>=target,killed,closeShave,mandatory:leader&&(ownGuard||leaderHasHopliteGuard&&sub(u)==="HO")};
 }
 function leaderGuardBonus(g,u){return generalExemption(g)>=2*core.bonusCost(u,true)?2:generalExemption(g)>=core.bonusCost(u,true)?1:0}
 return {step,near,cap,movementCost,activationPlan,generalExemption,rally,leaderGuardBonus};
}
module.exports=buildBoard(require("./native_core.cjs"));

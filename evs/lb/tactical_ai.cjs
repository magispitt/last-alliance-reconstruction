"use strict";
// Native LB opponent. Heuristic choices only: the native engine remains the sole rules authority.
// No future dice, scripted historical winner, hidden bonuses or campaign casualty inference.
function build(C,B,G,O){
 const clone=x=>JSON.parse(JSON.stringify(x)),alive=u=>u&&["fresh","spent"].includes(u.status),fresh=u=>u.status==="fresh",valid=z=>Number.isInteger(z)&&z>=0&&z<20,sub=u=>u.code.slice(1),type=u=>C.type(u),vet=u=>u.code[0]==="V",levy=u=>u.code[0]==="L",wt=u=>levy(u)?2:1;
 const at=(s,z,i)=>valid(z)?s.units.filter(u=>alive(u)&&u.zone===z&&(i===undefined||u.side===i)):[],by=(s,id)=>s.units.find(u=>u.id===id),gz=(s,g)=>g.code[1]==="L"?by(s,g.guardId)?.zone:g.zone,active=g=>g.status==="active",gs=(s,i)=>s.generals.filter(g=>g.side===i&&active(g)),tags=(s,z,...t)=>t.some(k=>(s.terrain[z]??[]).includes(k)),dist=(a,b)=>Math.abs(a%5-b%5)+Math.abs((a/5|0)-(b/5|0)),edge=z=>z%5===0||z%5===4||z<5||z>=15;
 const value=u=>C.value(u),sum=(xs,f)=>xs.reduce((n,x)=>n+f(x),0),forward=i=>i?0:2,back=i=>i?2:0,home=i=>i?3:0,front=(s,u)=>B.step(u.zone,u.facing),facing=(z,t)=>[0,1,2,3].find(f=>B.step(z,f)===t);
 // How a side spreads out, found by playing the settings against each other: it forms up in three bodies, a centre and
 // two wings, whatever its size. In one zone each counter more than such a body is worth `crowd`, and a single counter
 // that goes up to the enemy alone costs `lone`. "massed" is the earlier player, which put everybody in the centre.
 const spread={crowd:-.2,lone:3},massed={wing:Infinity,crowd:.9,lone:0};
 const profiles={balanced:{allOut:.75,bonus:.38,attack:1,retreat:false},aggressive:{allOut:.4,bonus:.22,attack:1.18,retreat:false},cautious:{allOut:1.25,bonus:.53,attack:.88,retreat:false},withdraw:{allOut:2,bonus:1,attack:0,retreat:true}};
 function options(opt={}){let style=opt.style??"balanced";if(!profiles[style])throw Error("unknown AI style");return {...spread,...profiles[style],...(opt.massed?massed:{}),...opt,style}}
 function dice(seed){if(!Number.isInteger(seed))throw Error("integer seed required");let x=seed>>>0;return()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return 1+Math.floor(x/4294967296*6)}}
 const opposing=(s,z,i)=>[0,1,2,3].map(f=>at(s,B.step(z,f),1-i).length>0);
 function ctx(s,a,d,p,lead,half,bon,helper){
  let {from,to}=p,def=at(s,to,d.side),e=opposing(s,from,a.side),af=p.facing??a.facing;
  return {lead,halfWeight:half,bonus:bon>=1,guardSecondBonus:bon>=2,pairedFreshAverage:helper,surrounded:e[0]&&e[2]||e[1]&&e[3],defenderNotFacing:B.step(to,d.facing)!==from,defenderFacingAway:af===d.facing,defenderHasFreshMobile:def.some(u=>fresh(u)&&["LI","HC","LC","CH"].includes(type(u))),enemyHopliteStayed:def.some(u=>sub(u)==="HO"&&u.entered!==s.serial-1),phalanxFlankedOrTerrain:B.near(from).some(w=>w!==to&&at(s,w,d.side).length)||tags(s,from,"camp","fortifiedCamp","woods","marsh","hill","stream","river","shoreline")||tags(s,to,"camp","fortifiedCamp","woods","marsh","hill","stream","river","shoreline"),edgeBoth:edge(from)&&edge(to),downhill:tags(s,from,"hill")&&!tags(s,to,"hill"),intoRiver:!tags(s,from,"river")&&tags(s,to,"river"),movedOrTurned:p.movedOrTurned,roughTerrain:tags(s,p.start,"woods","marsh","hill","fortifiedCamp")||tags(s,to,"woods","marsh","hill","fortifiedCamp"),ownFortifiedCamp:from===s.campZones[a.side]&&tags(s,from,"fortifiedCamp"),enemyIndianElephant:def.some(u=>u.code==="IEL"),fatigued:s.fatigued[a.side],wet:s.wet,streamOrRiver:tags(s,from,"stream","river"),screen:type(d)==="LI"&&def.every(fresh)&&def.some(u=>type(u)==="HI")};
 }
 function allOut(a,d,r,opt,s){
  if(!fresh(a)||sub(a)==="SCH"||type(d)==="LC"&&!["LI","LC"].includes(type(a)))return false;
  let kill=!fresh(d)||levy(d)&&r.delta===3,guard=gs(s,a.side).some(g=>g.guardId===a.id);
  return (kill?1.85:1)*(value(d)/value(a))*(guard?.65:1)>opt.allOut;
 }
 function expect(s,a,d,c,opt){
  if(sub(d)==="SCH")return .8;
  let total=0;
  for(let roll=2;roll<=12;roll++){let n=6-Math.abs(7-roll),r=C.attackResult(a,d,roll,c);if(allOut(a,d,r,opt,s))r=C.attackResult(a,d,roll,{...c,allOut:true});total+=n*(r.hits*(fresh(d)?1:1.35)*(value(d)/3)-(r.allOut?.28*value(a)/3:0))}
  return total/36;
 }
 function forecast(s,a,d,c,opt,p,reserved=0){
  let plain=expect(s,a,d,c,opt);if(!s.evsTactical)return plain;
  const R=require("./evs_tactical_rules.cjs"),attacker={...a,zone:p.from},defender={...d,zone:p.to};
  // Local pre-roll forecast. For future movement this is conservative:
  // attachment hosts are evaluated at their currently known position.
  let eligible=R.candidates(s,attacker,defender,c,reserved,a.side),off=eligible.length?answer(s,{kind:"support",context:{side:a.side,offensive:true,attacker,defender,context:c,eligible,net:0}},opt):null;
  eligible=R.candidates(s,attacker,defender,c,reserved,d.side);
  let def=eligible.length?answer(s,{kind:"support",context:{side:d.side,offensive:false,attacker,defender,context:c,eligible,net:off?1:0}},{}):null;
  let net=+!!off-+!!def;if(!net)return plain;
  let total=0;for(let roll=2;roll<=12;roll++){let n=6-Math.abs(7-roll),r=C.attackResult(a,d,roll+net,c);if(allOut(a,d,r,opt,s))r=C.attackResult(a,d,roll+net,{...c,allOut:true});total+=n*(r.hits*(fresh(d)?1:1.35)*value(d)/3-(r.allOut?.28*value(a)/3:0))}
  return total/36-(off?.10:0);
 }
 function leadChoice(s,us,z){
  // Retain resilient fresh screens; preserve guards when alternatives can absorb damage.
  const rank=u=>(fresh(u)?5:0)+(type(u)==="LI"&&fresh(u)&&us.some(v=>type(v)==="HI")?1.7:0)+(sub(u)==="CA"?1:0)+(u.code==="ALE"&&fresh(u)?1:0)-(levy(u)?1.5:0)-(gs(s,u.side).some(g=>g.guardId===u.id)?2:0)+.12*value(u);
  return [...us].sort((a,b)=>rank(b)-rank(a))[0].id;
 }
 function attackChoice(s,x,opt){
  let lead=x.performed.length===0,p=s.pending,d=x.defender;let best;
  for(let v of x.choices){let a=by(s,v.id)??v;for(let bonus of v.optionalBonusAffordable&&v.mandatoryBonus===0?[false,true]:[false]){
   let helper=v.helperIds.find(id=>{let u=by(s,id);return u&&x.used+v.weight+C.weight(u)/2>x.limit});
   let c=ctx(s,a,d,p,lead,v.halfWeight,v.mandatoryBonus||+bonus,!!helper);
   let utility=forecast(s,a,d,c,opt,p,bonus?(v.bonusCommands??2):0)/(lead?Math.max(.75,v.weight):v.weight);
   let pay=bonus?(v.bonusCommands??2):0;
   // Prefer preserving commands while other zones have not activated.
   let reserve=s.units.some(u=>alive(u)&&u.side===a.side&&!u.activated&&u.zone!==p.from);
   utility-=pay*opt.bonus*(reserve?1:.4);if(lead&&a.id===p.initialLead)utility+=.025;
   if(!best||utility>best.utility)best={id:a.id,bonus,...(helper?{helperId:helper}:{}),utility};
  }}let {utility,...answer}=best;return answer;
 }
 function rallyChoice(s,g,u){
  let rv=B.rally(g,u,12,{ownGuard:g.guardId===u.id,leaderHasHopliteGuard:sub(by(s,g.guardId)??{code:"AHI"})==="HO"});if(!rv.allowed)return false;if(rv.mandatory)return true;
  let save=0,risk=0;for(let i=2;i<=12;i++){let n=6-Math.abs(7-i),r=B.rally(g,u,i);save+=n*+r.success;risk+=n*(+r.killed+.3*+r.closeShave)}
  let local=at(s,u.zone,u.side),gain=value(u)*(fresh(u)?.65:1.6)+(local.length===1?4:0);
  return save*gain>risk*C.generalValue(g)*1.5;
 }
 function advanceChoice(s,x,opt){
  if(opt.retreat)return {ids:[],commander:false};
  let side=s.side,enemy=1-side,hopBlocked=B.near(x.from).some(w=>at(s,w,enemy).some(u=>type(u)==="HI")),cap=B.cap(s,x.to),ids=[],leader=null;
  let generalAt=gs(s,side).find(g=>gz(s,g)===x.to),candidates=x.units.filter(u=>(!x.discount||u.id===x.lead)&&!(sub(u)==="HO"&&hopBlocked));
  let targetThreat=sum(B.near(x.to),z=>at(s,z,enemy).filter(u=>front(s,u)===x.to).length);
  let fromThreat=sum(B.near(x.from),z=>at(s,z,enemy).length);
  candidates.sort((a,b)=>Number(fresh(b))-Number(fresh(a))||value(b)-value(a));
  for(let u of candidates){let g=gs(s,side).find(g=>g.guardId===u.id);
   if(wt(u)>cap||g&&(generalAt||leader))continue;
   // Maintain a threatened origin and do not send an isolated spent unit into a strong counterattack.
   if(x.units.length>1&&ids.length>=x.units.length-1&&fromThreat&&x.from===s.keyZones[side])continue;
   if(!fresh(u)&&targetThreat>2&&ids.length===0&&x.to!==s.keyZones[enemy])continue;
   ids.push(u.id);cap-=wt(u);if(g)leader=g;
  }
  let commander=!!x.commander&&!leader&&!generalAt&&ids.length>0&&(ids.length===x.units.length||ids.length>=2&&fromThreat===0);
  // A commander who stays must retain friendly company if possible.
  if(x.commander&&!commander&&ids.length===x.units.length)ids.pop();
  return {ids,commander};
 }
 function answer(s,p,opt={}){
  opt=options(opt);let x=p.context;
  switch(p.kind){
   case "attacker":return attackChoice(s,x,opt);
   case "defender":case "lead":return leadChoice(s,x.eligible,x.zone);
   case "allOut":return allOut(x.attacker,x.defender,x.result,opt,s);
   case "rally":return rallyChoice(s,x.general,x.unit);
   case "advance":return advanceChoice(s,x,opt);
   case "support":{let best=null,bestScore=0;for(let e of x.eligible){let gain=0;for(let roll=2;roll<=12;roll++){let n=6-Math.abs(7-roll),base=C.attackResult(x.attacker,x.defender,roll+x.net,x.context).hits,next=C.attackResult(x.attacker,x.defender,roll+x.net+(x.offensive?1:-1),x.context).hits;gain+=n*(x.offensive?next-base:base-next)/36}let utility=gain*(fresh(x.defender)?1:1.7)*value(x.defender)/3-e.cost*opt.bonus*.30-(e.remaining===1?.035:0);if(utility>bestScore){bestScore=utility;best=e.id}}return best;}
   default:throw Error("AI cannot answer "+p.kind);
  }
 }
 function reversalSide(s){if(s.phase==="ready"&&s.orderIndex===0&&s.turn>1&&!s.reversed&&!s.dust&&!s.initialBrilliant.every(Boolean)&&gs(s,s.order[1]).some(g=>g.code[0]==="B"))return s.order[1];return null}
 function wantsReverse(s,i){if(reversalSide(s)!==i)return false;
  let enemy=1-i,opportunities=s.units.filter(u=>alive(u)&&u.side===i&&valid(u.zone)&&!s.previousAttacks.includes(u.zone)&&at(s,front(s,u),enemy).length).length;
  return s.turn>=3&&(opportunities>=2||s.turn>=5);
 }
 function beginOptions(s,side,weatherRoll){if(s.dust&&s.orderIndex===0&&s.turn>1&&Number.isInteger(weatherRoll))side=(weatherRoll>=4?[...s.scenarioOrder].reverse():s.scenarioOrder)[0];let g=gs(s,side).filter(g=>!g.shavePending).sort((a,b)=>B.generalExemption(b)-B.generalExemption(a))[0];return {...(wantsReverse(s,side)?{reverse:true}:{}),...(g?{exemptionGeneral:g.id}:{})}}
 function groupCandidates(s,us,wing=Infinity){
  let out=[],seen=new Set(),add=a=>{if(!a.length)return;let k=a.map(u=>u.id).sort().join("|");if(!seen.has(k)){seen.add(k);out.push(a)}};
  let guard=u=>gs(s,u.side).some(g=>g.guardId===u.id),key=u=>u.code+":"+u.status+":"+guard(u)+":"+(s.startLeads[u.zone]===u.id);
  add(us);let map=new Map();
  for(let u of us){let k=key(u);if(!map.has(k))map.set(k,[]);map.get(k).push(u)}
  for(let a of map.values()){add(a.slice(0,1));add(a.slice(0,2));add(a.slice(0,4));add(a)}
  let fast=us.filter(u=>C.moveAllowance(u)===2);add(fast);add(us.filter(u=>!fast.includes(u)));
  if(us.length>2){add(us.filter(fresh));add(us.filter(u=>!fresh(u)));add(us.filter(u=>!guard(u)))}
  // Before they deploy: also a mixed body no larger than one zone can use, with every kind in proportion.
  if(us.length>wing){const kinds=[...map.values()].sort((a,b)=>b.length-a.length);
   for(const size of new Set([wing,wing-1,Math.ceil(us.length/2),Math.ceil(us.length/3)])){if(size<2||size>=us.length)continue;const got=[],taken=kinds.map(()=>0);
    while(got.length<size){let k=-1,most=-Infinity;kinds.forEach((a,i)=>{const lack=size*a.length/us.length-taken[i];if(taken[i]<a.length&&lack>most){most=lack;k=i}});got.push(kinds[k][taken[k]++])}add(got)}}
  return out;
 }
 function estimateAttack(s,p,us,ex,opt){
  let {from,to,discount}=p.attack,enemy=1-us[0].side,ds=at(s,to,enemy),d=ds.find(u=>u.id===s.leads[to])??ds[0];if(!d)return 0;
  let e=opposing(s,from,us[0].side),limit=s.AL+(B.near(from).some(z=>z!==to&&at(s,z,enemy).length)&&!(e[0]&&e[2]||e[1]&&e[3])?1:0);
  if(tags(s,from,"stream","river","shoreline")&&tags(s,to,"stream","river","shoreline"))limit=Math.ceil(limit/2);
  let used=0,score=0,remaining=us.filter(u=>p.ids.includes(u.id)),geom={...p.attack,start:us[0].zone,facing:p.facing};
  for(let k=0;k<remaining.length+8&&remaining.length;k++){
   let lead=k===0,choices=remaining.filter(u=>!lead||!remaining.some(v=>sub(v)==="SCH")||sub(u)==="SCH");
   if(lead&&choices.some(u=>type(u)!=="LI"||fresh(u)))choices=choices.filter(u=>type(u)!=="LI"||fresh(u));
   let best;for(let u of choices){let w=C.weight(u,lead&&u.id===s.startLeads[from]),half=used+w>limit;if(half&&used+w/2!==limit)continue;if(half)w/=2;
    let cost=C.bonusCost(u,lead),bon=ex>=cost?1:0;
    let v=forecast(s,u,d,ctx(s,u,d,geom,lead,half,bon,false),opt,geom);
    if(!best||v/w>best.v/best.w)best={u,w,v,cost:bon*cost};
   }
   if(!best)break;score+=best.v;used+=best.w;ex-=best.cost;remaining=remaining.filter(u=>u!==best.u);if(discount)break;
  }
  return score;
 }
 function select(s,opt={}){
  opt=options(opt);if(s.phase!=="acting"||s.ended||s.pending)throw Error("AI select requires active, uncommitted turn");
  let side=s.side,enemy=1-side,own=s.units.filter(u=>alive(u)&&u.side===side),foes=s.units.filter(u=>alive(u)&&u.side===enemy&&valid(u.zone)),ready=own.filter(u=>!u.activated),generals=gs(s,side);
  const wing=opt.wing??Math.max(2,Math.ceil(s.units.filter(u=>u.side===side).length/3));
  let retreat=opt.retreat||opt.allowRetreat&&C.breakWeight(own)<Math.max(3,C.breakWeight(s.units.filter(u=>u.side===enemy))*.35)&&s.turn>=4;
  let index=Array.from({length:20},(_,z)=>at(s,z)),targets=[...new Set(foes.map(u=>u.zone))],goal=s.keyZones[enemy],nearGoal=z=>targets.length?Math.min(...targets.map(t=>dist(z,t))):dist(z,goal),frontThreat=z=>sum(B.near(z),w=>index[w].filter(u=>u.side===enemy&&front(s,u)===z).length);
  let ranked=[],seen=new Set(),considered=0;
  function consider(us,actions,mode){
   let start=us[0].zone,ids=us.map(u=>u.id),attached=generals.find(g=>g.guardId&&ids.includes(g.guardId)),comm=generals.find(g=>g.code[1]==="C"&&!g.activated&&g.zone===start);
   if(attached?.activated)return;
   let p;try{p=B.activationPlan(s,ids,actions,{mode})}catch{return}
   considered++;if(p.attack&&(s.attackedZones.includes(p.attack.from)||s.blockedAttacks.includes(p.attack.from)||retreat))return;
   let available=s.commands+sum(generals.filter(g=>!g.activated&&!g.shavePending&&g.startZone===start),g=>g.activationLeft??0);if(p.cost>available)return;
   for(let g of comm&&!attached?[comm,null]:[attached??null]){
    let opts={mode,...(g&&g.code[1]==="C"?{commander:g.id}:{})};
    if(g&&[...p.visits,p.zone].some(z=>valid(z)&&generals.some(h=>h!==g&&gz(s,h)===z)))continue;
    let sig=ids.join("|")+":"+mode+":"+p.zone+":"+p.facing+":"+p.attack?.to+":"+p.exit+":"+g?.id+":"+p.removals.map(v=>v.id).join()+":"+p.moved+":"+p.turned;
    if(seen.has(sig))continue;seen.add(sig);
    let n=p.ids.length,z=p.zone,f=p.facing,paid=Math.max(0,p.cost-(available-s.commands)),score=-.65*paid-.12*p.cost-4*p.removals.length;
    if(p.exit){if(!retreat)continue;score+=10+n*3-(g?1:0)}
    else if(retreat){if(!valid(start))continue;score+=4*n*(Math.abs((start/5|0)-home(side))-Math.abs((z/5|0)-home(side)))+(f===back(side)?1.1:0)-(start===z?.25:0)-.5*frontThreat(z);}
    else if(p.attack){
     let gain=estimateAttack(s,p,us,g?.attackLeft??0,opt);score+=opt.attack*(2.5+4.5*gain)+.12*n;
     if(p.attack.to===goal)score+=1.5;if(p.attack.to===s.campZones[enemy])score+=1;
     if(p.attack.to===s.keyZones[side])score+=1.4;
     if(g&&g.code[1]==="C")score+=.25;
     if(start!==z)score+=.3;
    }else{
     let enemyAhead=index[B.step(z,f)]?.some(u=>u.side===enemy),adj= B.near(z).filter(w=>index[w].some(u=>u.side===enemy)),oldAdj=valid(start)?B.near(start).filter(w=>index[w].some(u=>u.side===enemy)):[];
     let friendly=index[z].filter(u=>u.side===side&&!ids.includes(u.id));
     const room=Math.max(0,Math.min(n,wing-friendly.length));
     if(start===null)score+=3.3+room*.9+(n-room)*opt.crowd+(side===0?z/5|0:3-(z/5|0))*.5;
     else {if(n+friendly.length<2&&own.length>=4&&nearGoal(z)<=1)score-=opt.lone;score+=Math.min(n,5)*.65*(nearGoal(start)-nearGoal(z))+.45*(dist(start,goal)-dist(z,goal));if(z===start&&f===us[0].facing)continue;}
     if(enemyAhead)score+=1.7+Math.min(3,n)*.35;if(valid(start)&&front(s,us[0])!==null&&index[front(s,us[0])].some(u=>u.side===enemy))score-=2.1;
     // Avoid needlessly leaving own key open; seek enemy rear/flank pressure and guard friendly rear.
     if(z===goal&&start!==z)score+=3;if(z===s.campZones[enemy]&&start!==z)score+=4;
     if(z===s.keyZones[side]&&start!==z&&!friendly.length)score+=1.1;
     if(start===s.keyZones[side]&&z!==start&&index[start].every(u=>ids.includes(u.id)))score-=1.6;
     if(enemyAhead&&adj.some(w=>index[w].some(u=>u.side===enemy&&B.step(w,u.facing)!==z)))score+=1.2;
     score+=.45*(adj.length-oldAdj.length)-.42*Math.max(0,frontThreat(z)-Math.max(1,n))-.32*friendly.length;
     if(g&&g.code[1]==="C")score+=.25;
    }
    // Don't abandon a commander who has already acted.
    if(valid(start)&&start!==z&&index[start].filter(u=>u.side===side).every(u=>ids.includes(u.id))&&generals.some(h=>h.code[1]==="C"&&h!==g&&h.zone===start&&h.activated))score-=12;
    if(score>.05)ranked.push({score,command:{kind:"activate",ids,actions,options:opts}});
   }
  }
  const T=f=>({kind:"turn",facing:f}),M={kind:"move"},A={kind:"attack"},X={kind:"exit"};
  function paths(us,mode,start,f,prefix=[],moves=0,visited=new Set([start])){
   let max=Math.min(...us.map(u=>C.moveAllowance(u)))*(mode==="double"||mode==="fastDeployment"?2:mode==="triple"?3:1),canAttack=mode==="normal"||mode==="discount";
   for(let d of [f,(f+1)%4,(f+3)%4,(f+2)%4]){
    let a=d===f?prefix:[...prefix,T(d)],z=B.step(start,d);
    if(d!==f&&a.length)consider(us,a,mode);
    if(!valid(z)){if(retreat)consider(us,[...a,X],mode);continue}
    if(index[z].some(u=>u.side===enemy)){if(canAttack)consider(us,[...a,A],mode);continue}
    if(mode==="discount"||moves>=max||visited.has(z))continue;
    let next=[...a,M];consider(us,next,mode);
    // Occupied destinations may require a final alignment, but may not be passed through.
    if(index[z].length){let align=index[z][0].facing;if(align!==d)consider(us,[...next,T(align)],mode);continue}
    if(tags(s,z,"camp","fortifiedCamp","impassable"))continue;
    // Only extend a legal prefix; final turn/attack can still be tested at its destination.
    let ok=false;try{B.activationPlan(s,us.map(u=>u.id),next,{mode});ok=true}catch{}
    if(ok&&moves+1<max+1)paths(us,mode,z,d,next,moves+1,new Set([...visited,z]));
   }
  }
  for(let z=0;z<20;z++){let us=ready.filter(u=>u.zone===z);if(!us.length)continue;
   for(let group of groupCandidates(s,us)){
    let modes=["normal"];if(group.length>1)modes.push("discount");if(group.length===1){modes.push("double");if(group[0].code==="VLE")modes.push("triple")}
    for(let mode of modes)paths(group,mode,z,group[0].facing);
   }
  }
  if(!retreat){let off=ready.filter(u=>u.zone===null);for(let group of groupCandidates(s,off,wing)){
   let modes=group.length===1?["normal","double",...(group[0].code==="VLE"?["triple"]:[]),...(type(group[0])==="LI"||type(group[0])==="EL"?["fastDeployment"]:[])]:["normal"];
   for(let mode of modes)for(let col of [2,1,3]){let z=home(side)*5+col;for(let f of [forward(side),...(col===1?[3]:col===3?[1]:[])]){
    let a=[{kind:"deploy",zone:z,facing:f}];consider(group,a,mode);try{B.activationPlan(s,group.map(u=>u.id),a,{mode});paths(group,mode,z,f,a,0,new Set([z]))}catch{}
   }}
  }}
  for(let g of generals.filter(g=>g.code[1]==="C"&&!g.activated)){
   let current=valid(g.zone)?index[g.zone].filter(u=>u.side===side):own.filter(u=>u.zone===null);
   let rank=z=>{let us=index[z].filter(u=>u.side===side);return us.length*.65+Math.min(3,B.near(z).filter(w=>index[w].some(u=>u.side===enemy)).length)*1.2+ (z===s.keyZones[side]?.5:0)-Math.max(0,frontThreat(z)-us.length)*1.2};
   for(let z=0;z<20;z++)if(z!==g.zone&&index[z].some(u=>u.side===side)&&!generals.some(h=>h!==g&&gz(s,h)===z)){
    let score=!current.length?30+rank(z):rank(z)-(valid(g.zone)?rank(g.zone):1)-1.8;if(score>.05)ranked.push({score,command:{kind:"commander",id:g.id,zone:z}});
   }
   if(retreat&&!current.length&&!index.some(us=>us.some(u=>u.side===side)))ranked.push({score:1,command:{kind:"commander",id:g.id,zone:null}});
  }
  ranked.sort((a,b)=>b.score-a.score);
  // Verify against authoritative engine, not just board planner. No actual dice are consumed.
  for(let x of ranked){let t=clone(s);try{let c=x.command;if(c.kind==="activate")G.activate(t,c.ids,c.actions,c.options);else G.moveCommander(t,c.id,c.zone);return {...x,considered,legalCandidates:ranked.length}}catch{}}
  return {command:{kind:"finish"},score:0,considered,legalCandidates:ranked.length};
 }
 function takeTurn(s,die,opt={},defense={}){
  opt=options(opt);let actions=0,attacks=0,hits=0,trace=[];
  while(!s.ended&&s.phase==="acting"){
   if(actions>100)throw Error("AI turn action bound exceeded");
   if(s.pending){let p=s.pending,result=G.attack(s,x=>answer(s,{kind:"attacker",context:x},opt),{die,chooseDefender:defense.nativeDefault?undefined:(eligible,zone)=>answer(s,{kind:"defender",context:{eligible,zone}},defense),chooseAllOut:x=>answer(s,{kind:"allOut",context:x},opt),chooseRally:defense.nativeDefault?()=>!!defense.rally:x=>answer(s,{kind:"rally",context:x},defense),chooseSupport:x=>answer(s,{kind:"support",context:x},x.side===s.side?opt:defense),advance:x=>answer(s,{kind:"advance",context:x},opt)});attacks+=result.length;hits+=sum(result,x=>x.hits);trace.push({turn:s.turn,side:s.side,from:p.from,to:p.to,attacks:result.length,hits:sum(result,x=>x.hits)});continue}
   let {command:c}=select(s,opt);if(c.kind==="finish"){G.finish(s,{chooseLead:(eligible,zone)=>leadChoice(s,eligible,zone)});break}
   if(c.kind==="activate")G.activate(s,c.ids,c.actions,c.options);else G.moveCommander(s,c.id,c.zone);actions++;
  }return {actions,attacks,hits,trace};
 }
 function play(fixture,seed,opt={}){
  let s=G.create(fixture.config??fixture),die=dice(seed),actions=0,attacks=0,trace=[],turns=0;
  while(!s.ended){let side=s.order[s.orderIndex],rev=reversalSide(s);if(rev!==null&&wantsReverse(s,rev))side=rev;let roll=die(),weatherRoll=die();G.begin(s,roll,weatherRoll,beginOptions(s,side,weatherRoll));let x=takeTurn(s,die,opt.sides?.[s.side]??opt,opt.sides?.[1-s.side]??opt);actions+=x.actions;attacks+=x.attacks;trace.push(...x.trace);if(++turns>20)throw Error("AI battle turn bound exceeded")}
  G.validate(s);return {outcome:O.metrics(s),score:G.score(s),turns,actions,attacks,trace,initialFV:s.initial,state:s};
 }
 return {context:ctx,select,answer,beginOptions,reversalSide,wantsReverse,takeTurn,play,dice};
}
module.exports=build(require("./native_core.cjs"),require("./native_board.cjs"),require("./native_game.cjs"),require("./campaign_outcome.cjs"));
module.exports.withGame=game=>build(require("./native_core.cjs"),require("./native_board.cjs"),game,require("./campaign_outcome.cjs"));

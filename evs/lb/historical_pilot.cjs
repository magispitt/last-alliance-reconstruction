"use strict";
// Diagnostic greedy player, no historical predictive claim.
function buildPilot(core,board,game,campaign){
 const clone=x=>JSON.parse(JSON.stringify(x)),alive=u=>["fresh","spent"].includes(u.status),valid=z=>Number.isInteger(z)&&z>=0&&z<20;
 const at=(s,z,side)=>s.units.filter(u=>alive(u)&&u.zone===z&&(side===undefined||u.side===side));
 const dist=(a,b)=>Math.abs(a%5-b%5)+Math.abs(Math.floor(a/5)-Math.floor(b/5));
 function dice(seed){let x=seed>>>0;return()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return 1+Math.floor(x/4294967296*6)}}
 function play(fixture,seed,policy="cautious",options={}){
  let s=game.create(fixture.config),die=dice(seed),turns=0,actions=0,rejected=0,trace=[];
  // Diagnostic heuristic only: each stack acts as a group; explore forward, lateral, turn/attack.
  // No strategic lookahead, deployment optimization, or historical scripting.
  while(!s.ended&&turns<20){
   let roll=die(),weather=die(),hook=options.opponent,side=s.order[s.orderIndex],rev=hook?.agent.reversalSide(s);
   if(hook&&rev===hook.side&&hook.agent.wantsReverse(s,rev))side=rev;
   game.begin(s,roll,weather,hook&&side===hook.side?hook.agent.beginOptions(s,side,weather):{});turns++;
   if(hook&&s.side===hook.side){let x=hook.agent.takeTurn(s,die,hook.options??{},{nativeDefault:true,rally:policy==="aggressive"});actions+=x.actions;trace.push(...x.trace);continue;}
   for(let j=0;j<60&&!s.ended;j++){
    let side=s.side,enemy=1-side,us=s.units.filter(u=>alive(u)&&u.side===side&&!u.activated&&valid(u.zone)),best=null;
    let withdrawing=options.withdraw?.side===side&&s.turn>=options.withdraw.turn;
    let targets=s.units.filter(u=>alive(u)&&u.side===enemy&&valid(u.zone)).map(u=>u.zone);
    for(let z of [...new Set(us.map(u=>u.zone))]){
     let group=us.filter(u=>u.zone===z),f=group[0].facing;
     // All friendly units in zone must activate to attack, otherwise move-only possibilities.
     let ids=group.map(u=>u.id),comm=s.generals.find(g=>g.side===side&&g.status==="active"&&g.code[1]==="C"&&!g.activated&&g.zone===z);
     for(let dir of [f,(f+1)%4,(f+3)%4,(f+2)%4]){
      let prefix=dir===f?[]:[{kind:"turn",facing:dir}],dest=board.step(z,dir);
      if(withdrawing){
       // Only legal moves towards the own rear or exits off an own rear/side edge.
       // Try individual double moves and group turn/move/exit; no attacks after order.
       let home=side===0?0:3,back=side===0?0:2;
       let candidates=[{ids,mode:"normal"},...group.map(u=>({ids:[u.id],mode:"double"}))];
       for(let q of candidates){let prefix=dir===f?[]:[{kind:"turn",facing:dir}],acts=[];
        if(!valid(dest)&&(dir===back||[1,3].includes(dir)&&Math.floor(z/5)===home))acts.push([...prefix,{kind:"exit"}]);
        if(valid(dest)&&!at(s,dest,enemy).length){
         let oldDist=Math.abs(Math.floor(z/5)-home),newDist=Math.abs(Math.floor(dest/5)-home);
         if(newDist<oldDist){acts.push([...prefix,{kind:"move"}]);let d2=board.step(dest,dir);if(!valid(d2))acts.push([...prefix,{kind:"move"},{kind:"exit"}]);else if(!at(s,d2,enemy).length)acts.push([...prefix,{kind:"move"},{kind:"move"}])}
         if(dir===back&&dir!==f)acts.push(prefix);
        }
        for(let a of acts){let opt={mode:q.mode,...(comm?{commander:comm.id}:{})},tmp=clone(s);let plan;try{plan=game.activate(tmp,q.ids,a,opt)}catch{rejected++;continue}
         let score=(plan.exit?100:20*(Math.abs(Math.floor(z/5)-home)-Math.abs(Math.floor(plan.zone/5)-home))+ (plan.turned?2:0))+q.ids.length*.4-plan.cost;
         if(score>0&&(!best||score>best.score))best={score,ids:q.ids,acts:a,opt,plan};
        }
       }
       continue
      }
      if(!valid(dest))continue;
      let enemyThere=at(s,dest,enemy).length>0;
      let plans=enemyThere?[{acts:[...prefix,{kind:"attack"}],attack:true}]:[{acts:[...prefix,{kind:"move"}],attack:false}];
      if(!enemyThere&&group.length===1&&core.moveAllowance(group[0])===2&&dir===f){let d2=board.step(dest,dir);if(valid(d2))plans.push({acts:[{kind:"move"},{kind:at(s,d2,enemy).length?"attack":"move"}],attack:at(s,d2,enemy).length>0})}
      for(let p of plans)for(let mode of p.attack?["normal","discount"]:["normal"]){
       let opt={mode,...(comm?{commander:comm.id}:{})},tmp=clone(s);let plan;try{plan=game.activate(tmp,ids,p.acts,opt)}catch{rejected++;continue}
       let minD=v=>targets.length?Math.min(...targets.map(t=>dist(v,t))):0;
       let score=p.attack?30+group.length*.6+Math.min(4,at(s,plan.attack.to,enemy).length)-plan.cost*.7-(plan.turned?2:0)-(mode==="discount"&&group.length>1?3:0):5+3*(minD(z)-minD(plan.zone))+(side===0?Math.floor(plan.zone/5)-Math.floor(z/5):Math.floor(z/5)-Math.floor(plan.zone/5))*1.5-plan.cost-(plan.turned?.5:0);
       if(score>0&&(!best||score>best.score))best={score,ids,acts:p.acts,opt,plan}
      }
     }
    }
    if(options.reinforce&&!withdrawing){
     let off=s.units.filter(u=>alive(u)&&u.side===side&&!u.activated&&u.zone===null),rear=side===0?0:15,forward=side===0?2:0;
     // Choose groups of identical class; prioritise the front row and keeping forces moving.
     let classes=[...new Set(off.map(u=>u.code))];
     for(let code of classes){let pool=off.filter(u=>u.code===code);for(let n=1;n<=Math.min(4,pool.length);n++){
      let ids=pool.slice(0,n).map(u=>u.id),comm=s.generals.find(g=>g.side===side&&g.status==="active"&&g.code[1]==="C"&&!g.activated&&g.zone===null);
      for(let col of [2,1,3])for(let mode of n===1?["normal","double","fastDeployment","triple"]:["normal"])for(let advance of [true,false]){
       let acts=[{kind:"deploy",zone:rear+col,facing:forward},...(advance?[{kind:"move"}]:[])],opt={mode,...(comm?{commander:comm.id}:{})},tmp=clone(s);let plan;try{plan=game.activate(tmp,ids,acts,opt)}catch{rejected++;continue}
       let score=35+n*3+(advance?5:0)+(col===2?1:0)-plan.cost*2;
       if(!best||score>best.score)best={score,ids,acts,opt,plan}
      }
     }}
    }
    if(!best)break;let p=game.activate(s,best.ids,best.acts,best.opt);actions++;
    if(p.attack&&!s.ended){let group=s.pending.ids.map(id=>s.units.find(u=>u.id===id));let cur=s.pending.initialLead,old=group.find(u=>u.id===cur),eligible=group.filter(u=>core.type(u)!=="LI"||u.status==="fresh");let first=group.find(u=>u.code.slice(1)==="SCH")??(old&&eligible.includes(old)?old:eligible[0]??group[0]);let ordered=[first,...group.filter(u=>u!==first)].sort((a,b)=>a===first?-1:b===first?1:(a.status==="fresh"?0:1)-(b.status==="fresh"?0:1));let limit=s.AL,used=0,orders=[],remaining=s.commands;let g=s.generals.find(g=>g.id===s.pending.general),ex=g?.attackLeft??0;
     // conservative base AL; rivers can halve it.
     let tags=z=>s.terrain[z]??[];if(tags(p.attack.from).some(t=>["stream","river","shoreline"].includes(t))&&tags(p.attack.to).some(t=>["stream","river","shoreline"].includes(t)))limit=Math.ceil(limit/2);
     for(let u of ordered){if(p.attack.discount&&orders.length)break;let lead=orders.length===0,w=core.weight(u,lead&&u.id===cur),half=false;if(used+w>limit){if(used+w/2>limit)continue;half=true;w/=2}
      let cost=core.bonusCost(u,lead),mandatory=ex>=cost,n=mandatory?1:0;if(lead&&g?.guardId===u.id&&ex>=2*cost)n=2;let need=n*cost-Math.min(ex,n*cost);
      if(need>remaining)break;let buy=policy==="aggressive"&&!mandatory&&remaining>=cost-Math.min(ex,cost);if(buy){n=1;need=cost-Math.min(ex,cost)}
      remaining-=need;ex-=Math.min(ex,n*cost);orders.push({id:u.id,bonus:buy,halfWeight:half});used+=w;if(half)break;
     }
     if(!orders.length)throw Error("pilot planned attack without affordable lead");
     // Only advance non-hoplites here; conservative and avoids illegal adjacent HI pursuit.
     const advance=p.attack.discount?[orders[0].id]:group.filter(u=>u.code.slice(1)!=="HO").slice(0,1).map(u=>u.id);
     // Advance can still be illegal for commander conflicts; use no advance to isolate.
     let advanceIds=[];
     if(options.advance){
       // Preselect only a conservative legal advance. No compulsory pursuit or extra casualties.
       let to=p.attack.to,enemyAdjacent=board.near(p.attack.from).some(w=>w!==to&&at(s,w,enemy).some(v=>core.type(v)==="HI"));
       let candidates=(p.attack.discount?[group.find(u=>u.id===orders[0].id)]:[...group]).filter(u=>u&&!(u.code.slice(1)==="HO"&&enemyAdjacent));
       let space=board.cap(s,to),attached=s.generals.find(v=>v.id===s.pending.general&&v.status==="active");
       for(let u of candidates){let w=u.code[0]==="L"?2:1;if(w>space)continue;
        let leader=s.generals.find(v=>v.status==="active"&&v.code[1]==="L"&&v.guardId===u.id);
        // Avoid potential conflicting general stack; leave the guard behind if necessary.
        if(leader&&attached?.code[1]==="C")continue;
        if(s.generals.some(v=>v.status==="active"&&v.id!==(attached?.id??leader?.id)&&v.code[1]==="C"&&v.zone===to))continue;
        advanceIds.push(u.id);space-=w;
       }
     }
     let decide=x=>{
      // Deterministic heuristic, no lookahead or knowledge of future dice.
      // Evaluate isolated expected hits with known lead/quality/target modifiers.
      // Terrain and other contextual modifiers remain in the real resolver.
      let lead=x.performed.length===0,rank=c=>{
       let u=group.find(u=>u.id===c.id),ctx={lead,halfWeight:c.halfWeight,bonus:c.mandatoryBonus>0,pairedFreshAverage:c.helperIds.length>0,allOut:policy==="aggressive"};
       let n=0;for(let a=1;a<=6;a++)for(let b=1;b<=6;b++)n+=core.attackResult(u,x.defender,a+b,ctx).hits;
       return n/(36*c.weight)+(u.status==="fresh"?.025:0)+(lead&&u.id===cur?.01:0)
      };
      let chosen=[...x.choices].sort((a,b)=>rank(b)-rank(a))[0];
      // Use a helper only if it would otherwise not fit, avoiding sacrificing a full attack.
      let helperId=chosen.helperIds.find(id=>{let u=group.find(u=>u.id===id);return x.used+chosen.weight+core.weight(u,false)/2>x.limit});
      return {id:chosen.id,bonus:policy==="aggressive"&&chosen.optionalBonusAffordable,...(helperId?{helperId}:{})}
     };
     let result=game.attack(s,options.sequential?decide:orders,{die,chooseAllOut:()=>policy==="aggressive",chooseDefender:options.opponent?(eligible,zone)=>options.opponent.agent.answer(s,{kind:"defender",context:{eligible,zone}},options.opponent.options):undefined,chooseRally:options.opponent?x=>options.opponent.agent.answer(s,{kind:"rally",context:x},options.opponent.options):()=>policy==="aggressive",advance:options.sequential&&options.advance?x=>advanceIds.filter(id=>x.units.some(u=>u.id===id)&&(!x.discount||id===x.lead)):advanceIds});trace.push({turn:s.turn,side,from:p.attack.from,to:p.attack.to,attacks:result.length,hits:result.reduce((n,r)=>n+r.hits,0)})
    }
   }
   if(!s.ended)game.finish(s);
  }
  if(!s.ended)throw Error("pilot did not finish");game.validate(s);
  return{outcome:campaign.metrics(s),actions,turns,rejectedCandidates:rejected,trace,score:game.score(s),initialFV:s.initial,...(s.experimentalSupport?{experimentalSupport:clone(s.experimentalSupport)}:{})}
 }
 return{play}
}
module.exports=buildPilot(require("./native_core.cjs"),require("./native_board.cjs"),require("./native_game.cjs"),require("./campaign_outcome.cjs"));
module.exports.withGame=game=>buildPilot(require("./native_core.cjs"),require("./native_board.cjs"),game,require("./campaign_outcome.cjs"));

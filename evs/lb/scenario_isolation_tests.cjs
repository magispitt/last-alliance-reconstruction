"use strict";
function tests(G,api){
 const checks=[],ok=(n,v)=>{if(!v)throw Error(n);checks.push(n)},u=(id,side,zone)=>({id,side,zone,code:"AHI",facing:side?0:2});
 function config(){return {startTurn:2,units:[u("a",0,7),u("b",0,6),u("c",0,6),u("d",0,6),u("e",1,12),u("f",1,13),u("g",1,13),u("h",1,13)],keyZones:[7,12],campZones:[2,17],fatigued:[false,false],surprised:[false,false],terrain:{7:["hill"],2:["camp"],17:["fortifiedCamp"]},order:[0,1]}}
 let cfg=config(),s=G.create(cfg),before=JSON.stringify(s);
 cfg.keyZones[0]=6;cfg.campZones[0]=1;cfg.fatigued[0]=true;cfg.surprised[0]=true;cfg.terrain[7].push("woods");cfg.order.reverse();
 ok("scenario state isolated from caller configuration",JSON.stringify(s)===before);
 cfg=config();s=G.create(cfg);s.keyZones[0]=6;s.campZones[0]=1;s.fatigued[0]=true;s.surprised[0]=true;
 ok("scenario configuration isolated from mutable engine state",cfg.keyZones[0]===7&&cfg.campZones[0]===2&&!cfg.fatigued[0]&&!cfg.surprised[0]);
 cfg=config();let session=api.create(cfg);before=JSON.stringify(api.exportSession(session));cfg.fatigued[0]=true;cfg.keyZones[0]=6;
 ok("manual session export unaffected by external configuration edits",JSON.stringify(api.exportSession(session))===before);
 ok("manual transcript can replay after caller edits original config",JSON.stringify(api.exportSession(api.replay(api.exportSession(session))))===before);
 return checks;
}
module.exports=tests;
if(require.main===module)process.stdout.write(JSON.stringify(tests(require("./native_game.cjs"),require("./manual_session.cjs")),null,2)+"\n");

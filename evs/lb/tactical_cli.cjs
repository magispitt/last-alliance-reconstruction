"use strict";
// Existing JSON manual commands, plus auto/hint. Human defense decisions remain interactive.
function consolePlay(S,T,A,session,io,opt={}){
 const show=()=>io.write(JSON.stringify(S.view(session),null,2));
 const help='Use {"kind":"auto"} (or press Enter) to play AI actions until your turn; AI still asks for your defending decisions. {"kind":"hint"} suggests a legal activation during an acting turn. Other commands: begin (roll, weatherRoll, options), activate (ids, actions, options), attack, commander (id,zone), finish, preview (activation), show, save (path), quit. Facing 0=north,1=east,2=south,3=west. AI sides: '+(opt.aiSides??[1]).join(",")+'. Adapted support prompt: enter an eligible ID string or null to decline before dice. A manual command can override the acting side; prompted decisions still follow the configured controllers.';
 const config={...opt,die:()=>io.die(),human:(p,s,side)=>{
  io.write(JSON.stringify({side,...p},null,2));let a=io.read(p.kind+"> ");if(a===null)throw Error("input ended during decision");return JSON.parse(a);
 }};
 io.write(help);show();
 while(true){
  let line=io.read("LB> ");if(line===null)return session;
  try{
   let c=line.trim()?JSON.parse(line):{kind:"auto"};
   if(c.kind==="quit")return session;
   if(c.kind==="help"){io.write(help);continue}
   if(c.kind==="show"){show();continue}
   if(c.kind==="save"){if(typeof c.path!=="string"||!c.path)throw Error("save path required");io.save(c.path,S.exportSession(session));io.write("Saved "+c.path);continue}
   if(c.kind==="preview"){io.write(JSON.stringify(S.preview(session,c.activation),null,2));continue}
   if(c.kind==="hint"){let s=session.state;if(s.phase!=="acting"||s.pending||s.ended)throw Error("hint requires active turn without pending combat");io.write(JSON.stringify(A.select(s,opt.profiles?.[s.side]??opt.defaultProfile??{}),null,2));continue}
   if(c.kind==="auto"){let n=T.auto(session,config,e=>io.write(JSON.stringify({AI:e.command,result:e.result})));if(!n)io.write("No AI command available; enter a human command.");show();continue}
   let e=T.apply(session,c,config);io.write(JSON.stringify(e.result,null,2));show();
  }catch(e){io.write("Rejected: "+e.message)}
 }
}
module.exports=consolePlay;
if(require.main===module){
 const fs=require("node:fs");let S=require("./manual_session.cjs"),T=require("./tactical_session.cjs"),A=require("./tactical_ai.cjs");
 function adapted(cfg){if(cfg.evsTactical){let G=require("./native_game.cjs").withExperiment(require("./evs_tactical_rules.cjs"));S=S.withGame(G);A=A.withGame(G);T=T.withSession(A,S)}return cfg;}
 let args=process.argv.slice(2),session,opt={aiSides:[1]},seed,readJSON=p=>JSON.parse(fs.readFileSync(p,"utf8"));
 const fixtures=()=>["historical_fixtures.cjs","historical_holdouts.cjs","historical_mixed_arms.cjs","historical_elephants.cjs","historical_cannae.cjs"].flatMap(n=>require("./"+n));
 function usage(){process.stderr.write('Usage: node evs/lb/tactical_cli.cjs --fixture "Cannae" | --cannae | scenario.json | --resume save.json [--ai 0|1|both|none] [--style balanced|aggressive|cautious|withdraw] [--seed integer]\n');process.exit(1)}
 if(args[0]==="--fixture"){args.shift();let name=args.shift(),f=fixtures().find(x=>x.name.toLowerCase()===String(name).toLowerCase());if(!f)usage();session=S.create(f.config)}
 else if(args[0]==="--cannae"){args.shift();session=S.create(require("./cannae_source_replay.cjs").cannae().config)}
 else if(args[0]==="--resume"){args.shift();let d=readJSON(args.shift());adapted(d.config);session=S.replay(d)}
 else if(args[0]&&!args[0].startsWith("--")){let f=readJSON(args.shift());session=S.create(adapted(f.config??f.fixture?.config??f))}
 else usage();
 while(args.length){let k=args.shift(),v=args.shift();
  if(k==="--ai"){if(!["0","1","both","none"].includes(v))usage();opt.aiSides=v==="both"?[0,1]:v==="none"?[]:[Number(v)]}
  else if(k==="--style"){if(!["balanced","aggressive","cautious","withdraw"].includes(v))usage();opt.defaultProfile={style:v}}
  else if(k==="--seed"){seed=Number(v);if(v===undefined||!Number.isInteger(seed))usage()}else usage();
 }
 function read(prompt){process.stdout.write(prompt);let bytes=[],buf=Buffer.alloc(1);while(true){let n=fs.readSync(0,buf,0,1,null);if(!n)return bytes.length?Buffer.from(bytes).toString("utf8"):null;if(buf[0]===10)return Buffer.from(bytes).toString("utf8").trim();bytes.push(buf[0])}}
 consolePlay(S,T,A,session,{read,write:t=>process.stdout.write(t+"\n"),save:(p,d)=>fs.writeFileSync(p,JSON.stringify(d,null,2)+"\n"),die:seed===undefined?()=>require("node:crypto").randomInt(1,7):A.dice(seed)},opt);
}

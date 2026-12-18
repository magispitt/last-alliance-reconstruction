"use strict";
function consolePlay(api,session,io){
 const help='Commands: {"kind":"begin","roll":4,"weatherRoll":2,"options":{}}; {"kind":"activate","ids":["unit-id"],"actions":[{"kind":"move"}],"options":{}}; {"kind":"attack"}; {"kind":"commander","id":"general-id","zone":7}; {"kind":"finish"}; {"kind":"preview","activation":{...activate command...}}; {"kind":"show"}; {"kind":"save","path":"game.json"}; {"kind":"quit"}. Facing 0=north,1=east,2=south,3=west. Deploy/turn actions require facing; deploy also requires zone. Answers are JSON: attacker object {id,bonus,helperId}, defender/lead ID string, allOut/rally boolean, die integer 1–6 or "random", advance ID array or {ids,commander}.';
 function show(){let v=api.view(session);io.write(JSON.stringify(v,null,2))}
 io.write(help);show();
 while(true){let line=io.read("LB command> ");if(line===null)return session;
  try{
   let c=JSON.parse(line);
   if(c.kind==="quit")return session;
   if(c.kind==="help"){io.write(help);continue}
   if(c.kind==="show"){show();continue}
   if(c.kind==="save"){if(typeof c.path!=="string"||!c.path)throw Error("save path required");io.save(c.path,api.exportSession(session));io.write("Saved "+c.path);continue}
   if(c.kind==="preview"){io.write(JSON.stringify(api.preview(session,c.activation),null,2));continue}
   let entry=api.apply(session,c,p=>{io.write(JSON.stringify(p,null,2));let answer=io.read(p.kind+"> ");if(answer===null)throw Error("input ended during decision");let value=JSON.parse(answer);if(p.kind==="die"&&value==="random")return io.die();return value});
   io.write(JSON.stringify(entry.result,null,2));show()
  }catch(e){io.write("Rejected: "+e.message)}
 }
}
module.exports=consolePlay;
if(require.main===module){
 const fs=require("node:fs"),api=require("./manual_session.cjs");
 const readJSON=path=>JSON.parse(fs.readFileSync(path,"utf8"));
 let args=process.argv.slice(2),s;
 if(args[0]==="--replay"){s=api.replay(readJSON(args[1]));process.stdout.write(JSON.stringify(api.view(s),null,2)+"\n");}
 else{
 if(args[0]==="--cannae")s=api.create(require("./cannae_source_replay.cjs").cannae().config);
 else if(args[0]==="--resume")s=api.replay(readJSON(args[1]));
 else if(args[0]){let cfg=readJSON(args[0]);s=api.create(cfg.config??cfg.fixture?.config??cfg);}
 else{process.stderr.write("Usage: node evs/lb/manual_cli.cjs --cannae | scenario.json | --resume game.json | --replay game.json\n");process.exit(1);}
 function read(prompt){process.stdout.write(prompt);let bytes=[],buf=Buffer.alloc(1);while(true){let n=fs.readSync(0,buf,0,1,null);if(!n)return bytes.length?Buffer.from(bytes).toString("utf8"):null;if(buf[0]===10)return Buffer.from(bytes).toString("utf8").trim();bytes.push(buf[0]);}}
 consolePlay(api,s,{read,write:t=>process.stdout.write(t+"\n"),save:(p,d)=>fs.writeFileSync(p,JSON.stringify(d,null,2)+"\n"),die:()=>require("node:crypto").randomInt(1,7)});
 }
}

"use strict";
function tests(req,ledger,files){
 const launch=req("./play_campaign.cjs"),C=req("./campaign_player.cjs"),P=req("./tabletop_roster.cjs"),fixture=req("./strategic_campaign_tests.cjs").fixture,refs=P.references(files),api={ledger,refs,fixture},checks=[],ok=(n,v)=>{if(!v)throw Error(n);checks.push(n)},cp=x=>JSON.parse(JSON.stringify(x)),saved={};
 function run(args,inputs){let outputs=[],io={read:p=>{let a=inputs.shift()??null;outputs.push(p+" >> "+a);return a},write:s=>outputs.push(s),save:(p,d)=>{if(saved[p])throw Error("existing file");saved[p]=cp(d)},load:p=>cp(saved[p]),ended:()=>!inputs.length};
 let w=launch(api,args,io);ok("menu script completed "+args.join(" "),!inputs.length&&!outputs.some(x=>x.startsWith("Rejected")));return {w,outputs}}
 let x=run(["--demo"],["1","2","2","5","1","1","3","1","y","9","faction-save","11"]);
 ok("numbered faction and movement menus execute real order",x.w.actor==="Lindon"&&x.w.state.groups[0].hex==="1,0"&&x.w.state.food.consumed===100);
 let y=run(["--resume","faction-save"],["2","1","3","1","2","4","1","","n","8","n","11","y"]);
 ok("resume and switch to referee with map, roster and journal views",y.w.actor===null&&y.w.state.groups[0].hex==="1,0"&&y.outputs.some(x=>x.includes("F forest"))&&y.outputs.some(x=>x.includes("order-8")));
 let z=run(["--demo"],["5","1","1","4","3","y","6","1","1","1","1","1","","","1","8","n","","1","8","n","y","7","1","2","1","2","/High Elf melee","1","8","","","n","2","/Orc shield infantry","1","8","","","n","y","15","9","mid-battle","11"]);
 ok("interactive SBG source-price selection and active battle save",z.w.drafts.length===1&&z.w.drafts[0].rosters.main.points[0].known===80&&z.w.drafts[0].rosters.main.points[1].known===48&&z.w.state.engagements[0].status==="reserved");
 let q=run(["--resume","mid-battle"],["7","1","3","1","2","Synthetic result","1","y","7","0","1","","1","y","7","0","0","1","","8","9","y","10","1","1","y","9","final-save","11"]);
 ok("interactive tabletop report and capture settle to same campaign",q.w.state.engagements[0].status==="settled"&&!q.w.drafts.length&&C.lots(q.w,{place:"group:elves",status:"captured"}).some(l=>l.quantity===1&&l.owner==="Mordor")&&C.lots(q.w,{place:"group:elves",status:"wounded"}).some(l=>l.quantity===1));
 ok("saved workspace replays after interactive settlement",JSON.stringify(C.replay(ledger,refs,saved["final-save"]))===JSON.stringify(q.w));
 return {checks,example:{faction:x.w.actor,firstMarch:x.w.state.groups[0].hex,midBattle:z.w.state.engagements[0].status,finalBattle:q.w.state.engagements[0].status,points:z.w.drafts[0].rosters.main.points,orders:q.w.state.events.length}};
}
module.exports=tests;
if(require.main===module){const fs=require("node:fs"),path=require("node:path"),root=path.join(__dirname,"../reference"),read=n=>fs.readFileSync(path.join(root,n),"utf8");process.stdout.write(JSON.stringify(tests(require,JSON.parse(read("v47a_lb_reconstruction.json")),{SBG:read("v46b_sbg_points_by_model.csv"),WotR:read("v46a_wotr_points_by_profile.csv"),SBGIndependent:read("v46b_sbg_independent_points.csv"),WotRIndependent:read("v46a_wotr_independent_points.csv")}),null,2)+"\n")}

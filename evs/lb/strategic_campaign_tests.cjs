"use strict";
function fixture(){return {assumption:"Artificial strategic demonstration; no historical control or mobilisation asserted",calendarStart:{year:1693,month:12},factions:["Lindon","Mordor","Eregion"],roster:{baseline:"inactive",assumption:"Explicit local reserve activation only",day:0},rules:{edgeFreight:1500},hexes:[
 [0,0,"open","Lindon"],[1,0,"open","Lindon"],[2,0,"open",null],[3,0,"forest","Mordor"],[4,0,"open","Mordor"],[0,1,"open","Eregion"],[1,1,"water",null],[2,1,"mountain","Mordor"],[3,1,"review",null]
 ].map(([q,r,terrain,owner])=>({id:q+","+r,q,r,terrain,owner})),sites:[
 {id:"west",hex:"0,0",owner:"Lindon",stock:30000,capacity:50000,production:3000,recruitCap:150,fort:0},
 {id:"fort",hex:"3,0",owner:"Mordor",stock:15000,capacity:30000,production:3000,recruitCap:150,fort:2},
 {id:"east",hex:"4,0",owner:"Mordor",stock:1000,capacity:5000,production:1000,recruitCap:50,fort:0}
 ],relations:[{a:"Lindon",b:"Mordor",kind:"hostile"}],roads:[["0,0","1,0"]],blocked:[["2,0","2,1"]]}}
function tests(req,ledger,files){
 const S=req("./strategic_campaign.cjs"),U=req("./unified_roster.cjs"),F=req("./battle_fates.cjs"),P=req("./tabletop_roster.cjs"),K=req("./campaign_commitment.cjs");
 const checks=[],ok=(n,v)=>{if(!v)throw Error(n);checks.push(n)},bad=(n,f)=>{let yes=false;try{f()}catch{yes=true}ok(n,yes)},cp=x=>JSON.parse(JSON.stringify(x)),eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),sum=(a,f)=>a.reduce((n,x)=>n+f(x),0),refs=P.references(files);
 let initial=S.create(ledger,fixture()),elf=initial.roster.cohorts.find(c=>c.faction==="Lindon"&&c.profile==="he"&&c.code==="VHI"&&!c.roleStockId),orc=initial.roster.cohorts.find(c=>c.faction==="Mordor"&&c.profile==="orc"&&c.code==="AHI"&&!c.roleStockId);
 let ev=(s,kind,id,x={})=>({kind,id,turn:s.turn,reason:"Synthetic explicit verification",...x}),apply=(s,kind,id,x={})=>S.apply(s,ledger,refs,ev(s,kind,id,x)),g=(s,id)=>s.groups.find(g=>g.id===id),d=(s,id)=>s.sites.find(d=>d.id===id),h=(s,id)=>s.hexes.find(h=>h.id===id),lots=(s,p,c,status)=>s.roster.lots.filter(l=>l.place===p&&(!c||l.cohortId===c.id)&&(!status||l.status===status)),n=(s,p,c,status)=>sum(lots(s,p,c,status),l=>l.quantity),mv=(l,quantity)=>({lotId:l.id,quantity}),one=(s,p,c,status)=>lots(s,p,c,status)[0];
 ok("axial hex distance and nominal route scale",S.dist(h(initial,"0,0"),h(initial,"1,0"))===1&&S.route(initial,"Lindon","0,0","3,0").nominalMiles===36);
 ok("road movement cost and explicit mountain blockage",S.route(initial,"Lindon","0,0","3,0").cost===6);
 bad("water impassable",()=>S.edge(initial,"1,0","1,1"));bad("review terrain impassable",()=>S.edge(initial,"3,0","3,1"));bad("blocked adjacent edge impassable",()=>S.edge(initial,"2,0","2,1"));bad("nonadjacent movement rejected",()=>S.edge(initial,"0,0","2,0"));
 ok("neutral route requires permission",S.route(initial,"Lindon","0,0","0,1")===null);
 let s=initial;
 for(let [c,site,group] of [[elf,"west","elves"],[orc,"fort","orcs"]]){
  s=apply(s,"deploy","deploy-"+group,{site,evidence:"synthetic",moves:[mv(one(s,undefined,c,"inactive"),120)]});
  bad("local recruitment capacity enforced "+group,()=>apply(s,"recruit","bad-recruit-"+group,{site,evidence:"test",moves:[mv(one(s,"site:"+site,c,"inactive"),151)]}));
  s=apply(s,"recruit","recruit-"+group,{site,evidence:"synthetic",moves:[mv(one(s,"site:"+site,c,"inactive"),100)]});
  s=apply(s,"form","form-"+group,{site,group,capacity:10000,stock:5000,moves:[mv(one(s,"site:"+site,c,"ready"),100)]});
 }
 ok("setup relocates exactly existing physical stock",n(s,"group:elves",elf,"ready")===100&&n(s,"site:west",elf,"inactive")===20&&sum(s.roster.lots.filter(l=>l.cohortId===elf.id),l=>l.quantity)===elf.quantity);
 ok("previous snapshot unaffected",initial.groups.length===0&&initial.roster.lots.every(l=>!l.place));
 bad("march before setup seal",()=>apply(s,"march","bad-phase",{group:"elves",path:["1,0"]}));
 s=apply(s,"seal","seal");
 bad("no teleporting unplaced stock after setup",()=>apply(s,"deploy","teleport",{site:"west",evidence:"test",moves:[mv(one(s,undefined,elf,"inactive"),1)]}));
 bad("wrong owner cannot deploy elsewhere",()=>apply(initial,"deploy","wrong",{site:"fort",evidence:"test",moves:[mv(one(initial,undefined,elf,"inactive"),1)]}));
 bad("neutral crossing without treaty",()=>apply(s,"march","neutral",{group:"elves",path:["0,1"]}));
 let permit=apply(s,"permission","permission",{actor:"Lindon",owner:"Eregion",transit:true,supply:false,evidence:"synthetic"});
 ok("transit permission not supply right",S.route(permit,"Lindon","0,0","0,1")?.edges===1&&S.route(permit,"Lindon","0,0","0,1",{freight:true})===null);
 // Army formation, split and merge use the same lot locations.
 let a=apply(s,"split","split",{group:"elves",newGroup:"detachment",capacity:4000,stock:1800,moves:[mv(one(s,"group:elves",elf,"ready"),30)]});
 ok("split conserves soldiers, baggage and transport capacity",n(a,"group:elves",elf,"ready")===70&&n(a,"group:detachment",elf,"ready")===30&&g(a,"elves").stock+g(a,"detachment").stock===5000&&g(a,"elves").capacity+g(a,"detachment").capacity===10000);
 bad("split cannot manufacture baggage",()=>apply(s,"split","bad-split",{group:"elves",newGroup:"bad",capacity:4000,stock:6000,moves:[mv(one(s,"group:elves",elf,"ready"),30)]}));
 a=apply(a,"merge","merge",{group:"detachment",into:"elves"});ok("merge restores same strength with no duplicate group",!g(a,"detachment")&&n(a,"group:elves",elf,"ready")===100&&g(a,"elves").stock===5000);
 s=a;
 bad("nonadjacent march rejected",()=>apply(s,"march","jump",{group:"elves",path:["2,0"]}));
 bad("water march rejected",()=>apply(s,"march","swim",{group:"elves",path:["1,0","1,1"]}));
 s=apply(s,"march","road",{group:"elves",path:["1,0"]});ok("road march debits 100 food and one day",g(s,"elves").hex==="1,0"&&g(s,"elves").stock===4900&&g(s,"elves").spent===1&&s.food.consumed===100);
 s=apply(s,"depot","depot",{group:"elves",site:"relay",capacity:10000,stock:1000,evidence:"synthetic forward supply"});ok("forward depot transfers existing baggage, no added supplies",d(s,"relay").stock===1000&&g(s,"elves").stock===3900&&s.food.produced===0);
 s=apply(s,"freight","freight",{from:"west",to:"relay",path:["0,0","1,0"],quantity:1000});
 bad("shared freight edge capacity enforced in reverse direction",()=>apply(s,"freight","freight-over",{from:"relay",to:"west",path:["1,0","0,0"],quantity:501}));
 bad("freight cannot cross hostile or missing rights",()=>apply(s,"freight","enemy-freight",{from:"relay",to:"fort",path:["1,0","2,0","3,0"],quantity:100}));
 s=apply(s,"load","load",{group:"elves",site:"relay",quantity:1000});
 ok("local depot loading conserves food",d(s,"relay").stock===1000&&g(s,"elves").stock===4900);
 s=apply(s,"march","border",{group:"elves",path:["2,0"]});
 s=apply(s,"occupy","occupy",{group:"elves"});ok("occupation only after arrival",h(s,"2,0").owner==="Lindon");
 bad("cannot remotely occupy enemy hex",()=>apply(s,"capture-site","remote",{group:"elves",site:"fort",evidence:"test"}));
 s=apply(s,"march","contact",{group:"elves",path:["3,0","4,0"]});
 ok("march stops on hostile defended hex",g(s,"elves").hex==="3,0"&&s.events.at(-1).halted&&S.contacts(s).length===1);
 bad("cannot march through defended contact",()=>apply(s,"march","bypass",{group:"elves",path:["4,0"]}));
 bad("cannot occupy fortified hostile settlement",()=>apply(s,"occupy","fort-occupy",{group:"elves"}));
 bad("cannot end month with unresolved field contact",()=>apply(s,"end-month","premature-month"));
 s=apply(s,"siege","siege-start",{group:"elves",site:"fort",siege:"siege1"});
 bad("fort not cleared despite siege",()=>apply(s,"capture-site","premature-capture",{group:"elves",site:"fort",evidence:"test"}));
 let beforeFort=d(s,"fort").stock,beforeWest=d(s,"west").stock;
 s=apply(s,"end-month","month1");
 ok("calendar advances month and year",s.turn===1&&s.day===30&&S.calendar(s).year===1694&&S.calendar(s).month===1);
 ok("siege persists and production blocked",s.sieges[0].months===1&&d(s,"fort").stock===beforeFort&&d(s,"west").stock===beforeWest+3000);
 ok("march and stationary ration totals conserve food",s.food.consumed===6000&&g(s,"elves").stock===1900&&g(s,"orcs").stock===2000&&g(s,"elves").spent===0);
 // Local battle: both sides pick components only from the named local groups.
 let request={system:"SBG",id:"battle1",day:s.day,location:"3,0",ordinary:[{stockId:elf.stockId,quantity:8,side:0},{stockId:orc.stockId,quantity:8,side:1}]},m=U.buildManifest(ledger,request),componentGroups=Object.fromEntries(m.components.map(c=>[c.id,c.side===0?"elves":"orcs"]));
 let order={request,sides:[["Lindon"],["Mordor"]],groups:["elves","orcs"],componentGroups};
 bad("local component cannot use opponent group",()=>apply(s,"battle","bad-local",{...order,componentGroups:Object.fromEntries(m.components.map(c=>[c.id,"orcs"]))}));
 let too={...request,id:"too-large",ordinary:[{stockId:elf.stockId,quantity:101,side:0},{stockId:orc.stockId,quantity:8,side:1}]},tm=U.buildManifest(ledger,too);
 bad("remote unplaced or settlement stock cannot fill army overdraw",()=>apply(s,"battle","bad-stock",{...order,request:too,componentGroups:Object.fromEntries(tm.components.map(c=>[c.id,c.side===0?"elves":"orcs"]))}));
 s=apply(s,"battle","reserve",order);ok("strategic battle reservation locks local physical components",s.engagements[0].status==="reserved"&&n(s,"group:elves",elf,"committed")===8&&n(s,"group:elves",elf,"ready")===92);
 bad("locked group cannot retreat",()=>apply(s,"retreat","locked-retreat",{group:"orcs",to:"4,0"}));
 bad("cannot advance unresolved battle",()=>apply(s,"end-month","locked-month"));
 let cancelled=apply(s,"cancel-battle","cancel",{battleId:"battle1"});ok("cancel restores local group assets",n(cancelled,"group:elves",elf,"ready")===100&&cancelled.engagements[0].status==="cancelled");
 let manifest=s.roster.battles[0].manifest,roster=P.pack(manifest,"main",refs,manifest.components.map((c,i)=>({id:"line"+i,items:c.quantity,profile:c.profile,reason:"synthetic manual recipe",members:[{componentId:c.id,quantity:c.quantity}],perItem:[{componentId:c.id,quantity:1}]})));
 let f=F.recordTabletop(F.start(manifest),roster,{id:"result",day:s.day,reason:"synthetic",fieldPossession:0,fieldStatus:"attacker retained field",reports:roster.lines.map(l=>({lineId:l.id,componentId:l.members[0].componentId,counts:l.side===0?{ready:6,dead:1,wounded:1}:{ready:6,captured:2},evidence:"synthetic"}))});
 f=F.assessReserves(f,{id:"reserves",day:s.day,reason:"synthetic"});f=F.finalize(f,{id:"finalize",day:s.day,reason:"synthetic"});
 let doc=F.exportSettlement(f),captured=manifest.components.find(c=>c.side===1),settle={battleId:"battle1",settlement:doc,custody:{[captured.id]:"Lindon"},capturePlaces:{[captured.id]:"group:elves"}};
 bad("captured stocks need local custody destination",()=>apply(s,"settle","bad-custody",{...settle,capturePlaces:{[captured.id]:"site:west"}}));
 s=apply(s,"settle","settle",settle);ok("battle casualties persist at exact army group",n(s,"group:elves",elf,"dead")===1&&n(s,"group:elves",elf,"wounded")===1&&n(s,"group:elves",elf,"ready")===98);
 ok("prisoners move to actual captor group retaining owner",n(s,"group:elves",orc,"captured")===2&&one(s,"group:elves",orc,"captured").custodian==="Lindon");
 bad("battle cannot be posted twice",()=>apply(s,"settle","double-settle",settle));
 bad("defender still present blocks capture",()=>apply(s,"capture-site","still-defended",{group:"elves",site:"fort",evidence:"test"}));
 let prisoner=one(s,"group:elves",orc,"captured");s=apply(s,"prisoner","release",{lotId:prisoner.id,quantity:1,status:"regrouping",toPlace:"group:orcs",evidence:"synthetic release"});
 ok("local prisoner exchange preserves source owner and readiness",n(s,"group:orcs",orc,"regrouping")===1&&n(s,"group:elves",orc,"captured")===1);
 s=apply(s,"retreat","retreat",{group:"orcs",to:"4,0"});
 ok("losing group withdraws to adjacent safe hex",g(s,"orcs").hex==="4,0"&&!S.contacts(s).length);
 s=apply(s,"capture-site","capture",{group:"elves",site:"fort",evidence:"synthetic post-siege surrender"});
 ok("fort and depot ownership change without taking inactive recruits",d(s,"fort").owner==="Lindon"&&h(s,"3,0").owner==="Lindon"&&s.sieges[0].status==="captured"&&n(s,"site:fort",orc,"inactive")===20);
 let wounded=one(s,"group:elves",elf,"wounded");s=apply(s,"schedule","heal",{plans:[{id:"heal",lotId:wounded.id,to:"regrouping",quantity:1,due:60,evidence:"chosen recovery"}]});
 s=apply(s,"end-month","month2");
 ok("campaign calendar triggers imported roster recovery",s.day===60&&n(s,"group:elves",elf,"regrouping")===1&&n(s,"group:elves",elf,"dead")===1);
 ok("strategic snapshot exact replay",eq(S.replay(ledger,refs,cp(s)),s));
 bad("strategic tampering rejected on replay",()=>{let x=cp(s);x.groups[0].stock++;S.replay(ledger,refs,x)});
 bad("duplicate order rejected",()=>S.apply(s,ledger,refs,ev(s,"end-month","month2")));
 // Branch: direct siege surrender is an explicit disposition, not inferred deaths.
 let z=apply(a,"march","siege-march",{group:"elves",path:["1,0","2,0","3,0"]});
 z=apply(z,"siege","z-start",{group:"elves",site:"fort",siege:"z"});
 z=apply(z,"surrender-site","z-surrender",{group:"elves",site:"fort",evidence:"explicit synthetic surrender",moves:[mv(one(z,"group:orcs",orc,"ready"),100)]});
 ok("surrender preserves all enemy personnel in custody",n(z,"group:elves",orc,"captured")===100&&n(z,"group:orcs",orc,"ready")===0);
 z=apply(z,"capture-site","z-capture",{group:"elves",site:"fort",evidence:"synthetic"});ok("explicit surrender permits fortified capture",d(z,"fort").owner==="Lindon");
 // Starvation branch: carry exactly enough for march then no local supply.
 let starve=apply(a,"unload","unload-all",{group:"elves",site:"west",quantity:4700});
 starve=apply(starve,"march","starve-march",{group:"elves",path:["1,0","2,0"]});
 bad("march cannot exceed remaining rations",()=>apply(starve,"march","no-rations",{group:"elves",path:["3,0"]}));
 starve=apply(starve,"end-month","starve-month");ok("shortage causes nonfatal readiness attrition only",g(starve,"elves").lastSupply.deficit===2700&&n(starve,"group:elves",elf,"regrouping")===2&&n(starve,"group:elves",elf,"dead")===0);
 // Delayed deployment uses a release gate rather than invented arrival.
 let delay=S.create(ledger,{...fixture(),releaseTurn:{Mordor:1}});delay=apply(delay,"deploy","delay-deploy",{site:"fort",evidence:"explicit reserve placement",moves:[mv(one(delay,undefined,orc,"inactive"),10)]});
 bad("delayed faction cannot mobilise before release turn",()=>apply(delay,"recruit","too-early",{site:"fort",evidence:"synthetic",moves:[mv(one(delay,"site:fort",orc,"inactive"),10)]}));
 delay=apply(delay,"seal","delay-seal");delay=apply(delay,"end-month","delay-month");delay=apply(delay,"recruit","delay-recruit",{site:"fort",evidence:"synthetic",moves:[mv(one(delay,"site:fort",orc,"inactive"),10)]});
 ok("delayed stock becomes recruitable only after explicit turn",n(delay,"site:fort",orc,"ready")===10);
 delay=apply(delay,"end-month","garrison-food");ok("active site reserves consume military rations",d(delay,"fort").lastSupply.need===300);
 // Replenishment via reserve recruitment at captured local friendly site.
 let repl=apply(a,"recruit","replenish",{site:"west",evidence:"synthetic",moves:[mv(one(a,"site:west",elf,"inactive"),20)]});
 repl=apply(repl,"transfer","reinforce",{from:"site:west",to:"group:elves",moves:[mv(one(repl,"site:west",elf,"ready"),20)]});
 ok("finite reserve recruitment replenishes actual army without additions",n(repl,"group:elves",elf,"ready")===120&&sum(repl.roster.lots.filter(l=>l.cohortId===elf.id),l=>l.quantity)===elf.quantity);
 repl=apply(repl,"disband","disband",{group:"elves",site:"west"});ok("disband returns army and food to local depot",!g(repl,"elves")&&n(repl,"site:west",elf,"ready")===120);
 return {checks,example:{turn:s.turn,day:s.day,calendar:S.calendar(s),food:s.food,groups:S.view(s).groups.map(({assets,...g})=>({...g,assets:assets.map(l=>({profile:l.profile,kind:l.kind,status:l.status,quantity:l.quantity,owner:l.owner}))})),sites:s.sites,sieges:s.sieges,engagements:s.engagements},demoGenesis:fixture()};
}
module.exports={fixture,tests};
if(require.main===module){const fs=require("node:fs"),path=require("node:path"),root=path.join(__dirname,"../reference"),read=n=>fs.readFileSync(path.join(root,n),"utf8");process.stdout.write(JSON.stringify(tests(require,JSON.parse(read("v47a_lb_reconstruction.json")),{SBG:read("v46b_sbg_points_by_model.csv"),WotR:read("v46a_wotr_points_by_profile.csv"),SBGIndependent:read("v46b_sbg_independent_points.csv"),WotRIndependent:read("v46a_wotr_independent_points.csv")}),null,2)+"\n")}

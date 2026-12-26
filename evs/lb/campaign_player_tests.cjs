"use strict";
function tests(req,ledger,files){
 const C=req("./campaign_player.cjs"),S=req("./strategic_campaign.cjs"),U=req("./unified_roster.cjs"),P=req("./tabletop_roster.cjs"),B=req("./battle_components.cjs"),F=req("./battle_fates.cjs"),CLI=req("./strategic_cli.cjs"),fixture=req("./strategic_campaign_tests.cjs").fixture,refs=P.references(files),checks=[],ok=(n,v)=>{if(!v)throw Error(n);checks.push(n)},bad=(n,f)=>{let b=false;try{f()}catch{b=true}ok(n,b)},eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),cp=x=>JSON.parse(JSON.stringify(x));
 let w=C.create(CLI.demo(S,ledger,refs,fixture)),initial=w,go=(e)=>{w=C.order(w,ledger,refs,e)},select=a=>{w=C.select(w,a)},lot=(g)=>C.lots(w,{place:"group:"+g,status:"ready"})[0],apply=(id,a)=>{w=C.draft(w,id,a,refs)};
 ok("workspace begins with actual two-group demo",w.state.groups.length===2&&w.actor===null);
 select("Lindon");bad("faction cannot march enemy army",()=>C.order(w,ledger,refs,{kind:"march",group:"orcs",path:["4,0"]}));bad("faction cannot advance shared month",()=>C.order(w,ledger,refs,{kind:"end-month"}));
 bad("unknown faction rejected",()=>C.select(w,"fake"));
 ok("faction roster search returns source-linked physical lots",C.lots(w,{owner:"Lindon",query:"he",status:"ready"}).some(l=>l.place==="group:elves"&&l.cohort.code==="VHI"));
 let m=C.map(w,"0,0",2);ok("map displays actual terrain, settlement and army",m.cells.flat().some(x=>x?.site==="west"&&x.groups.includes("elves")&&x.terrain==="open"));
 go({kind:"march",group:"elves",path:["1,0","2,0","3,0"]});ok("manual faction order uses real engine",w.state.groups[0].hex==="3,0"&&initial.state.groups[0].hex==="0,0");
 select(null);
 let selected=[{lotId:lot("elves").id,quantity:8,side:0},{lotId:lot("orcs").id,quantity:8,side:1}],p=C.tabletopRequest(w,ledger,"SBG","b","3,0",selected),p0=C.ordinaryRequest(w,ledger,"WotR","w","3,0",selected);
 ok("guided SBG and WotR preparation maps real local lots",p.manifest.components.length===2&&p0.manifest.components.length===2&&Object.values(p.componentGroups).join()==="elves,orcs");
 bad("guided selection rejects local overdraw",()=>C.tabletopRequest(w,ledger,"SBG","bad","3,0",selected.map((x,i)=>i===0?{...x,quantity:101}:x)));
 bad("LB refuses below native minimum",()=>C.ordinaryRequest(w,ledger,"LB","small","3,0",selected));
 let preview=C.battleOrder(w,ledger,refs,p.request,p.groups,p.componentGroups);
 ok("battle preview does not mutate until accepted",w.state.engagements.length===0&&preview.trial.state.engagements[0].status==="reserved");
 w=C.startDraft(preview.trial,"b");ok("battle desk draft linked to exact reservation",w.drafts[0].fates.manifest.battleId==="b");
 let plan=p.manifest.components.map((c,i)=>({id:"line-"+i,items:c.quantity,reference:{table:"SBG",line:refs.find(r=>r.system==="SBG"&&r.faction===c.faction&&r.pool===c.profile&&r.role===(c.side===0?"High Elf melee":"Orc shield infantry")).line},roleEvidence:"explicit test",members:[{componentId:c.id,quantity:c.quantity}]}));
 apply("b",{kind:"pack",scope:"main",plan});ok("tabletop roster packed by source reference",w.drafts[0].rosters.main.points[0].known===80&&w.drafts[0].rosters.main.points[1].known===48);
 bad("known scarce role rejected at roster preview not after play",()=>{let q=cp(plan);q[0].reference.line=refs.find(r=>r.system==="SBG"&&r.faction==="Lindon"&&r.pool==="he"&&r.role==="Captain").line;C.draft(w,"b",{kind:"pack",scope:"main",plan:q},refs)});
 let saved=cp(w);ok("unresolved battle and packed roster save/replay",eq(C.replay(ledger,refs,saved),w));
 bad("tampered draft roster rejected",()=>{let x=cp(w);x.drafts[0].rosters.main.lines[0].items++;C.replay(ledger,refs,x)});
 let r=w.drafts[0].rosters.main;apply("b",{kind:"tabletop",scope:"main",event:{fieldPossession:0,fieldStatus:"Synthetic",removals:[{lineId:"line-0",removed:1}],reports:r.lines.map(l=>({lineId:l.id,componentId:l.members[0].componentId,counts:l.side===0?{ready:7,wounded:1}:{ready:7,captured:1},evidence:"explicit"}))}});
 apply("b",{kind:"reserves",event:{reports:[]}});apply("b",{kind:"finalize"});ok("tabletop removal not automatic death",w.drafts[0].fates.rows[0].counts.dead===0&&w.drafts[0].fates.rows[0].counts.wounded===1);
 let capt=p.manifest.components.find(c=>c.side===1);bad("posting capture requires local custody",()=>C.settle(w,ledger,refs,"b",{},{}));
 w=C.settle(w,ledger,refs,"b",{[capt.id]:"Lindon"},{[capt.id]:"group:elves"});ok("posting once persists physical fates and closes draft",w.drafts.length===0&&w.state.engagements[0].status==="settled"&&C.lots(w,{place:"group:elves",status:"captured"}).some(l=>l.owner==="Mordor"&&l.quantity===1));
 bad("second settlement impossible",()=>C.settle(w,ledger,refs,"b",{},{}));ok("full workspace replay after settlement",eq(C.replay(ledger,refs,w),w));
 // Specialist and catapult package, no second ordinary person.
 let setup=fixture();setup.roster.baseline="ready";let z=C.create(S.create(ledger,setup)),all=C.lots(z),elf=all.find(l=>l.cohort.faction==="Lindon"&&l.cohort.profile==="he"&&l.cohort.code==="VHI"&&!l.cohort.roleStockId),captain=all.find(l=>l.cohort.faction==="Lindon"&&l.cohort.profile==="he"&&l.cohort.label==="Captain"),hero=all.find(l=>l.cohort.label==="Elrond"&&l.cohort.kind==="hero"),orc=all.find(l=>l.cohort.faction==="Mordor"&&l.cohort.profile==="orc"&&l.cohort.code==="AHI"&&!l.cohort.roleStockId),engine=all.find(l=>l.cohort.kind==="artillery"&&l.cohort.profile==="cat"),crew=all.find(l=>l.cohort.kind==="crew"&&l.cohort.profile==="cat"&&l.cohort.sourceRow===engine.cohort.sourceRow),troll=all.find(l=>l.cohort.kind==="giant"&&l.cohort.profile==="troll"&&l.cohort.faction==="Mordor");
 function zgo(e){z=C.order(z,ledger,refs,e)}let packs=[[elf,8],[captain,1],[hero,1]],enemy=[[orc,8],[engine,1],[crew,3],[troll,1]];
 for(let [site,group,entries] of [["west","L",packs],["fort","M",enemy]]){
  zgo({kind:"deploy",site,evidence:"synthetic",moves:entries.map(([l,quantity])=>({lotId:l.id,quantity}))});
  zgo({kind:"form",site,group,capacity:10000,stock:5000,moves:entries.map(([l,quantity])=>({lotId:C.lots(z,{place:"site:"+site}).find(x=>x.cohortId===l.cohortId).id,quantity}))})
 }
 zgo({kind:"seal"});zgo({kind:"march",group:"L",path:["1,0","2,0","3,0"]});
 let at=(l,g)=>C.lots(z,{place:"group:"+g}).find(x=>x.cohortId===l.cohortId).id;
 let ss=[{lotId:at(elf,"L"),quantity:8,side:0},{lotId:at(captain,"L"),quantity:1,side:0},{lotId:at(orc,"M"),quantity:8,side:1}],ps=[{primary:{lotId:at(hero,"L"),quantity:1,side:0},evidence:"synthetic"},{primary:{lotId:at(engine,"M"),quantity:1,side:1},crewParts:[{lotId:at(crew,"M"),quantity:3}],trollParts:[{lotId:at(troll,"M"),quantity:1}],evidence:"synthetic"}];
 let sp=C.tabletopRequest(z,ledger,"SBG","special","3,0",ss,ps);
 ok("guided specialist splits ordinary source count, hero and catapult separate",B.physicalTotals(sp.manifest).personnel===21&&B.physicalTotals(sp.manifest).hardware===1&&B.physicalTotals(sp.manifest).creature===1&&sp.manifest.components.some(c=>c.roleStockId===captain.cohort.roleStockId));
 bad("missing current package muster rejected",()=>C.battleOrder(z,ledger,refs,sp.request,sp.groups,sp.componentGroups));
 let zz=C.battleOrder(z,ledger,refs,sp.request,sp.groups,sp.componentGroups,"Explicit local package muster").trial;ok("guided special package locks same physical asset exactly once",zz.state.roster.lots.some(l=>l.cohortId===hero.cohortId&&l.status==="committed")&&zz.state.roster.lots.some(l=>l.cohortId===crew.cohortId&&l.status==="committed"&&l.quantity===3));
 const E=req("./campaign_request_editor.cjs"),sk=E.skeleton("LB","editor-lb",0,"3,0");sk.reservation.commitments=[{stockId:elf.cohort.stockId,quantity:1000,side:0},{stockId:orc.cohort.stockId,quantity:2000,side:1}];let generated=E.fillCounters(ledger,sk);ok("advanced editor generates ordinary LB membership without typing counters",generated.config.units.length===8&&generated.specialRequest.M===generated.scale.M&&sk.config.units.length===0);
 let steps=["Edit fields","Edit entry","specialAllocations","Edit entry","0","Edit entry","reason","Text","Back","Back","Back","Validate and finish"],messages=[];
 let edited=E.edit(sp.request,z,ledger,{ended:()=>!steps.length},{pick:(p,a)=>{let k=steps.shift();if(!a.includes(k))throw Error("Unexpected editor choice "+p+" "+k);return k},text:(p,d)=>d,ask:()=> "Revised explicit role assignment",yes:()=>true,say:x=>messages.push(x)});
 ok("nested structured request editor validates actual special request",edited.specialAllocations[0].reason==="Revised explicit role assignment"&&sp.request.specialAllocations[0].reason!==edited.specialAllocations[0].reason&&steps.length===0&&U.buildManifest(ledger,edited).components.length===sp.manifest.components.length);
 return {checks};
}
module.exports=tests;
if(require.main===module){const fs=require("node:fs"),path=require("node:path"),root=path.join(__dirname,"../reference"),read=n=>fs.readFileSync(path.join(root,n),"utf8");process.stdout.write(JSON.stringify(tests(require,JSON.parse(read("v47a_lb_reconstruction.json")),{SBG:read("v46b_sbg_points_by_model.csv"),WotR:read("v46a_wotr_points_by_profile.csv"),SBGIndependent:read("v46b_sbg_independent_points.csv"),WotRIndependent:read("v46a_wotr_independent_points.csv")}),null,2)+"\n")}

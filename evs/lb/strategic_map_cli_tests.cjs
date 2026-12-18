"use strict";
function tests(req,ledger,files,csv){
 const S=req("./strategic_campaign.cjs"),U=req("./unified_roster.cjs"),P=req("./tabletop_roster.cjs"),CLI=req("./strategic_cli.cjs"),fixture=req("./strategic_campaign_tests.cjs").fixture,refs=P.references(files),checks=[],ok=(n,v)=>{if(!v)throw Error(n);checks.push(n)},bad=(n,f)=>{let b=false;try{f()}catch{b=true}ok(n,b)};
 let data={},api={S,U,ledger,refs,fixture,read:p=>JSON.parse(JSON.stringify(data[p])),source:n=>{if(n!=="v44e_idraluna_terrain_screen.csv")throw Error("unexpected source");return csv}},run=(...a)=>CLI.dispatch(api,a);
 let hexes=run("map"),counts=Object.fromEntries([...new Set(hexes.map(x=>x.terrain))].map(k=>[k,hexes.filter(x=>x.terrain===k).length]));
 ok("all 20,616 prior terrain-screen records imported exactly",hexes.length===20616&&new Set(hexes.map(h=>h.id)).size===20616&&counts.open===10248&&counts.water===3948&&counts.review===218&&counts.mountain===1863&&counts.forest===1467&&counts.hills===885&&counts.wetland===105&&counts.tundra===1643&&counts.desolation===239);
 ok("terrain import does not assert Second Age ownership",hexes.every(x=>x.owner===null&&x.evidence.includes("unadjudicated")));
 let start=hexes.find(h=>h.sourceColumn===80&&h.sourceRow===13),end=hexes.find(h=>h.sourceColumn===120&&h.sourceRow===60);
 data.options={assumption:"Unadjudicated map diagnostic",mapSource:"v44e",factions:["Lindon"],roster:{baseline:"inactive",assumption:"No mobilization"},hexOverrides:[{id:start.id,owner:"Lindon",evidence:"Artificial override, not historical control"}]};
 data.world=run("init","options");
 ok("map scenario retains explicit evidenced overrides only",data.world.hexes.filter(h=>h.owner!==null).length===1&&data.world.hexes.find(h=>h.id===start.id).adjudication===data.options.hexOverrides[0].evidence);
 let path=run("route","world","Lindon",start.id,end.id),ix=new Map(hexes.map(h=>[h.id,h]));
 ok("full map diagnostic route is contiguous and excludes water/review",path.edges===69&&path.cost===165&&path.nominalMiles===828&&path.path.every((id,i)=>!["water","review"].includes(ix.get(id).terrain)&&(!i||S.dist(ix.get(id),ix.get(path.path[i-1]))===1)));
 bad("unassigned territory cannot be used for supply freight",()=>{let f=run("route","world","Lindon",start.id,end.id,"freight");if(f===null)throw Error("no permitted route")});
 data.bad={...data.options,hexOverrides:[{id:start.id,owner:"Lindon"}]};bad("map ownership override requires explicit evidence",()=>run("init","bad"));
 data.demo=run("demo");ok("demo initializes two actual army groups from source lots",data.demo.phase==="orders"&&data.demo.groups.length===2&&data.demo.groups.every(g=>data.demo.roster.lots.filter(l=>l.place==="group:"+g.id&&l.status==="ready").reduce((n,l)=>n+l.quantity,0)===100));
 ok("CLI view and exact replay validation",run("view","demo").groups.length===2&&run("validate","demo").valid);
 ok("CLI local and unplaced inventory filters",run("lots","demo","group:elves").length===1&&run("lots","demo","unplaced").every(l=>!l.place));
 data.order={kind:"march",id:"demo-march",turn:0,reason:"Synthetic",group:"elves",path:["1,0"]};data.after=run("apply","demo","order");
 ok("CLI strategic order executes real movement",run("view","after").groups.find(g=>g.id==="elves").hex==="1,0"&&run("validate","after").orders===8);
 data.request={system:"SBG",id:"demo-battle",day:0,location:"3,0",ordinary:[{stockId:JSON.stringify(["Lindon","he","VHI"]),quantity:8,side:0},{stockId:JSON.stringify(["Mordor","orc","AHI"]),quantity:8,side:1}]};
 ok("CLI battle preview uses exact Step 4 physical manifest",run("preview","request").components.length===2);
 return {checks,map:{cells:hexes.length,counts,diagnosticRoute:{from:start.id,to:end.id,edges:path.edges,cost:path.cost,nominalMiles:path.nominalMiles}},demo:{groups:data.demo.groups.length,orders:data.demo.events.length}};
}
module.exports=tests;
if(require.main===module){const fs=require("node:fs"),path=require("node:path"),root=path.join(__dirname,"../reference"),read=n=>fs.readFileSync(path.join(root,n),"utf8");process.stdout.write(JSON.stringify(tests(require,JSON.parse(read("v47a_lb_reconstruction.json")),{SBG:read("v46b_sbg_points_by_model.csv"),WotR:read("v46a_wotr_points_by_profile.csv"),SBGIndependent:read("v46b_sbg_independent_points.csv"),WotRIndependent:read("v46a_wotr_independent_points.csv")},read("v44e_idraluna_terrain_screen.csv")),null,2)+"\n")}

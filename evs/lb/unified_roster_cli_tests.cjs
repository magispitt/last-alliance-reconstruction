"use strict";
function tests(dispatch){
 const checks=[],ok=(n,v)=>{if(!v)throw Error(n);checks.push(n)},s={day:2,events:[{}],cohorts:[{}],lots:[{owner:"A",custodian:"B"}],battles:[{id:"b",manifest:{battleId:"b"}}]},data={opt:{baseline:"inactive"},s,request:{system:"SBG"},event:{kind:"settle",id:"e"},settlement:{battleId:"b"}};
 let replay=0,api={ledger:{},refs:[],read:p=>data[p],U:{create:(l,o)=>o,replay:(l,r,s)=>{replay++;return s},inspect:s=>[{owner:"A"},{owner:"B"}],availability:s=>[{faction:"A",owners:[{owner:"B"}]},{faction:"C",owners:[]}],buildManifest:(l,r)=>r,apply:(s,l,r,k,e)=>({k,e})}};
 ok("CLI explicit initialization",dispatch(api,["init","opt"]).baseline==="inactive");
 ok("CLI validation replays snapshot",dispatch(api,["validate","s"]).valid&&replay===1);
 ok("CLI owner view",dispatch(api,["inspect","s","B"]).length===1);
 ok("CLI captured custody lot view",dispatch(api,["lots","s","B"]).length===1);
 ok("CLI owner and source faction availability",dispatch(api,["availability","s","B"]).length===1);
 ok("CLI local preview and exact reserved manifest",dispatch(api,["preview","request"]).system==="SBG"&&dispatch(api,["manifest","s","b"]).battleId==="b");
 ok("CLI settlement applies external document with replay",dispatch(api,["apply","s","event","settlement"]).e.settlement.battleId==="b"&&replay===6);
 return checks
}
module.exports=tests;
if(require.main===module)process.stdout.write(JSON.stringify(tests(require("./unified_roster_cli.cjs")),null,2)+"\n");

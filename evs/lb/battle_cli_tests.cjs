"use strict";
function test(dispatch){
 const checks=[],ok=(n,v)=>{if(!v)throw Error(n);checks.push(n)};
 const api={K:{create:(l,o)=>({stocks:[{id:"x",counts:{ready:1}}],o}),reserve:(s,r)=>({...s,r}),allocate:(s,id,scale)=>({id,scale})},T:{catalog:l=>["special"],prepare:(l,c,r)=>({...c,adapted:r})},B:{build:(l,s,id,scale,c,o)=>({id,scale,c,o}),buildTabletop:(l,x,o)=>({system:x.system,o}),validate:x=>true},P:{references:r=>r,options:(m,scope,r)=>({scope,r}),pack:(m,scope,r,p)=>({m,scope,p})},F:{start:m=>({m}),policy:n=>n,fatalityPolicy:(r,o)=>({r,o}),recordLB:(s,d,e)=>({s,d,e}),recordTabletop:(s,d,e)=>({s,d,e}),exportSettlement:s=>({export:s}),validate:x=>true},ledger:{},references:()=>({ref:"csv"}),read:p=>data[p]};
 let data={table:{system:"SBG",options:{x:1}},lb:{system:"LB",assumption:"test",reservation:{id:"b",day:0},scale:{M:1},config:{units:[]},specialRequest:{M:1}},m:{schema:"EVS-battle-components-v1"},s:{schema:"EVS-battle-fates-v1"},p:[],e:{kind:"tabletop-result"},d:{schema:"roster"},f:{analysis:{fit:{rates:{fresh:0}}}}};
 ok("CLI builds direct tabletop request",dispatch(api,["build","table"]).system==="SBG");
 ok("CLI allocates exact LB reservation",dispatch(api,["allocate","lb"]).id==="b");
 ok("CLI adapts LB config",dispatch(api,["build","lb"]).c.adapted.M===1);
 ok("CLI source-backed choice and pack dispatch",dispatch(api,["choices","m"]).scope==="main"&&dispatch(api,["pack","m","main","p"]).p.length===0);
 ok("CLI manual result uses supplied roster",dispatch(api,["apply","s","e","d"]).d.schema==="roster");
 ok("CLI exports battle-local settlement",dispatch(api,["export","s"]).export===data.s);
 ok("CLI fatality diagnostic remains explicit",dispatch(api,["fatality-policy","f"]).r.fresh===0&&dispatch(api,["fatality-policy","f"]).o.provenance.includes("Research-only"));
 return checks;
}
module.exports=test;
if(require.main===module)process.stdout.write(JSON.stringify(test(require("./battle_cli.cjs")),null,2)+"\n");

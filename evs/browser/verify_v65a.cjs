"use strict";
// Focused presentation tests: actual source references and opening options,
// form events against a miniature synthetic workspace, not actual browser rendering.
function verify(files){
 class Elem{
  constructor(t="div"){this.tagName=t.toUpperCase();this.children=[];this.listeners={};this.attrs={};this.v="";this._text="";this.hidden=false;this.classList={toggle:(k,v)=>{this.attrs[k]=v}}}
  get value(){return this.v}set value(v){this.v=String(v)}
  get textContent(){return this._text+this.children.map(c=>c.textContent).join("")}
  set textContent(v){this._text=String(v);this.children=[]}
  append(...ns){this.children.push(...ns);for(const n of ns)n.parent=this}
  replaceChildren(...ns){this.children=[];this._text="";this.append(...ns)}
  setAttribute(k,v){this.attrs[k]=String(v)}
  addEventListener(k,f){(this.listeners[k]??=[]).push(f)}
  event(k){for(const f of this.listeners[k]??[])f({preventDefault(){}})}
  click(){if(!this.disabled)this.event("click")}
  querySelectorAll(sel){let tags=sel.split(",").map(x=>x.toUpperCase());return this.children.flatMap(c=>[...(tags.includes(c.tagName)?[c]:[]),...c.querySelectorAll(sel)])}
 }
 const root={},doc={createElement:t=>new Elem(t)};
 for(const n of ["runtime.js","engine-tactical.js","engine-campaign.js","data-ledger.js","data-geography.js","data-map.js","data-hydro.js","data-prices.js","map_model.js","strategic_orders.js","diplomacy_ui.js"])new Function("globalThis","document",files[n])(root,doc);
 const E=root.EVS,M=root.EVSMapModel,O=root.EVSOrders,D=E.module("./diplomacy.cjs"),dip=root.EVSDiplomacy,ctx=E.context(),options=ctx.O.make(ctx.ledger,ctx.source).options,checks=[];
 const ok=(name,v)=>{if(!v)throw Error(name);checks.push(name)},walk=n=>[n,...n.children.flatMap(walk)],find=(p,id)=>walk(p).find(n=>n.id===id);
 const s={...options,genesis:{sites:options.sites,releaseTurn:options.releaseTurn},events:[],groups:[],sieges:[],turn:0,day:0,phase:"orders",rules:{...ctx.S.defaults,...options.rules,terrainCost:{...ctx.S.defaults.terrainCost,...options.rules.terrainCost}},roster:{cohorts:[],lots:[],plans:[]},engagements:[]},w={actor:null,state:s};
 for(const site of s.sites)site.recruited=0;
 const own=s.hexes.find(h=>h.owner==="Eregion"&&h.terrain==="open"),neutral=s.hexes.find(h=>h.owner==="Rhûn"&&h.terrain==="open");
 ok("same hex named",O.routeDiagnosis(s,"Eregion",own.id,own.id).includes("already"));ok("neutral controller named",O.routeDiagnosis(s,"Eregion",own.id,neutral.id).includes("Rhûn"));ok("playtest passage lists the denying controller",O.passageOwners(s,"Eregion",own.id,neutral.id).includes("Rhûn")&&O.passageOwners(s,"Eregion",own.id,own.id).length===0);ok("water diagnosis",O.routeDiagnosis(s,"Eregion",own.id,s.hexes.find(h=>h.terrain==="water").id).includes("impassable"));
 for(let a=1;a<=6;a++)for(let b=1;b<=6;b++){let r=dip.calculate(s,"Lindon","Dunlending ancestors","passage",["distant-war"],false,"dice",[a,b],"");if(r.total!==a+b-1||r.outcome!==D.diceOutcome(a+b-1))throw Error("dice parity")}checks.push("all 36 dice outcomes match canonical rules");
 for(const [pool,code,n] of [["he","VHI","High Elf melee"],["ha","VAR","High Elf archers"],["hc","VHI","High Elf Cohort"],["westknight","VHC","Rivendell Knight"]]){let c={id:pool,faction:"Eregion",profile:pool,code,kind:"ordinary",label:"ordinary remainder",domain:"personnel"};ok("named "+pool,M.troopName(c).includes(n));s.roster.cohorts.push(c);s.roster.lots.push({id:pool,cohortId:pool,owner:"Eregion",place:"site:home-06",status:"inactive",quantity:10000})}
 const panel=new Elem();let order;
 const orders=O.create(panel,{route(){},access(){},location:()=>"76,19",pending:()=>false,preview:e=>order=e});
 orders.update(w,{type:"site",id:"home-06"},false);orders.setKind("recruit",{site:"home-06"});ok("recruitment displays all troop names",panel.textContent.includes("High Elf melee")&&panel.textContent.includes("High Elf archers")&&panel.textContent.includes("High Elf Cohort"));
 const inputs=walk(panel).filter(n=>n.tagName==="INPUT"&&n.type==="number"&&n.attrs["aria-label"]?.startsWith("Quantity for "));
 ok("four distinct quantity inputs",inputs.length===4);inputs[0].value=100;inputs[0].event("input");ok("running selected total",panel.textContent.includes("Selected: 100 /"));
 find(panel,"order-evidence").value="Test mobilization";find(panel,"order-preview").click();ok("explicit selected lot with correct quantity: "+find(panel,"order-error").textContent,order?.moves.length===1&&order.moves[0].quantity===100);
 let filter=walk(panel).find(n=>n.attrs["aria-label"]==="Filter troops");filter.value="archers";filter.event("input");ok("filter keeps selected quantities and hides other rows",inputs.filter(n=>n.parent.hidden).length===3&&panel.textContent.includes("Selected: 100 /"));
 const dp=new Elem();let draft;const ui=dip.create(dp,{pending:()=>false,faction:()=>null,preview:e=>draft=e,commit(){},cancel(){}});
 ui.update(w,w,null,false);const set=(k,v,event=true)=>{let n=find(dp,"dip-"+k);n.value=v;if(event)n.event("change");return n},check=(k,v)=>{let n=find(dp,"dip-"+k);n.checked=v;n.event("change")};
 set("a","Lindon");set("b","Dunlending ancestors");set("request","passage");ok("odds shown before rolling",dp.textContent.includes("28% yes, 44% counteroffer, 28% no"));check("circ-distant-war",true);set("die1",3);set("die2",1);
 ok("screenshot shows live refusal",dp.textContent.includes("3 + 1 -1 = 3")&&dp.textContent.includes("Refusal"));
 find(dp,"dip-roll").click();ok("refusal preview canonical",draft?.result.outcome==="refusal"&&draft.result.agreement===false&&draft.terms==="");
 set("die1",6);set("die2",6);set("terms","Unrestricted passage");find(dp,"dip-preview").click();ok("canonical accepted agreement",draft?.result.agreement===true&&draft.result.total===11&&draft.terms==="Unrestricted passage");
 draft=null;set("die1",4);set("die2",4);find(dp,"dip-preview").click();ok("a counteroffer waits for a decision",!draft&&!!find(dp,"dip-accept")&&!!find(dp,"dip-decline"));find(dp,"dip-decline").click();ok("declined counteroffer makes no agreement",draft?.result.agreement===false);
 find(dp,"dip-accept").click();ok("accepted counteroffer records limited terms",draft?.result.agreement===true&&draft.acceptCounteroffer);set("terms","");find(dp,"dip-accept").click();ok("terms are filled in when left blank",draft.terms==="Passage, on limited terms");
 return {checks};
}
module.exports=verify;
if(require.main===module){const fs=require("node:fs"),path=require("node:path"),names=["runtime.js","engine-tactical.js","engine-campaign.js","data-ledger.js","data-geography.js","data-map.js","data-hydro.js","data-prices.js","map_model.js","strategic_orders.js","diplomacy_ui.js"];console.log(JSON.stringify(verify(Object.fromEntries(names.map(n=>[n,fs.readFileSync(path.join(__dirname,n),"utf8")]))),null,2))}

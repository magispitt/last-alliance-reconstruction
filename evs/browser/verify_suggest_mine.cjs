"use strict";
// "Suggest orders for my side": the player's own side gets suggestions only when asked, for any faction, and nothing is
// ordered without approval.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
class Elem{
 constructor(tag){this.tag=tag;this.children=[];this.on={};this.text=""}
 get textContent(){return this.text+this.children.map(x=>x.textContent).join("")} set textContent(v){this.text=v;this.children=[]}
 append(...x){this.children.push(...x)} replaceChildren(...x){this.children=x} addEventListener(k,f){this.on[k]=f} click(){this.on.click()}
}
const root={},document={createElement:tag=>new Elem(tag)};
for(const n of ["runtime.js","engine-tactical.js","engine-campaign.js","data-ledger.js","data-opening.js","data-geography.js","data-map.js","data-hydro.js","data-prices.js","map_model.js","strategic_orders.js","campaign_command.js","logistics.js","campaign_play.js","suggest.js","suggest_ui.js"])new Function("globalThis","document",fs.readFileSync(path.join(__dirname,n),"utf8"))(root,document);
const E=root.EVS,C=root.EVSCommand,L=root.EVSLogistics,G=root.EVSSuggest;
let n=0;const t=(name,f)=>{f();n++;console.log("PASS "+name)},names={army:id=>id,place:h=>h},all=e=>[e,...e.children.flatMap(all)];
let base=L.configure(E.open("p02f-v4"),{enabled:true,build:true});
base=E.order(base,{kind:"supply-trains",policy:"supply-trains-2026-12-20",rangeKm:100,lossPermillePer100km:100,haulage:true,evidence:"suggested orders regression"});
const play=side=>G.hand(base,G.offered(base).filter(f=>f!==side),true),M=play("Mordor");
let told;
t("a side played by hand gets the suggestions it would get if handed over, and stays the player's",()=>{
 assert.equal(G.ready(M,["Mordor"]),false);G.work(M,names,0,["Mordor"]);assert.equal(G.ready(M,["Mordor"]),true);
 const mine=G.list(M,names,{of:["Mordor"]});
 // Worked out afresh, as if Mordor were handed over.
 told=G.list(G.hand(E.resume(E.save(base)),"Mordor",true),names);assert.ok(told.length);assert.deepEqual(mine,told);assert.ok(!G.handed(M).includes("Mordor"));assert.deepEqual(C.data(M).operations,[]);
 assert.ok(!G.list(G.skip(M,mine[0]),names,{of:["Mordor"]}).some(x=>x.key===mine[0].key))});
t("every faction with an army can ask",()=>{for(const f of G.offered(base)){const w=play(f);assert.ok(G.list(w,names,{of:[f]}).every(x=>x.faction===f),f)}});
// The panel, on a page that works nothing out by itself (no timer): the lists are prepared here.
const host=new Elem("div");let w=M,army=null,ordered=[],looked=0;
const ui=root.EVSSuggestUI.create(host,{model:()=>({s:w.state,armyName:names.army,placeName:names.place}),selectedArmy:()=>army,message:m=>{if(m)throw Error(m)},status:()=>"",hidden:()=>false,busy:(m,f)=>f(),
 show:()=>{army=null;ui.update(w,false)},preview:next=>{looked++;ordered.push(next)},replace:next=>ordered.push(next)});
const find=id=>all(host).find(x=>x.id===id),button=text=>all(host).find(x=>x.tag==="button"&&x.textContent===text),see=()=>{ui.update(w,false);ui.update(w,false)};
t("the panel offers it, lists nothing before it is asked, and approves one order at a time",()=>{
 see();assert.ok(find("suggest-mine"));assert.ok(!find("own-suggestions").textContent.includes(told[0].title));
 find("suggest-mine").click();const own=find("own-suggestions");assert.match(own.textContent,/Suggestions for Mordor/);for(const x of told)assert.ok(own.textContent.includes(x.title));
 assert.deepEqual(ordered,[]);all(own).find(x=>x.textContent==="Approve").click();assert.equal(ordered.length,1);assert.ok(C.data(ordered[0]).operations.length);
 button("Hide").click();assert.ok(find("suggest-mine"))});
t("approving all of them acts at once, unless passage or an answer needs a look first",()=>{
 see();find("suggest-mine").click();const rows=told.filter(x=>x.kind!=="hold");assert.ok(rows.length>1);const asks=rows.some(x=>x.passage.length||x.kind==="talk"),was=ordered.length;looked=0;
 find("suggest-mine-all").click();assert.equal(ordered.length,was+1);assert.equal(looked,asks?1:0);assert.deepEqual(C.data(ordered.at(-1)).operations,C.data(G.approveAll(w,names,rows).next).operations);button("Hide").click()});
t("with one of your armies selected it is one line; with another side's army it is not there",()=>{
 army=w.state.groups.find(g=>g.owner==="Mordor").id;see();assert.ok(find("suggest-mine"));find("suggest-mine").click();assert.equal(army,null);assert.match(find("own-suggestions").textContent,/Suggestions for Mordor/);
 army=w.state.groups.find(g=>g.owner==="Mordor").id;see();assert.match(find("own-suggestions").textContent,/for your side\. See/);
 army=w.state.groups.find(g=>g.owner==="Eregion").id;see();assert.equal(find("own-suggestions"),undefined)});
t("it is not there when every side is played by hand or none is",()=>{army=null;w=base;see();assert.equal(find("suggest-mine"),undefined);w=G.hand(base,G.offered(base),true);see();assert.equal(find("own-suggestions"),undefined)});
t("approving only the gathering leaves the road that goes with it on the list",()=>{
 const gather=told.find(x=>x.kind==="gather"),road=told.find(x=>x.kind==="road");assert.ok(gather&&road);
 const left=G.list(G.approve(M,gather,names).next,names,{of:["Mordor"]}).find(x=>x.kind==="road");assert.deepEqual([left?.to,left?.ids],[road.to,road.ids])});
console.log(n+" own-side suggestion checks passed");

"use strict";
// After a skirmish between detachments the battle desk shows its losses and offers what can come next: another skirmish,
// the main battle in Lost Battles, or one side backing off. What cannot be played is left out.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");const root={};
for(const n of ["runtime.js","engine-tactical.js","engine-campaign.js","data-ledger.js","data-opening.js","data-geography.js","data-map.js","data-hydro.js","data-prices.js","map_model.js","strategic_orders.js","campaign_command.js","logistics.js","campaign_play.js","report_text.js","battle_guide.js"])new Function("globalThis",fs.readFileSync(path.join(__dirname,n),"utf8"))(root);
const E=root.EVS,P=root.EVSPlay,S=E.context().S,ui_src=fs.readFileSync(path.join(__dirname,"battle_ui.js"),"utf8");
const autoPlan=new Function("E","ctx",ui_src.slice(ui_src.indexOf(" function autoPlan("),ui_src.indexOf(" function packing("))+"return autoPlan")(E,()=>E.context());
let n=0;const t=(name,f)=>{f();n++;console.log("PASS "+name)};
const start=E.open("p02f-v5"),hex="90,20",mordor="p02b-home-27-001",lindon="p02b-home-20-001";
const facing={...start,state:{...start.state,groups:start.state.groups.map(g=>[mordor,lindon].includes(g.id)?{...g,hex}:g)}};
const met=P.settleEncounter(facing,hex,{override:{id:"pitched-battle"},reason:"Both sides fight"}).next;
const node=(tag,text)=>({tag,textContent:text??"",children:[],on:{},value:"",checked:false,hidden:false,append(...x){this.children.push(...x)},addEventListener(k,f){(this.on[k]??=[]).push(f)}});
const put=(h,tag,text)=>{const x=node(tag,text);h.children.push(x);return x},all=h=>h.children.flatMap(c=>[c,...all(c)]);
const ui={put,btn:(h,s,f)=>Object.assign(put(h,"button",s),{click:f}),number:(h,l,v)=>Object.assign(put(h,"input",l),{value:String(v)}),select:(h,l,o,v)=>Object.assign(put(h,"select",l),{value:String(v??o[0]?.[0]??"")}),check:(h,l)=>put(h,"input",l),details:(h,l)=>put(h,"details",l),autoPlan,setupPacket(){}};
// A guided desk over one world; `again` builds a fresh desk, as after a reload.
function desk(world){
 let w=world,msg="",said=null,active=null;const make=()=>root.EVSBattleGuide.create(ui,{commit:(next,m,r)=>{w=next;msg=m;said=r},open(id){active=id},names:()=>root.EVSMapModel.make(w,S),rerender(){}});let guide=make();
 const show=()=>{const h=node("div");guide.render(h,w,{battles:w.state.engagements.filter(e=>e.status==="reserved"),activeId:active,contacts:P.contacts(w),location:null});return all(h)};
 const find=s=>show().find(x=>x.tag==="button"&&x.textContent===s),press=s=>{const b=find(s);assert.ok(b,"no button: "+s);b.click()};
 const setup=game=>{const ns=show(),g=ns.find(x=>x.textContent==="Game");if(game){g.value=game;g.on.change.forEach(f=>f())}const points=ns.find(x=>/^Points for the larger side/.test(x.textContent));if(points)points.value="700";ns.find(x=>x.textContent==="Set up the battle").click();return g.value};
 const record=()=>{const ns=show();ns.find(x=>x.textContent==="Who held the field?").value="0";ns.filter(x=>x.tag==="input"&&/^(Killed|Wounded)$/.test(x.textContent)).forEach(x=>x.value="10");ns.find(x=>x.textContent==="Record the result").click()};
 return {show,find,press,setup,record,reload(){guide=make()},text:()=>show().map(x=>x.textContent).join("\n"),get w(){return w},get msg(){return msg},get said(){return said}};
}
const MAIN="The main battle in Lost Battles",AGAIN="Another skirmish";
t("a recorded skirmish shows its losses and the choices, also after a reload",()=>{
 const d=desk(met);d.setup("SBG");d.record();assert.match(d.msg,/^Skirmish recorded/);assert.equal(d.said.title,"Lindon won the skirmish");
 for(let i=0;i<2;i++){assert.match(d.text(),/After the skirmish/);assert.match(d.text(),/Lost \d+ killed and \d+ wounded of the \d+ soldiers in the skirmish\./);assert.ok(d.find(AGAIN)&&d.find(MAIN));d.reload()}});
t("another skirmish keeps the same game, and there is a way back to the choices",()=>{
 const d=desk(met);d.setup("SBG");d.record();d.press(AGAIN);assert.equal(d.show().find(x=>x.textContent==="Game").value,"SBG");d.press("Back to the choices after the skirmish");assert.ok(d.find(MAIN));
 d.press(AGAIN);assert.equal(d.setup(),"SBG");d.record();assert.ok(d.find(AGAIN),"the choices return after the second skirmish")});
t("the main battle opens with Lost Battles chosen, and its result is a battle, not a skirmish",()=>{
 const d=desk(met);d.setup("WotR");d.record();d.press(MAIN);assert.equal(d.setup(),"LB");d.record();assert.match(d.msg,/^Battle recorded/);assert.doesNotMatch(d.text(),/After the skirmish/)});
t("Continue leads back to the choices while they are open",()=>{
 const d=desk(met);d.setup("SBG");d.record();const r=P.run(d.w,{maxMonths:1,idleMonth:true});assert.equal(r.months,0);assert.equal(r.contact?.hex,hex)});
t("a choice that cannot be played is left out, and sending one side back ends the standoff",()=>{
 // A side reduced to a few hundred soldiers cannot field 3 Lost Battles counters.
 const s=JSON.parse(JSON.stringify(start.state)),co=new Map(s.roster.cohorts.map(c=>[c.id,c])),gone=[],at=s.groups.find(g=>g.id===lindon).hex;s.groups=s.groups.map(g=>g.id===mordor?{...g,hex:at}:g);
 for(const l of s.roster.lots)if(l.place==="group:"+mordor&&co.get(l.cohortId).kind==="ordinary"&&co.get(l.cohortId).domain==="personnel"){const keep=Math.round(l.quantity*.02);gone.push({...l,id:l.id+"#scattered",quantity:l.quantity-keep,status:"regrouping",place:null});l.quantity=keep}
 s.roster.lots=s.roster.lots.filter(l=>l.quantity>0).concat(gone);
 const d=desk(P.settleEncounter({...start,state:s},at,{override:{id:"pitched-battle"},reason:"Uneven battle check"}).next);d.setup("SBG");d.record();
 assert.ok(d.find(AGAIN));assert.equal(d.find(MAIN),undefined);const back=d.show().filter(x=>x.className==="skirmish-back");assert.ok(back.length,"nobody can back off");
 back[0].click();assert.equal(P.contacts(d.w).filter(c=>c.hex===at).length,0)});
console.log(n+" skirmish follow-up checks passed");

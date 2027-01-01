// One whole war with every side on suggested orders, in Node: the balance war script, with the supply raid trial as an
// option (RAIDS = rations a raider takes in a month, LOCALS = largest band that lives off the people around it) and a
// count of raids and hunger. Not part of the game; not to be merged.
// node raid_war.cjs <1693|3429> <seed> <folder> <minutes> <last month>   Goes on from <folder>/save.json when there is one.
const fs=require("fs"),path=require("path"),[,,start,seed,dir,mins,END]=process.argv,B=process.env.BR||path.join(__dirname,"../browser"),r={};fs.mkdirSync(dir,{recursive:true});
for(const n of ["runtime","engine-tactical","engine-campaign","data-ledger","data-opening","data-geography","data-map","data-hydro","data-prices","map_model","strategic_orders","diplomacy_ui","report_text","wotr_scenarios","battle_guide","campaign_command","logistics","campaign_play","suggest_diplomacy","suggest","war_report","chronicle","ending"])new Function("globalThis",fs.readFileSync(path.join(B,n+".js"),"utf8").replaceAll("halted.has(a.id)&&a.op.target","halted.has(a.id)&&a.op?.target").replace("return {render,estimate,unattended};","return {render,estimate,unattended,simulate};"))(r); // simulate: the computer's Lost Battles game, for fights at walls too
const E=r.EVS,G=r.EVSSuggest,P=r.EVSPlay,S=E.context().S,Wr=r.EVSWars,En=r.EVSEnding,T0=Date.now(),F=n=>path.join(dir,n);
const L=(...a)=>fs.appendFileSync(F("log.txt"),a.join(" ")+"\n"),out=o=>fs.appendFileSync(F("data.jsonl"),JSON.stringify(o)+"\n");
if(fs.existsSync(F("done.json")))process.exit(0);
let w;
if(fs.existsSync(F("save.json")))w=E.resume(fs.readFileSync(F("save.json"),"utf8"));
else{ // as the page's Start button does
 const e=o=>w=E.order(w,{evidence:"balance war",reason:"balance war",...o});w=E.open(E.module("./starts.cjs").STARTS[start==="3429"?1:0].openings[0].id);w=r.EVSLogistics.configure(w,{enabled:true,build:true});
 e({kind:"supply-trains",policy:"supply-trains-2026-12-20",rangeKm:100,lossPermillePer100km:100,haulage:true,enemyLand:true});e({kind:"captured-output",policy:"captured-output-2026-12-22",permille:500});
 e({kind:"forward-depots",policy:"forward-depots-2026-12-23",enabled:true});e({kind:"peace-terms",policy:"good-and-evil-2026-12-24",enabled:true});e({kind:"campaign-dice",seed:(Math.imul(+seed,2654435761)>>>0)||1});e({kind:"garrison-food",policy:"garrison-food-2026-12-28",enabled:true});if(process.env.RAIDS)e({kind:"supply-raids",policy:"supply-raids-2026-12-30",enabled:true,floor:50,perMan:+process.env.RAIDS});if(process.env.HUNGER)e({kind:"hunger-losses",policy:"hunger-losses-2026-12-28",enabled:true,permille:+process.env.HUNGER,gone:500});if(process.env.THREE){w=E.order(w,{...P.riverOrder(w),evidence:"balance war",reason:"balance war"});e({kind:"winter",policy:"winter-2026-12-28",enabled:true});e({kind:"camp-sickness",policy:"camp-sickness-2026-12-28",enabled:true})}w=G.hand(w,G.offered(w),true)}
// The proposals' dice: their own row for each war, and for each stretch of it.
let q=(Math.imul(+seed,40503)^Math.imul(w.state.events.length+1,2654435761))>>>0;Math.random=()=>{q=q+0x6D2B79F5|0;let z=Math.imul(q^q>>>15,1|q);z=z+Math.imul(z^z>>>7,61|z)^z;return((z^z>>>14)>>>0)/4294967296};
const names=()=>{const m=r.EVSMapModel.make(w,S);return {m,army:m.armyName,place:m.placeName}};
// The battle desk's own way of making up a side's roster, taken out of the page's file.
const desk0=fs.readFileSync(path.join(B,"battle_ui.js"),"utf8"),from=desk0.indexOf(" function autoPlan("),to=desk0.indexOf(" function packing(");if(from<0||to<from)throw Error("autoPlan not found");
const autoPlan=new Function("E","ctx","now",desk0.slice(from,to).replace("stock=w.state.roster","stock=now().state.roster")+"\nreturn autoPlan")(E,()=>E.context(),()=>w);
// A stand-in for the battle desk, for what the game does not settle by itself (sieges, third sides).
const node=(tag,text)=>({tag,textContent:text??"",children:[],on:{},value:"",checked:false,hidden:false,className:"",open:false,append(...x){this.children.push(...x)},addEventListener(k,f){(this.on[k]??=[]).push(f)}}),put=(h,tag,text)=>{const n=node(tag,text);h.children.push(n);return n};
const ui={put,btn:(h,t,f)=>{const n=put(h,"button",t);n.click=f;return n},number:(h,l,v)=>{const n=put(h,"input",l);n.value=String(v);return n},select:(h,l,o,v)=>{const n=put(h,"select",l);n.options=o;n.value=String(v??o[0]?.[0]??"");return n},check:(h,l)=>{const n=put(h,"input",l);n.type="checkbox";return n},details:(h,l)=>put(h,"details",l),autoPlan,setupPacket(){}};
const all=(n,o=[])=>{for(const c of n.children){o.push(c);all(c,o)}return o};let active=null;
const guide=r.EVSBattleGuide.create(ui,{commit:(n,msg)=>{w=n;L("  desk:",msg)},open:id=>{active=id},names:()=>names().m,rerender(){}});
const strength=x=>{const cs=new Map(w.state.roster.cohorts.map(c=>[c.id,c])),gs=new Map(w.state.groups.map(g=>[g.id,g])),hx=P.waiting(w)[0]?.hex;let v=0;for(const l of w.state.roster.lots)if(l.status==="ready"&&l.place?.startsWith("group:")){const g=gs.get(l.place.slice(6)),c=cs.get(l.cohortId);if(g?.hex===hx&&x.textContent.includes(g.owner)&&c?.domain==="personnel")v+=l.quantity*G.worth(c.code)}return v};
const tally={settled:0,desk:0},bands={},short={},plus=(o,k,n=1)=>{o[k]=(o[k]??0)+n};let near=null;
function desk(){ // one press; false when nothing on the desk works
 const h=node("div"),bs=w.state.engagements.filter(e=>e.status==="reserved");guide.render(h,w,{battles:bs,activeId:active,contacts:P.waiting(w),location:null});
 const held=all(h).find(x=>x.tag==="select"&&/held/.test(x.textContent));if(held&&held.value==="")held.value="none";
 const ns=all(h).filter(x=>x.tag==="button"),press=x=>{const was=w;try{x.click();return w!==was}catch(e){L("  desk error:",x.textContent,e.message.slice(0,200));return false}};
 const by=re=>ns.filter(x=>re.test(x.textContent)),quick=[...by(/^Let the computer/),...by(/^Estimate the result/),...by(/ falls back$/),...by(/^Record/),...by(/^Set up/)];if(quick.some(press))return true;
 return by(/^(Send .* back|Let |Lift the siege|Accept the surrender)|slip away$/).map(x=>[strength(x),x]).sort((a,b)=>a[0]-b[0]).some(([,x])=>press(x));
}
// Each month, every army of 10,000 or more that trains feed: what it needed, what it went without, whether it is falling
// back, and what a raid in force (500 or more raiders at one place) or small bands, or an army near the road, took from its trains.
function roads(){if(!w.state.raids&&!w.state.trains)return;const s=w.state,hosts=new Map(),ops=new Map();for(const o of w.command?.operations??[])if(!o.paused)for(const m of o.members)ops.set(m.id,o);
 for(const g of s.groups)if(S.present(s,g)){const k=g.owner+"|"+g.hex;hosts.set(k,[...(hosts.get(k)??[]),g])}
 for(const [k,gs] of hosts){const men=gs.reduce((n,g)=>n+S.raiders(s,g),0);if(men<10000||s.sites.some(d=>d.hex===gs[0].hex&&d.owner===gs[0].owner&&d.production>0))continue;const ids=new Set(gs.map(g=>g.id));let force=0,small=0,army=0,raiders=0;
  for(const x of s.raids?.last??[])if(ids.has(x.from)){const b=s.groups.find(g=>g.id===x.band),n=b?S.raiders(s,b):0;const q=x.missed??0;if(!/-(raid|post|hunt|scout)-/.test(x.band))army+=q;else if(n>=500&&/-raid-/.test(x.band)){force+=q;raiders=Math.max(raiders,n)}else small+=q}
  fs.appendFileSync(F("roads.jsonl"),JSON.stringify([s.turn,k,men,gs.reduce((n,g)=>n+(g.lastSupply?.need??0),0),gs.reduce((n,g)=>n+(g.lastSupply?.deficit??0),0),gs.reduce((n,g)=>n+g.stock,0),force,small,raiders,gs.some(g=>/^(Fall back|Regroup|Go home|Return)/.test(ops.get(g.id)?.name??""))?1:0,gs.map(g=>g.id),army])+"\n")}}
// Every raiding party each month: its men, and what it kept from arriving.
function out4(){const s=w.state,hit=new Map();for(const x of s.raids?.last??[])hit.set(x.band,(hit.get(x.band)??0)+(x.missed??0));
 for(const g of s.groups)if(/-(raid|post|hunt|scout)-\d+$/.test(g.id)&&S.present(s,g))fs.appendFileSync(F("parties.jsonl"),JSON.stringify([s.turn,g.id,g.owner,S.raiders(s,g),hit.get(g.id)??0])+"\n")}
function fights(){
 const hexes=new Set(),ids=new Set();
 for(let k=0;k<40;k++){const cs=P.waiting(w),bs=w.state.engagements.filter(e=>e.status==="reserved");if(!cs.length&&!bs.length){if(hexes.size)near=new Set(w.state.groups.filter(g=>ids.has(g.id)||[...hexes].some(h=>r.EVSCommand.distance(g.hex,h)<=20)).map(g=>g.owner));return true}
  for(const c of cs){hexes.add(c.hex);for(const g of c.groups??[])ids.add(g)}
  if(!bs.length){const c=cs[0],x=G.shutter(w,c.hex);if(x){const n=names(),row=G.list(w,n,{all:true}).find(y=>y.kind==="walls"&&y.to===c.hex);if(row){w=G.approve(w,row,n).next;continue}}
   const u=guide.unattended(w,c.hex,true);if(u&&u.next!==w){w=u.next;tally.settled++;L("  fight:",u.text.replace(/\n/g," ").slice(0,300));continue}}
  if(!bs.length){let x=null;for(const f of [guide.simulate,guide.estimate])if(!x)try{x=f(w,cs[0].hex)}catch(e){L("  not settled:",e.message.slice(0,160))}if(x){w=x.next;tally.walls=(tally.walls??0)+1;L("  fight at walls or by a ruling:",x.text.replace(/\n/g," ").slice(0,300));continue}}
  tally.desk++;if(!desk())return false}
 return false}
function snap(){const s=w.state,co=new Map(s.roster.cohorts.map(c=>[c.id,c])),men={},lost={},land={},towns={};
 for(const l of s.roster.lots)if(co.get(l.cohortId)?.domain==="personnel"){const f=l.owner??co.get(l.cohortId).faction,t=["dead","captured","missing","disabled"].includes(l.status)?(lost[f]??={}):null;if(t)t[l.status]=(t[l.status]??0)+l.quantity;else if(["ready","wounded","regrouping","committed"].includes(l.status))men[f]=(men[f]??0)+l.quantity}
 for(const d of s.sites)if(d.production>0){land[d.owner]=(land[d.owner]??0)+d.production;towns[d.owner]=(towns[d.owner]??0)+1}
 const M=s.relations.filter(x=>[x.a,x.b].includes("Mordor")&&x.kind!=="neutral").map(x=>[x.a==="Mordor"?x.b:x.a,x.kind]);
 const out3={};for(const g of s.groups)if(/-(raid|post|hunt|scout)-\d+$/.test(g.id)&&S.present(s,g))plus(out3,g.id.match(/-(raid|post|hunt|scout)-\d+$/)[1]);
 return {t:s.turn,raids:s.raids?{taken:s.raids.taken,eaten:s.raids.eaten}:null,bands,short,out:out3,robbed:s.events.flatMap(e=>(e.robbed??[]).filter(x=>!x.war).map(x=>x.by+">"+x.of)),men,lost,land,towns,mordor:M,wars:s.relations.filter(x=>x.kind==="hostile").map(x=>x.a+"/"+x.b),sec:Math.round((Date.now()-T0)/1000)}}
const save=()=>{fs.writeFileSync(F("save.tmp"),E.save(w));fs.renameSync(F("save.tmp"),F("save.json"))};
function finish(kind){const s=w.state,first=new Map(s.genesis.sites.map(d=>[d.id,d]));out({end:kind,...snap(),battles:Wr.battles(s),captures:Wr.captures(s),taken:s.sites.filter(d=>first.has(d.id)&&first.get(d.id).owner!==d.owner&&(d.production>0||first.get(d.id).production>0)).map(d=>[names().place(d.hex),first.get(d.id).owner,d.owner,first.get(d.id).production])});save();fs.writeFileSync(F("done.json"),JSON.stringify({start,seed,end:kind,turn:s.turn,tally}));L("DONE",JSON.stringify(kind),s.turn)}
if(w.state.turn===0)out({...snap(),kinds:Object.keys(E.module("./starts.cjs").of(w.state).ending.kinds)});
let still=0,saved=Date.now(),lastSnap=w.state.turn;
try{for(;;){
 if(w.state.turn>=+END){finish({kind:"time"});break}
 if(Date.now()-T0>mins*60000){save();L("PAUSE",w.state.turn);break}
 if(Date.now()-saved>1200000){save();saved=Date.now()}
 const was=w,t0=Date.now(),n=names(),handed=G.handed(w),of=near?handed.filter(f=>near.has(f)):null;near=null;
 const rows=G.list(w,n,of?{of}:{});if(rows.length){const a=G.approveAll(w,n,rows);w=a.next;for(const x of rows)if(["raid","hunt","post","scout"].includes(x.kind)){plus(bands,x.faction+"|"+x.kind);fs.appendFileSync(F("sent.jsonl"),JSON.stringify([w.state.turn,x.faction,x.kind,x.band??0,x.against??"",a.approved===rows.length?1:0])+"\n")}}
 const t1=Date.now(),ending=En.watcher(w),x=P.run(w,{budget:still>3?1000:120,maxMonths:1,allowShort:true,idleMonth:true,watchFood:true,others:()=>true,pause:(c,met)=>ending(c,met)??G.watcher(w,n)(c,met)});w=x.next;
 if(w.state.turn>was.state.turn){for(const g of w.state.groups)if(g.lastSupply?.deficit>0)plus(short,g.owner,g.lastSupply.deficit);roads();out4()}
 L("turn",w.state.turn,x.event.kind,"orders",rows.length,"ms",t1-t0,Date.now()-t1,(x.event.text??"").slice(0,160));
 if(!fights()){const c=P.waiting(w)[0],by=c&&w.state.groups.filter(g=>g.hex===c.hex).map(g=>[g.id,g.owner,g.command??""]);L("STOP battle",JSON.stringify({c,by,res:w.state.engagements.filter(e=>e.status==="reserved").length}));save();finish({kind:"stuck",why:"battle"});break}
 const e=En.due(w);if(e){finish(e);break}
 if(w.state.turn-lastSnap>=6){lastSnap=w.state.turn;out(snap())}
 still=w.state.turn===was.state.turn?still+1:0;if(still===30)L("STOP 30 times",JSON.stringify({contacts:S.contacts(w.state),sieges:w.state.sieges.filter(z=>z.status==="active"),walls:w.state.groups.flatMap(g=>S.present(w.state,g)?w.state.sites.filter(d=>d.hex===g.hex&&S.relation(w.state,g.owner,d.owner)==="hostile").map(d=>[g.id,g.owner,g.command??"",d.id,d.owner,d.fort,g.hex,w.command.operations.filter(o=>!o.paused&&o.members.some(m=>m.id===g.id)).map(o=>o.name)]):[])}));if(still>60){finish({kind:"stuck",why:x.event.kind+": "+(x.event.text??"").slice(0,300)});break}
}}catch(e){L("ERROR",e.stack.slice(0,1500));try{save()}catch{}process.exitCode=1}

const fs=require("fs"),path=require("path");const dir=path.join(__dirname,"../../../browser");const root={};
for(const n of ["runtime.js","engine-tactical.js","engine-campaign.js","data-ledger.js","data-geography.js","data-map.js","data-hydro.js","data-prices.js","data-opening.js","map_model.js","strategic_orders.js","campaign_command.js","logistics.js","campaign_play.js"])new Function("globalThis",fs.readFileSync(path.join(dir,n),"utf8"))(root);
const E=root.EVS,P=root.EVSPlay,C=root.EVSCommand,L=root.EVSLogistics;const [,,kind,trains,from,to,outFile]=process.argv;
let w0=E.open(process.env.EVS_OPENING||"p02f-v2");if(trains!=="off")w0=E.order(w0,{kind:"supply-trains",policy:"supply-trains-2026-12-20",rangeKm:100,lossPermillePer100km:100,...(trains==="haul"?{haulage:true}:{}),evidence:"Owner baseline 2026-12-20",reason:"M2 re-measure"});
let list;if(kind==="poi")list=JSON.parse(fs.readFileSync(path.join(__dirname,"poi120.json")));else{const csv=fs.readFileSync(path.join(__dirname,"../../p02f/v2/paired-162-coverage.csv"),"utf8").trim().split("\n");const h=JSON.parse("["+csv[0]+"]");list=csv.slice(1).map(l=>{const v=JSON.parse("["+l+"]");const o=Object.fromEntries(h.map((k,i)=>[k,v[i]]));return {id:o.owner+"/"+o.group+"->"+o.to,owner:o.owner,ids:[o.group],target:o.to,prior:o.timed==="true"?"timed":o.alreadyAtTarget==="true"?"at":o.blockers}})}
list=list.slice(+from,+to);const TE="Hardware moved by the formation's own crews and draught teams (M2 screen)";
const by=(a,id)=>a.find(x=>x.id===id);
// One or more marches issued together (a faction sends every formation home at once), run to completion.
function leg(w,owner,ids,target,maxMonths=12){return legs(w,owner,[{ids,target}],maxMonths)}
function legs(w,owner,moves,maxMonths=12){
 let cur=w;const opIds=[],all=moves.flatMap(m=>m.ids);
 for(const m of moves){const d=P.draft(cur,{scope:"faction:"+owner,ids:m.ids,target:m.target,radius:0,kind:"march",transportEvidence:TE});if(d.issue)return {ok:false,w,reason:"draft: "+d.issue,months:0,deficit:0};cur=d.next;opIds.push(d.id)}
 let start=w.state.turn,deficit=0,guard=0;
 const done=()=>opIds.every(id=>{const o=by(C.data(cur).operations,id),p=P.status(cur,o);return p.arrived===p.total&&!p.pendingNetwork&&(!L.requiresInfrastructure(cur,o)||p.network==="Active supply network")});
 while(!done()){if(cur.state.turn-start>=maxMonths||guard++>60)return {ok:false,w:cur,reason:"limit",months:cur.state.turn-start,deficit};
  const prevTurn=cur.state.turn,x=P.advance(cur,{budget:120});const nxt=x.next;
  if(nxt.state.turn>prevTurn)deficit+=all.reduce((n,g)=>n+(by(nxt.state.groups,g)?.lastSupply?.deficit??0),0);
  if(x.contact)return {ok:false,w:nxt,reason:"contact: "+x.stopReason,months:nxt.state.turn-start,deficit};
  if(x.stop&&!(x.commands&&x.stopReason?.startsWith("Logistics preview action limit"))&&!x.spotted?.length)return {ok:false,w:nxt,reason:x.stopReason,months:nxt.state.turn-start,deficit};
  if(nxt===cur)return {ok:false,w:cur,reason:"no progress",months:cur.state.turn-start,deficit};cur=nxt}
 for(const id of opIds)cur=C.pause(cur,id,true);
 return {ok:deficit===0,w:cur,reason:deficit?"deficit "+deficit:"",months:cur.state.turn-start,deficit}
}
for(const s of list){const t=Date.now();let row={id:s.id,prior:s.prior};
 try{const ids=s.ids.filter(id=>w0.state.groups.some(g=>g.id===id));const home=new Map(ids.map(id=>[id,by(w0.state.groups,id).hex]));
  const a=leg(w0,s.owner,ids,s.target);row.out={ok:a.ok,months:a.months,reason:(a.reason??"").slice(0,200)};
  if(a.ok){const moves=[...new Set(home.values())].map(h=>({target:h,ids:ids.filter(id=>home.get(id)===h&&by(a.w.state.groups,id)?.hex!==h)})).filter(m=>m.ids.length);
   const b=moves.length?legs(a.w,s.owner,moves):{ok:true,months:0,reason:""},okAll=b.ok,m=b.months,why=b.reason??"";
   row.back={ok:okAll,months:m,reason:why.slice(0,200)}}
 }catch(e){row.err=e.message.slice(0,200)}
 row.pass=!!(row.out?.ok&&row.back?.ok);row.ms=Date.now()-t;fs.appendFileSync(outFile,JSON.stringify(row)+"\n")}

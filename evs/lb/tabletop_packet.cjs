"use strict";
// Tabletop setup packets (roadmap P14). Turns a validated physical battle manifest plus its
// packed SBG/WotR roster (tabletop_roster.pack) or its native LB counter allocation into one
// printable / exportable packet per scope. The campaign roster stays 1:1; the table scale is an
// explicit gameplay parameter applied to the packet only. No profiles, prices or rules text are
// invented or copied: every line carries the source reference row it came from, unpriced and
// unrepresented troops are listed with the reason they are off the table.
const plural=u=>u==="company"?"companies":u+"s",ok=(v,m)=>{if(!v)throw Error(m)},sum=(a,f)=>a.reduce((n,x)=>n+f(x),0),pos=n=>Number.isSafeInteger(n)&&n>0;

// Largest-remainder apportionment of a side's on-table count (round(items/scale)) across its lines,
// ties broken by line order. With keepEveryProfile a line that would vanish keeps one figure, so a
// lone hero or engine is never dropped.
function apportion(lines,scale,keepEveryProfile){
 const exact=lines.map(l=>l.items/scale),table=exact.map(Math.floor);
 let left=Math.round(sum(exact,x=>x))-sum(table,x=>x);
 const order=lines.map((l,i)=>i).sort((a,b)=>(exact[b]-table[b])-(exact[a]-table[a])||a-b);
 for(const i of order){if(left<=0)break;if(exact[i]>table[i]){table[i]++;left--}}
 // A kept profile that rounds to nothing gets one figure on top, rather than taking a seat from another line.
 return keepEveryProfile?table.map(n=>Math.max(1,n)):table;
}
function describe(manifest,componentId){const c=manifest.components.find(x=>x.id===componentId);return c?{profile:c.profile,faction:c.faction,kind:c.kind,domain:c.domain,side:c.side}:{profile:componentId,faction:null,kind:null,domain:null,side:null}}

function tabletopSides(manifest,roster,scale,keepEveryProfile){
 return [0,1].map(side=>{
  const raw=roster.lines.filter(l=>l.side===side),grouped=new Map();
  for(const l of raw){const key=l.profile+"|"+(l.options??"")+"|"+(l.reference?l.reference.table+":"+l.reference.line:"manual");
   const g=grouped.get(key)??{profile:l.profile,options:l.options??null,reference:l.reference??null,pointScope:l.pointScope,items:0,points:l.points===null?null:0,lineIds:[],personnel:0,creatures:0,hardware:0};
   g.items+=l.items;g.points=g.points===null||l.points===null?null:g.points+l.points;g.lineIds.push(l.id);g.personnel+=l.dimensions.personnel;g.creatures+=l.dimensions.creature;g.hardware+=l.dimensions.hardware;grouped.set(key,g)}
  const lines=[...grouped.values()],table=apportion(lines,scale,keepEveryProfile);
  const out=lines.map((l,i)=>({...l,unitPoints:l.points===null?null:l.points/l.items,tableItems:table[i],tablePoints:l.points===null?null:Math.round(l.points/l.items*table[i]),exactShare:+(l.items/scale).toFixed(3)}));
  const residuals=roster.residuals.map(r=>({...describe(manifest,r.componentId),componentId:r.componentId,quantity:r.quantity})).filter(r=>r.side===side).map(r=>({...r,reason:"not packed into a whole priced "+(roster.system==="SBG"?"model":"company")+"; referee ruling needed"}));
  return {side,lines:out,totals:{campaignItems:sum(out,l=>l.items),tableItems:sum(out,l=>l.tableItems),knownPoints:sum(out.filter(l=>l.points!==null),l=>l.points),tablePoints:sum(out.filter(l=>l.tablePoints!==null),l=>l.tablePoints),unpricedLines:out.filter(l=>l.points===null).length,personnel:sum(out,l=>l.personnel),creatures:sum(out,l=>l.creatures),hardware:sum(out,l=>l.hardware),residualTroops:sum(residuals,r=>r.quantity)},residuals};
 });
}
// Smallest whole scale whose larger side fits within the points target. One scale for both
// sides, so the campaign's force ratio survives the trip to the table.
function scaleForPoints(manifest,roster,targetPoints,keepEveryProfile=true){
 ok(pos(targetPoints),"target points must be a positive whole number");
 const fits=k=>Math.max(...tabletopSides(manifest,roster,k,keepEveryProfile).map(s=>s.totals.tablePoints))<=targetPoints;
 const maxItems=Math.max(1,...[0,1].map(i=>sum(roster.lines.filter(l=>l.side===i),l=>l.items)));
 if(fits(1))return 1;
 let lo=1,hi=maxItems;if(!fits(hi))return hi; // even one item per profile exceeds the target; report rather than invent
 while(hi-lo>1){const mid=Math.floor((lo+hi)/2);if(fits(mid))hi=mid;else lo=mid}
 return hi;
}
function tabletop(manifest,roster,opt={}){
 ok(roster&&["SBG","WotR"].includes(roster.system)&&roster.battleId===manifest.battleId,"packed SBG/WotR roster for this battle required");
 const keep=opt.keepEveryProfile!==false;
 const scale=opt.targetPoints?scaleForPoints(manifest,roster,opt.targetPoints,keep):(opt.scale??1);
 ok(pos(scale),"table scale must be a positive whole number");
 const sides=tabletopSides(manifest,roster,scale,keep),unit=roster.system==="SBG"?"model":"company";
 // An impossible target is reported, never claimed: even the smallest table (one per profile) may exceed it.
 const largest=Math.max(...sides.map(s=>s.totals.tablePoints)),targetFits=opt.targetPoints?largest<=opt.targetPoints:null;
 const notes=[
  "Table scale 1:"+scale+" (1 "+unit+" on the table per "+scale+" campaign "+plural(unit)+"); a gameplay parameter for this packet only. The campaign roster stays 1:1: record outcomes against campaign lines, not scaled counts.",
  "On-table counts use largest-remainder rounding per side"+(keep?", at least one per profile":"")+"; points scale with the counts.",
  ...(opt.targetPoints?[targetFits?"Scale chosen as the smallest whole scale keeping the larger side within "+opt.targetPoints+" points; both sides share it so the campaign force ratio is kept.":"The "+opt.targetPoints+"-point target cannot be met: at the largest useful scale (1:"+scale+") the larger side is still "+largest+" points, "+(largest-opt.targetPoints)+" over"+(keep?", because every profile keeps at least one "+unit+". Raise the target, or allow profiles to drop out (keepEveryProfile false)":"")+". No cheaper units are invented."]:[]),
  ...(roster.system==="WotR"?["WotR values are base company/item points only; upgrades, formations and battlehost premiums are not included."]:[]),
  "Profiles and points come from the project's reference tables (see each line's source row). Use your own rulebooks for statlines and special rules.",
  ...roster.notes
 ];
 return {schema:"EVS-tabletop-packet-v1",battleId:manifest.battleId,scope:roster.scope,system:roster.system,day:manifest.day,location:manifest.location,context:opt.context??null,scale,targetPoints:opt.targetPoints??null,targetFits,...(targetFits===false?{targetOverage:largest-opt.targetPoints,smallestTablePoints:largest}:{}),unit,sides,notes};
}
// Native LB packet: the counters already placed by the campaign allocation, at scale M.
function lb(manifest,opt={}){
 const main=manifest.scopes.find(s=>s.id==="main");ok(main?.system==="LB"&&manifest.config,"LB main scope with native counter configuration required");
 const a=manifest.ordinaryAllocation??{},members=a.membership??{},M=a.M??null;
 const sides=[0,1].map(side=>{
  const units=manifest.config.units.filter(u=>u.side===side),byCode=new Map();
  for(const u of units){const g=byCode.get(u.code)??{code:u.code,counters:0,personnel:0,placed:0,ids:[]};g.counters++;g.personnel+=members[u.id]?.capacity??0;if(u.zone!==null&&u.zone!==undefined)g.placed++;g.ids.push(u.id);byCode.set(u.code,g)}
  const generals=(manifest.config.generals??[]).filter(g=>g.side===side).map(g=>({id:g.id,code:g.code??null,zone:g.zone??null}));
  const unrepresented=(a.audit??[]).filter(r=>r.side===side&&r.unrepresented>0).map(r=>({code:r.code,committed:r.committed,unrepresented:r.unrepresented,reason:"rounding below one counter at this scale"}));
  const reserves=manifest.components.filter(c=>c.scope==="reserve"&&c.side===side).map(c=>({profile:c.profile,faction:c.faction,kind:c.kind,quantity:c.quantity}));
  return {side,counters:[...byCode.values()].sort((x,y)=>x.code.localeCompare(y.code)),generals,totals:{counters:units.length,personnel:sum([...byCode.values()],g=>g.personnel),generals:generals.length,unrepresented:sum(unrepresented,r=>r.unrepresented)},unrepresented,reserves};
 });
 return {schema:"EVS-tabletop-packet-v1",battleId:manifest.battleId,scope:"main",system:"LB",day:manifest.day,location:manifest.location,context:opt.context??null,scale:M,unit:"counter",sides,
  notes:["Lost Battles counters at M = "+M+" personnel per nominal counter strength (campaign allocation). Placement zones are shown where already set.",...(a.extrapolated?["Scale extrapolated beyond the source game's range (M > 8)."]:[]),...(a.notes??[])]};
}
function packet(manifest,roster,opt={}){return manifest.scopes.find(s=>s.id===(roster?.scope??"main"))?.system==="LB"?lb(manifest,opt):tabletop(manifest,roster,opt)}

const esc=x=>String(x??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[c]),fmt=n=>n===null||n===undefined?"—":Number(n).toLocaleString("en-US");
function sideName(p,i){return p.context?.sides?.[i]??("Side "+i)}
function html(p){
 const head="<!doctype html><meta charset=utf-8><title>"+esc(p.battleId)+" · "+esc(p.system)+" setup</title><style>body{font:13px system-ui,sans-serif;margin:24px;color:#111}h1{font-size:19px;margin:0 0 4px}h2{font-size:15px;margin:18px 0 6px}table{border-collapse:collapse;width:100%;margin-bottom:10px}th,td{border:1px solid #999;padding:3px 6px;text-align:left;vertical-align:top}.n{text-align:right}tfoot td{font-weight:700}.meta,.note{color:#444}.warn{color:#8a2b0b}@media print{h2{break-after:avoid}table{break-inside:auto}}</style>";
 const ctx=p.context??{},meta=[["Battle",p.battleId],["System",p.system],["Location (hex)",p.location],["Campaign day",p.day],...(ctx.date?[["Date",ctx.date]]:[]),...(ctx.terrain?[["Terrain",ctx.terrain]]:[]),...(ctx.encounter?[["Encounter",ctx.encounter]]:[]),["Scale",p.system==="LB"?"M = "+p.scale:"1:"+p.scale+(p.targetPoints?(p.targetFits===false?" (cannot fit "+p.targetPoints+" pts: smallest table "+p.smallestTablePoints+" pts)":" (fits "+p.targetPoints+" pts)"):"")]];
 let body="<h1>"+esc(p.system)+" setup · "+esc(p.battleId)+"</h1><p class=meta>"+meta.map(([k,v])=>esc(k)+": <b>"+esc(v)+"</b>").join(" · ")+"</p>";
 if(ctx.objectives?.length)body+="<h2>Objectives</h2><ul>"+ctx.objectives.map(o=>"<li>"+esc(o)+"</li>").join("")+"</ul>"+(ctx.objectivesNote?"<p class=note>"+esc(ctx.objectivesNote)+"</p>":"");
 if(ctx.reinforcements?.length)body+="<p class=note>Possible reinforcements (not on the table): "+ctx.reinforcements.map(r=>esc(sideName(p,r.side))+": "+esc(r.id)+(r.days!=null?" in about "+r.days+" day(s)":" cannot arrive")).join("; ")+"</p>";
 for(const s of p.sides){
  body+="<h2>"+esc(sideName(p,s.side))+"</h2>"+(ctx.sideNotes?.[s.side]?"<p class=note>"+esc(ctx.sideNotes[s.side])+"</p>":"");
  if(p.system==="LB"){
   body+="<table><thead><tr><th>Counter</th><th class=n>Counters</th><th class=n>Personnel</th><th class=n>Placed</th></tr></thead><tbody>"+s.counters.map(c=>"<tr><td>"+esc(c.code)+"</td><td class=n>"+c.counters+"</td><td class=n>"+fmt(c.personnel)+"</td><td class=n>"+c.placed+"</td></tr>").join("")+"</tbody><tfoot><tr><td>Total</td><td class=n>"+s.totals.counters+"</td><td class=n>"+fmt(s.totals.personnel)+"</td><td></td></tr></tfoot></table>";
   if(s.generals.length)body+="<p>Generals: "+s.generals.map(g=>esc(g.id)+(g.code?" ("+esc(g.code)+")":"")).join(", ")+"</p>";
   if(s.unrepresented.length)body+="<p class=warn>Not on the board: "+s.unrepresented.map(r=>fmt(r.unrepresented)+" "+esc(r.code)+" ("+esc(r.reason)+")").join("; ")+"</p>";
   if(s.reserves.length)body+="<p class=note>In reserve: "+s.reserves.map(r=>fmt(r.quantity)+" "+esc(r.profile)+" ("+esc(r.faction)+")").join("; ")+"</p>";
   continue;
  }
  body+="<table><thead><tr><th>Profile</th><th>Options</th><th class=n>Campaign "+plural(p.unit)+" (1:1)</th><th class=n>On table</th><th class=n>Pts each</th><th class=n>Pts on table</th><th>Source row</th></tr></thead><tbody>"+s.lines.map(l=>"<tr><td>"+esc(l.profile)+"</td><td>"+esc(l.options??"")+"</td><td class=n>"+fmt(l.items)+"</td><td class=n><b>"+fmt(l.tableItems)+"</b></td><td class=n>"+fmt(l.unitPoints===null?null:Math.round(l.unitPoints*100)/100)+"</td><td class=n>"+fmt(l.tablePoints)+"</td><td>"+esc(l.reference?l.reference.table+" #"+l.reference.line:"manual (unpriced)")+"</td></tr>").join("")+"</tbody><tfoot><tr><td colspan=2>Total</td><td class=n>"+fmt(s.totals.campaignItems)+"</td><td class=n>"+fmt(s.totals.tableItems)+"</td><td></td><td class=n>"+fmt(s.totals.tablePoints)+(s.totals.unpricedLines?" + "+s.totals.unpricedLines+" unpriced":"")+"</td><td></td></tr></tfoot></table>";
  body+="<p class=note>Physical troops represented: "+fmt(s.totals.personnel)+" personnel, "+fmt(s.totals.creatures)+" creatures, "+fmt(s.totals.hardware)+" hardware.</p>";
  if(s.residuals.length)body+="<p class=warn>Not on the table ("+fmt(s.totals.residualTroops)+"): "+s.residuals.map(r=>fmt(r.quantity)+" "+esc(r.profile)+(r.faction?" ("+esc(r.faction)+")":"")).join("; ")+". Referee ruling needed.</p>";
 }
 return head+body+"<h2>Notes</h2><ul class=note>"+p.notes.map(n=>"<li>"+esc(n)+"</li>").join("")+"</ul>";
}
function csv(p){
 const q=x=>{const s=String(x??"");return /[",\n]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s};
 const rows=p.system==="LB"?[["side","counter","counters","personnel","placed"],...p.sides.flatMap(s=>s.counters.map(c=>[sideName(p,s.side),c.code,c.counters,c.personnel,c.placed]))]
  :[["side","profile","options","campaign_items","table_items","points_each","table_points","source_table","source_line"],...p.sides.flatMap(s=>s.lines.map(l=>[sideName(p,s.side),l.profile,l.options??"",l.items,l.tableItems,l.unitPoints??"",l.tablePoints??"",l.reference?.table??"manual",l.reference?.line??""]))];
 return rows.map(r=>r.map(q).join(",")).join("\n")+"\n";
}
module.exports={plural,apportion,scaleForPoints,tabletop,lb,packet,html,csv};

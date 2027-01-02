"use strict";
// P16 acceptance runner: the 13 ROADMAP §4 scenarios on the actual P02F v2 opening with the
// owner-approved supply trains on. Logistics scenarios run here; encounter and battle-loop
// scenarios reuse the M3/M4 gate scripts (same engine, same opening) and map their checks.
// Usage: node evs/runs/p16/run.cjs [--quick]   (--quick skips the subprocess gate scripts)
// Writes results.json and report.md next to this file. Nothing here edits a snapshot.
const H=require("../m3-m4-gate/common.cjs"),F=require("../m3-m4-gate/fixtures.cjs"),cp=require("node:child_process");
const {fs,path,assert,E,P,Cmd,L,S,by,sum,group,lots,order,replay,conserved}=H;
// Owner decision 2026-12-21: depot freight uses train haulage (no flat edge cap). --cap keeps the old 100k cap.
const cap=process.argv.includes("--cap"),base=cap?H.base:E.order(H.base,{kind:"supply-trains",policy:"supply-trains-2026-12-20",rangeKm:100,lossPermillePer100km:100,haulage:true,evidence:"Owner decision 2026-12-21: depot freight hauled by trains, no flat cap",reason:"P16 runner"}),baseBytes=E.serialize(base);
// Scenario-only passage grant, recorded as an order with evidence; it is a labelled test assumption,
// not a claim that the S.A. 1693 holders of these places granted passage.
const grant=(w,actor,owner)=>E.order(w,{kind:"permission",actor,owner,transit:true,supply:true,construction:true,reason:"P16 scenario assumption",evidence:"P16 runner: test passage grant, not historical"});
const quick=process.argv.includes("--quick"),TE="Hardware moved by the formation's own crews and draught teams (P16 runner)";
const POI={doom:"133,14",umbar:"104,85",minasTirith:"119,26"};// runs/p02c/poi-audit.csv poi-175, poi-120, poi-137
const rows=[];
function scenario(name,criterion,fn){const t=Date.now();let r;try{r=fn()}catch(e){r={status:"FAIL",detail:e.message.split("\n")[0]}}r.ms=Date.now()-t;rows.push({name,criterion,...r});console.log(r.status.padEnd(8),name,"("+r.ms+" ms)",JSON.stringify(r.detail??"").slice(0,300))}
// Forecast, then commit the same orders month by month; arrival and timing must agree.
function leg(w,owner,ids,target,maxMonths=12){
 const d=P.draft(w,{scope:"faction:"+owner,ids,target,radius:0,kind:"march",transportEvidence:TE});if(d.issue)return {draft:d.issue};
 const f=P.forecast(d.next,d.id,{months:maxMonths,maxPreviews:90,maxMs:180000});let cur=d.next,deficit=0,reason="",guard=0;const start=w.state.turn;
 const done=()=>{const p=P.status(cur,by(Cmd.data(cur).operations,d.id));return p.arrived===p.total&&!p.pendingNetwork};
 while(!done()){if(cur.state.turn-start>=maxMonths||guard++>60){reason="limit";break}
  const t0=cur.state.turn,x=P.advance(cur,{budget:120});if(x.next.state.turn>t0)deficit+=ids.reduce((n,g)=>n+(group(x.next,g)?.lastSupply?.deficit??0),0);
  if(x.contact){reason="contact: "+x.stopReason;cur=x.next;break}
  if(x.stop&&!(x.commands&&x.stopReason?.startsWith("Logistics preview action limit"))&&!x.spotted?.length){reason=x.stopReason;cur=x.next;break}
  if(x.next===cur){reason="no progress";break}cur=x.next}
 const arrived=!reason&&!deficit,match=(f.outcome==="arrived")===arrived&&(!arrived||f.paidMonths===cur.state.turn-start);
 return {w:cur,arrived,months:cur.state.turn-start,deficit,reason,forecast:{outcome:f.outcome,months:f.paidMonths,reason:(f.reason??"").slice(0,160),construction:f.construction.length,freight:f.freight,mobilized:f.mobilized?.length??0},match}
}
const brief=x=>({forecast:x.forecast,actual:{arrived:x.arrived,months:x.months,deficit:x.deficit,reason:(x.reason??"").slice(0,160)},match:x.match});
const verdict=(x,extra={})=>x.draft?{status:"BLOCKER",detail:{draft:x.draft,...extra}}:{status:x.match?(x.arrived?"PASS":"BLOCKER"):"FAIL",detail:{...brief(x),...extra}};
function check(w){replay(w);conserved(w);return w}

scenario("Revised opening: full ordinary faction domestic readiness","All home factions' rosters active and accounted for concurrently; one month passes with no deficit and no invented access.",()=>{
 const s=base.state,owners=new Set(s.groups.map(g=>g.owner)),people=sum(s.roster.lots.filter(l=>l.place?.startsWith("group:")),l=>l.quantity);
 const x=P.advance(base,{budget:120});const w=x.next;const short=w.state.groups.filter(g=>g.lastSupply?.deficit>0);check(w);
 // Single-army march-out lines (P02F v2 paired-162 coverage) are screened separately: runs/p16/README.md.
 return {status:!x.stop&&!short.length&&w.state.turn===1?"PASS":"FAIL",detail:{formations:s.groups.length,factions:owners.size,personnel:people,month1:{stop:x.stopReason??null,deficitFormations:short.map(g=>g.id)}}}
});
scenario("Actual opening: two Mordor formations toward Mount Doom","Shared route/supply forecast equals execution, or physical impossibility with alternatives; one multi-formation operation passes.",()=>{
 const x=leg(base,"Mordor",["p02b-home-27-001","p02b-home-28-001"],POI.doom);if(x.w)check(x.w);return verdict(x,{target:"Mt Doom "+POI.doom,formations:2})
});
scenario("Approved opening: Near and Far Harad to Umbar","Mobilisation from actual lots; food and lawful passage verified; no fabricated resources.",()=>{
 // Without passage the march must stop at once as a decision; with a labelled test grant the logistics are measured.
 const lawful=leg(base,"Near Harad",["p02b-home-11-002"],POI.umbar,3);assert(!lawful.arrived&&lawful.months===0&&/strategic decision/.test(lawful.reason),"passage-denied march did not stop as a decision: "+lawful.reason);
 const U="Native peoples of future Umbar",n=leg(grant(base,"Near Harad",U),"Near Harad",["p02b-home-11-002"],POI.umbar,12),f=leg(grant(base,"Far Harad",U),"Far Harad",["p02b-home-12-002"],POI.umbar,12);for(const x of [n,f])if(x.w)check(x.w);
 const a=verdict(n),b=verdict(f);return {status:a.status===b.status?a.status:a.status==="FAIL"||b.status==="FAIL"?"FAIL":"BLOCKER",detail:{target:"Umbar "+POI.umbar,withoutPassage:"stops at once: military passage needed from "+U,withTestGrant:{nearHarad:a.detail,farHarad:b.detail}}}
});
scenario("Approved opening: 18,000-person Haradrim expedition toward Minas Tirith","Pelennor-inspired benchmark (not canonical): SP from unified outputs; forecast construction, stock and travel; actual march or genuine blockers.",()=>{
 const lawful=leg(base,"Near Harad",["p02b-home-11-004"],POI.minasTirith,3);assert(/strategic decision/.test(lawful.reason),"passage-denied march did not stop: "+lawful.reason);
 // 18,000 people (personnel domain only; mounts and equipment are not people): 11-004's personnel plus
 // ordinary foot split from 11-005 to make up the rest.
 const persons=(w,id)=>sum(lots(w,id).filter(l=>H.cohort(w,l).domain==="personnel"),l=>l.quantity),w0=grant(base,"Near Harad","Native Men of the Southern Westlands");
 let w=F.splitFoot(w0,"p02b-home-11-005","p16-harad-18k",18000-persons(w0,"p02b-home-11-004"));const ids=["p02b-home-11-004","p16-harad-18k"],people=sum(ids,id=>persons(w,id));assert.equal(people,18000);
 const x=leg(w,"Near Harad",ids,POI.minasTirith,15),at=ids.map(id=>id+"@"+group(x.w,id)?.hex);if(x.w)check(x.w);return verdict(x,{target:"Minas Tirith location "+POI.minasTirith,people,positions:at,withoutPassage:"stops at once: military passage needed from Native Men of the Southern Westlands",passage:"test grant (transit, supply, construction)"})
});
scenario("Approved opening: specialist Dwarven economy","Provisioning derives from unified economic value, not a cereal-only veto; conservation and transport limits remain.",()=>{
 const x0=P.advance(base,{budget:120}),w=x0.next,acc=w.state.military.accounts.find(a=>a.owner==="Khazad-dûm"),g=group(w,"p02b-home-18-001");check(w);
 const ok=acc.issuedSP>0&&acc.issuedSP<=acc.monthlySP&&!(g.lastSupply?.deficit>0);return {status:ok?"PASS":"FAIL",detail:{site:acc.site,monthlySP:acc.monthlySP,issuedSP:acc.issuedSP,formation:g.id,deficit:g.lastSupply?.deficit??0}}
});
scenario("Cancel or modify forecast, save and reopen","Committed bytes intact after preview/cancel; portable save validates; same orders give the same result.",()=>{
 const d=P.draft(base,{scope:"faction:Mordor",ids:["p02b-home-27-001"],target:POI.doom,radius:0,kind:"march",transportEvidence:TE});P.forecast(d.next,d.id,{months:6});assert.equal(E.serialize(base),baseBytes,"forecast changed committed bytes");
 const a=P.advance(d.next,{budget:120}).next,b=P.advance(E.resume(E.save(d.next)),{budget:120}).next;assert.equal(E.serialize(a),E.serialize(b),"same orders gave different bytes");
 const m=Cmd.pause(d.next,d.id,true);assert.equal(E.serialize(base),baseBytes);check(m);check(a);return {status:"PASS",detail:{saveBytes:E.save(a).length,workspaceBytes:E.serialize(a).length}}
});
// Encounter and battle-loop scenarios: the M3/M4 gate scripts already run these on P02F v2.
const gateMap=[
 ["Two opposing armies cross or approach","Chronological movement, asymmetric/mutual awareness, valid encounter or avoidance.","m3",/first sighting|interrupted march|earlier spotting|speculative march|idle army/],
 ["One army discovers an unaware enemy","Correct intelligence and matrix class, not perfect information for both.","m3",/27 matrix|27 cells|modifiers/],
 ["Successful and unsuccessful evasion/interception","Valid outcome, positions, time and food; no duplicate contact.","m3",/No battle steps evasive|referee override/],
 ["Three or more armies converge","Correct participants, reserves and reinforcements.","m4",/four-hex reinforcements|third party|bystander|neutral formation/],
 ["LB, WotR and SBG tabletop handoffs","Represented force, scale disclosure, setup sheet; unsupported assets flagged.","m4",/LB force|points target|full mixed|guided reserve/],
 ["Battle results and renewed movement","Settle once, conserved survivors and fates, replay, resumed movement.","m4",/quick result|post-settlement|retreat and dated recovery/],
];
const gate={};
if(!quick)for(const f of ["m3","m4","m4-extra"]){const out=path.join(require("node:os").tmpdir(),"p16-"+f+".json"),src=path.join(__dirname,"../m3-m4-gate",f+".cjs");
 const t=Date.now(),r=cp.spawnSync(process.execPath,[src],{encoding:"utf8",maxBuffer:1<<26,cwd:path.join(__dirname,"../m3-m4-gate")});
 const results=path.join(__dirname,"../m3-m4-gate",f+"-results.json");let parsed=[];try{parsed=JSON.parse(fs.readFileSync(results,"utf8"))}catch{}
 gate[f]={ms:Date.now()-t,rows:parsed};if(fs.existsSync(results)){fs.copyFileSync(results,out);fs.unlinkSync(results)}}
// The gate scripts also leave a matrix dump; keep the gate folder as committed.
if(!quick){const m=path.join(__dirname,"../m3-m4-gate/matrix-contact-cells.json");if(fs.existsSync(m)){fs.copyFileSync(m,path.join(require("node:os").tmpdir(),"p16-matrix-contact-cells.json"));fs.unlinkSync(m)}}
for(const [name,criterion,src,re] of gateMap)scenario(name,criterion,()=>{
 if(quick)return {status:"NOT RUN",detail:"--quick"};const pool=[...(gate[src]?.rows??[]),...(src==="m4"?gate["m4-extra"]?.rows??[]:[])].filter(r=>re.test(r.name));
 if(!pool.length)return {status:"FAIL",detail:"no gate checks matched"};const bad=pool.filter(r=>r.status!=="PASS");
 return {status:bad.length?"FAIL":"PASS",detail:{gate:src,checks:pool.map(r=>r.status+" "+r.name)}}
});
scenario("Performance and offline user test","Main workflow usable offline; report measured wall times.",()=>{
 const t0=Date.now(),w=E.open("p02f-v2"),open=Date.now()-t0,t1=Date.now(),d=P.draft(w,{scope:"faction:Mordor",ids:["p02b-home-27-001"],target:POI.doom,radius:0,kind:"march",transportEvidence:TE}),f=P.forecast(d.next,d.id,{months:6}),fc=Date.now()-t1,t2=Date.now();P.advance(d.next,{budget:120});const adv=Date.now()-t2;
 // Real offline run: the packaged release extracted and opened from disk in Chromium, every non-file request aborted
 // (offline_browser.cjs). Skipped with --quick or when Playwright is missing.
 const nodeMs={open,draftAndForecast:fc,advanceMonth:adv},dir=path.join(__dirname,"offline-browser");
 if(quick)return {status:"PARTIAL",detail:{nodeMs,forecast:f.outcome,offline:"not run (--quick)"}};
 const r=cp.spawnSync(process.execPath,[path.join(__dirname,"offline_browser.cjs"),dir],{encoding:"utf8",timeout:900000});let res=null;try{res=JSON.parse(fs.readFileSync(path.join(dir,"result.json"),"utf8"))}catch{}
 if(r.status!==0||!res)return {status:/Cannot find module/.test(r.stderr??"")?"PARTIAL":"FAIL",detail:{nodeMs,forecast:f.outcome,offline:(r.stderr||r.stdout||"no result").split("\n").slice(-3).join(" ").slice(0,300)}};
 return {status:"PASS",detail:{nodeMs,forecast:f.outcome,offline:{checks:res.checks.length,browser:res.browser,seconds:res.times,blockedRequests:res.blocked.length,pageErrors:res.errors.length}}}
});
assert.equal(E.serialize(base),baseBytes,"runner changed the base opening");assert.equal(E.serialize(H.base),H.baseBytes);
fs.writeFileSync(path.join(__dirname,"results.json"),JSON.stringify(rows,null,1)+"\n");
const md=["# P16 acceptance run","",`Opening: P02F v2, supply trains on (100 km, 10% per 100 km)${cap?", old 100k/edge freight cap":", depot freight by train haulage (no flat cap)"}. ${new Date().toISOString().slice(0,10)}.`,"","| Scenario | Status | Key result | ms |","|---|---|---|---:|",
 ...rows.map(r=>`| ${r.name} | ${r.status} | ${JSON.stringify(r.detail??"").replace(/\|/g,"/").slice(0,220)} | ${r.ms} |`)];
fs.writeFileSync(path.join(__dirname,"report.md"),md.join("\n")+"\n");
const n=s=>rows.filter(r=>r.status===s).length;console.log(`\n${rows.length} scenarios: ${n("PASS")} pass, ${n("BLOCKER")} blocker, ${n("PARTIAL")} partial, ${n("FAIL")} fail, ${n("NOT RUN")} not run`);

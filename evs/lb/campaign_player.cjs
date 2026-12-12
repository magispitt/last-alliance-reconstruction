"use strict";
// Player workspace. Engine remains authoritative; drafts are not campaign changes.
const S=require("./strategic_campaign.cjs"),U=require("./unified_roster.cjs"),K=require("./campaign_commitment.cjs"),P=require("./tabletop_roster.cjs"),F=require("./battle_fates.cjs"),B=require("./battle_components.cjs");
const cp=x=>JSON.parse(JSON.stringify(x)),same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),ok=(v,m)=>{if(!v)throw Error(m)},find=(a,id)=>a.find(x=>x.id===id),nat=n=>Number.isSafeInteger(n)&&n>=0,sum=(a,f)=>a.reduce((n,x)=>n+f(x),0);
function create(state){S.validate(state);return {schema:"EVS-player-workspace-v1",state:cp(state),actor:null,drafts:[]}}
function select(w,actor){ok(actor===null||w.state.factions.includes(actor),"unknown faction");return {...w,actor}}
const lot=(s,id)=>find(s.roster.lots,id),group=(s,id)=>find(s.groups,id),site=(s,id)=>find(s.sites,id),ownerOf=(s,p)=>p?.startsWith("group:")?group(s,p.slice(6))?.owner:p?.startsWith("site:")?site(s,p.slice(5))?.owner:null;
function authorize(w,e){
 let a=w.actor,s=w.state;if(a===null)return;
 let own=x=>ok(x===a,"switch to owning faction or referee for this order"),lots=ms=>{for(let m of ms??[])own(lot(s,m.lotId)?.owner)};
 switch(e.kind){
 case "march":case "retreat":case "occupy":case "siege":case "depot":case "split":own(group(s,e.group)?.owner);break;
 case "merge":own(group(s,e.group)?.owner);own(group(s,e.into)?.owner);break;
 case "form":case "garrison":case "recruit":case "deploy":case "draft":own(site(s,e.site)?.owner);lots(e.moves);break;
 case "load":case "unload":case "disband":own(group(s,e.group)?.owner);own(site(s,e.site)?.owner);break;
 case "freight":own(site(s,e.from)?.owner);own(site(s,e.to)?.owner);break;
 case "transfer":own(ownerOf(s,e.from));own(ownerOf(s,e.to));lots(e.moves);break;
 case "disposition":lots(e.moves);break;
 case "schedule":lots(e.plans);break;
 case "cancel-plan":own(lot(s,find(s.roster.plans,e.planId)?.lotId)?.owner);break;
 case "lift-siege":own(find(s.sieges,e.siege)?.attacker);own(e.actor);break;
 case "permission":own(e.owner);break;
 default:throw Error("joint/referee order: switch to referee");
 }
}
function order(w,ledger,refs,input){
 let e={...cp(input),id:input.id??"order-"+(w.state.events.length+1),turn:w.state.turn,reason:input.reason??"Manual campaign order"};
 authorize(w,e);let state=S.apply(w.state,ledger,refs,e);
 return {...w,state,drafts:w.drafts.filter(d=>find(state.engagements,d.id)?.status==="reserved")}
}
function lots(w,{place,owner,status,query}={}){
 let s=w.state,ix=new Map(s.roster.cohorts.map(c=>[c.id,c])),q=(query??"").toLowerCase();
 return s.roster.lots.filter(l=>(place===undefined||place==="unplaced"&&!l.place||l.place===place)&&(!owner||l.owner===owner||l.custodian===owner)&&(!status||l.status===status)).map(l=>({...cp(l),cohort:cp(ix.get(l.cohortId))})).filter(l=>!q||[l.owner,l.custodian,l.cohort.profile,l.cohort.label,l.cohort.code,l.cohort.kind].join(" ").toLowerCase().includes(q))
}
function map(w,center,radius=3){
 let s=w.state,h=find(s.hexes,center);ok(h&&nat(radius)&&radius<=12,"map center/radius invalid");
 let symbols={open:".",forest:"F",hills:"h",mountain:"^",wetland:"~",water:"W",tundra:"t",desolation:"d",review:"?"},ix=new Map(s.hexes.map(x=>[x.id,x])),cells=[];
 for(let r=h.r-radius;r<=h.r+radius;r++){let row=[];for(let q=h.q-radius;q<=h.q+radius;q++){
  let x=ix.get(S.hexId(q,r));if(!x||S.dist(h,x)>radius){row.push(null);continue}
  let gs=s.groups.filter(g=>g.hex===x.id),d=s.sites.find(d=>d.hex===x.id);row.push({...cp(x),symbol:(symbols[x.terrain]??"?")+(d?"S":" ")+(gs.length?"A":" "),site:d?.id??null,groups:gs.map(g=>g.id)});}
 cells.push(row)}
 return {center,radius,cells,legend:"F forest, h hills, ^ mountain, ~ wetland, W water, t tundra, d desolation, ? review, . open; S site, A army"}
}
function manifest(w,id){let b=find(w.state.roster.battles,id);ok(b?.status==="reserved","active battle required");return b.manifest}
function battleOrder(w,ledger,refs,request,groups,componentGroups,musterEvidence){
 let m=U.buildManifest(ledger,request),s=w.state,owners={},sides=[[],[]];
 for(let c of m.components){let g=group(s,componentGroups[c.id]);ok(g&&groups.includes(g.id),"assign each component to actual group");if(!sides[c.side].includes(g.owner))sides[c.side].push(g.owner);if(g.owner!==c.faction)owners[c.id]=g.owner}
 let input={kind:"battle",request,groups,sides,componentGroups,owners,musterEvidence:musterEvidence??null};
 // Full engine dry run, not a second independent availability rule.
 let trial=order(w,ledger,refs,input);return {input,manifest:m,trial}
}
function ordinaryRequest(w,ledger,system,id,hex,selected,{M=1,rounding="strict",maxDistortion=.2,muster=false,config}={}){
 let ordinary=[],mapping=new Map(),s=w.state;ok(["LB","SBG","WotR"].includes(system),"unknown battle system");
 for(let x of selected){let l=lot(s,x.lotId),c=l&&find(s.roster.cohorts,l.cohortId);ok(l&&l.status==="ready"&&l.place?.startsWith("group:")&&c.kind==="ordinary"&&!c.roleStockId&&nat(x.quantity)&&x.quantity>0&&x.quantity<=l.quantity&&[0,1].includes(x.side),"ordinary guided selection requires ready ordinary lot");
 let g=l.place.slice(6),prior=ordinary.find(p=>p.stockId===c.stockId);ok(!prior||prior.side===x.side&&mapping.get(c.stockId)===g,"one source stock per group in guided request; merge groups first");
 if(!prior){ordinary.push({stockId:c.stockId,quantity:x.quantity,side:x.side,...(["HC","LC","CA"].includes(c.code.slice(1))?{mountReadinessConfirmed:muster}:{})});mapping.set(c.stockId,g)}else prior.quantity+=x.quantity
 }
 ok(new Set(selected.map(x=>x.lotId)).size===selected.length,"duplicate lot selection");
 let request={system,id,day:s.day,location:hex,ordinary},allocation=null;
 if(system==="LB"){
  let reservation={id,day:s.day,location:hex,reason:"Manual ordinary battle",commitments:ordinary},scale={M,rounding,maxDistortion},base=K.reserve(K.create(ledger,{assumption:"Preview only",day:s.day}),reservation);
  allocation=K.allocate(base,id,scale);ok(allocation.eligible,"LB minimum not met; change scale or use tabletop");
  request={system,reservation,scale,config:config??{startTurn:1,AL:4,units:allocation.units}}
 }
 let m=U.buildManifest(ledger,request),componentGroups={};
 for(let c of m.components){let g=mapping.get(c.stockId);if(c.riderComponent)g=componentGroups[c.riderComponent];ok(g,"guided component mapping failed");componentGroups[c.id]=g}
 return {request,allocation,manifest:m,componentGroups,groups:[...new Set(mapping.values())]}
}
function tactical(config){
 let M=require("./manual_session.cjs"),A=require("./tactical_ai.cjs"),Q=require("./tactical_session.cjs");
 if(config.evsTactical){let G=require("./native_game.cjs").withExperiment(require("./evs_tactical_rules.cjs"));M=M.withGame(G);A=A.withGame(G);Q=Q.withSession(A,M)}
 return {M,A,Q}
}
function startDraft(w,id){let m=manifest(w,id);if(find(w.drafts,id))return w;return {...w,drafts:[...w.drafts,{id,actions:[],fates:F.start(m),rosters:{},transcript:null}]}}
function stepDraft(d,action,refs){
 let t=cp(d),f=t.fates,m=f.manifest,e={id:"assessment-"+(f.events.length+1),day:f.day,reason:action.reason??"Manual battle assessment",...cp(action.event??{})};
 switch(action.kind){
 case "pack":ok(f.scopes.find(x=>x.id===action.scope)?.status==="open","scope closed");t.rosters[action.scope]=P.pack(m,action.scope,refs,action.plan);break;
 case "transcript":{ok(f.scopes[0].system==="LB"&&f.scopes[0].status==="open"&&same(action.document.config,m.config),"wrong or closed tactical scenario");let {M}=tactical(m.config);t.transcript=M.exportSession(M.replay(action.document));break}
 case "tabletop":ok(t.rosters[action.scope],"pack roster first");t.fates=F.recordTabletop(f,t.rosters[action.scope],e);break;
 case "LB":ok(t.transcript,"play/import tactical transcript first");t.fates=F.recordLB(f,t.transcript,e);break;
 case "cancel-scope":t.fates=F.cancel(f,action.scope,e);break;
 case "reserves":t.fates=F.assessReserves(f,e);break;
 case "finalize":t.fates=F.finalize(f,e);break;
 case "transfer":t.fates=F.transfer(f,e);break;
 case "schedule":t.fates=F.schedule(f,e);break;
 case "cancel-plan":t.fates=F.cancelPlan(f,e);break;
 case "muster":t.fates=F.muster(f,e);break;
 default:throw Error("unknown draft action")
 }
 t.actions.push(cp(action));return t
}
function draft(w,id,action,refs){manifest(w,id);let x=startDraft(w,id),d=find(x.drafts,id),t=stepDraft(d,action,refs);return {...x,drafts:x.drafts.map(a=>a.id===id?t:a)}}
function settle(w,ledger,refs,id,custody,capturePlaces){
 let d=find(w.drafts,id);ok(d?.fates.finalized,"finalize draft first");return order(w,ledger,refs,{kind:"settle",battleId:id,settlement:F.exportSettlement(d.fates),custody,capturePlaces})
}
function replay(ledger,refs,w){
 ok(w?.schema==="EVS-player-workspace-v1"&&Array.isArray(w.drafts),"unsupported workspace");let s=S.replay(ledger,refs,w.state),x=select(create(s),w.actor);
 for(let d of w.drafts){ok(!find(x.drafts,d.id),"duplicate draft");x=startDraft(x,d.id);for(let a of d.actions)x=draft(x,d.id,a,refs)}
 ok(same(x,w),"workspace snapshot/draft journal mismatch");return x
}
module.exports={create,select,order,lots,map,manifest,battleOrder,ordinaryRequest,tactical,startDraft,draft,settle,replay};

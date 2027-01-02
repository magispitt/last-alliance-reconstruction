"use strict";
// Exercise the actual battle desk's event handlers with a small DOM harness (not a rendering test).
const H=require("../common.cjs"),F=require("../fixtures.cjs"),{assert,fs,path,root,E,P,C,S,ledger,refs,R,base,order,relation,permission,march,lots,cohort,replay,conserved,sum}=H,{A,D,a,b}=F,{check,finish}=H.suite();
class El{
 constructor(tag){this.tagName=tag.toUpperCase();this.children=[];this.listeners={};this.style={};this.attrs={};this.value="";this.checked=false;this.disabled=false;this._text=""}
 get textContent(){return this._text+this.children.map(x=>x.textContent).join("")}
 set textContent(v){this._text=String(v);this.children=[]}
 append(...xs){this.children.push(...xs)}
 replaceChildren(...xs){this._text="";this.children=xs}
 setAttribute(k,v){this.attrs[k]=String(v)}
 addEventListener(k,f){(this.listeners[k]??=[]).push(f)}
 event(k){for(const f of this.listeners[k]??[])f({preventDefault(){}})}
 querySelectorAll(sel){const tags=sel.split(",").map(x=>x.toUpperCase());return this.children.flatMap(c=>[...(tags.includes(c.tagName)?[c]:[]),...c.querySelectorAll(sel)])}
}
const document={createElement:tag=>new El(tag),body:new El("body")},walk=n=>[n,...n.children.flatMap(walk)];root.confirm=()=>true;
new Function("globalThis","document",fs.readFileSync(path.join(__dirname,"../../../browser/battle_ui.js"),"utf8"))(root,document);
let w=relation(base,A,D,"hostile");w=permission(w,D,"Men of Minhiriath and Enedwaith");w=march(w,a,"74,24");w=march(w,b,"74,24");w=R.posture(R.posture(w,a,{stance:"offensive"}),b,{stance:"offensive"});
check("B6 actual browser Reserve all participants checkbox, unchecked hold and checked preview",()=>{
 const host=new El("div"),messages=[];let preview;const desk=root.EVSBattles.create(host,{message:x=>messages.push(x),preview:x=>{preview=x},commit:()=>{throw Error("preview must not auto-commit")}});desk.update(w,false);
 const find=fn=>walk(host).find(fn),btn=find(x=>x.tagName==="BUTTON"&&x.textContent==="Reserve all participants"),box=find(x=>x.attrs["aria-label"]==="Confirm actual paired mounts for cavalry"),system=find(x=>x.attrs["aria-label"]==="System");assert(btn&&box&&system);
 system.value="SBG";system.event("change");
 const b1=find(x=>x.tagName==="BUTTON"&&x.textContent==="Reserve all participants"),box1=find(x=>x.attrs["aria-label"]==="Confirm actual paired mounts for cavalry");
 box1.checked=false;b1.event("click");assert(!preview);assert(messages.some(x=>/mount|cavalry|muster|invalid local ordinary commitment/i.test(x)),messages.join("; "));
 box1.checked=true;box1.event("change");b1.event("click");assert(preview,messages.join("; "));assert.equal(preview.state.engagements.filter(e=>e.status==="reserved").length,1);const q=preview.state.roster.battles.at(-1);assert(q.musterEvidence&&/confirmed/i.test(q.musterEvidence));const counts={};for(const domain of ["personnel","creature","hardware"])counts[domain]=sum(q.manifest.components.filter(c=>c.domain===domain),c=>c.quantity);
 assert.deepEqual(counts,{personnel:14461,creature:781,hardware:0});assert.equal(w.state.engagements.length,0);replay(preview);conserved(preview);return {counts,unchecked:messages[0],evidence:q.musterEvidence}
});
check("B6 special package and cavalry: explicit crew/draught evidence and independent current muster",()=>{
 // Isolated legal setup using actual ledger stocks. No campaign-economic changes.
 const f="Khand",enemy="Eregion",hexes=[{id:"0,0",q:0,r:0,terrain:"open",owner:enemy},{id:"1,0",q:1,r:0,terrain:"open",owner:f}],sites=[{id:"west",hex:"0,0",owner:enemy,stock:100000,capacity:100000,production:0,recruitCap:1000,fort:0},{id:"east",hex:"1,0",owner:f,stock:100000,capacity:100000,production:0,recruitCap:1000,fort:0}];
 let x=C.create(S.create(ledger,{assumption:"Disposable package gate only",factions:[f,enemy],roster:{baseline:"inactive",day:0,assumption:"Disposable real source stocks"},hexes,sites,relations:[{a:f,b:enemy,kind:"hostile"}]}));
 const cs=x.state.roster.cohorts,choose=fn=>{const c=cs.find(fn);assert(c);return c},elf=choose(c=>c.faction===enemy&&c.kind==="ordinary"&&!c.roleStockId&&c.code?.slice(1)==="HI"),horse=choose(c=>c.faction===f&&c.kind==="ordinary"&&!c.roleStockId&&["HC","LC","CA"].includes(c.code?.slice(1))),mount=choose(c=>c.faction===f&&c.kind==="pairedMount"&&c.profile===horse.profile),char=choose(c=>c.faction===f&&c.kind==="chariot"&&c.profile==="chariot"),crew=choose(c=>c.faction===f&&c.kind==="crew"&&c.profile===char.profile&&c.sourceRow===char.sourceRow);
 const put=(site,rows)=>{for(const [c,n] of rows){const l=x.state.roster.lots.find(l=>l.cohortId===c.id&&!l.place&&l.quantity>=n);assert(l,"available "+c.kind);x=order(x,{kind:"deploy",site,moves:[{lotId:l.id,quantity:n}],evidence:"Disposable physical fixture"});const ll=x.state.roster.lots.find(l=>l.cohortId===c.id&&l.place==="site:"+site);if(ll.status==="inactive")x=order(x,{kind:"recruit",site,moves:[{lotId:ll.id,quantity:n}],evidence:"Disposable physical fixture"})}};
 put("west",[[elf,8]]);put("east",[[horse,8],[mount,8],[char,1],[crew,2]]);
 x=order(x,{kind:"draft",site:"east",stockId:"draft:gate",faction:f,quantity:2,evidence:"Disposable explicit external team, not a P02 opening acquisition"});
 const dlot=x.state.roster.lots.find(l=>l.place==="site:east"&&cohort(x,l).kind==="draft");x=order(x,{kind:"recruit",site:"east",moves:[{lotId:dlot.id,quantity:2}],evidence:"Explicit ready draught team"});
 for(const [id,g] of [["west","elf"],["east","khand"]])x=order(x,{kind:"form",site:id,group:g,capacity:6000,stock:6000,moves:x.state.roster.lots.filter(l=>l.place==="site:"+id&&l.status==="ready").map(l=>({lotId:l.id,quantity:l.quantity}))});
 x=order(x,{kind:"seal"});x=H.train(x);x=order(x,{kind:"march",group:"elf",path:["1,0"]});
 const sel=(g,c)=>lots(x,g).find(l=>cohort(x,l).id===c.id),draft=lots(x,"khand").find(l=>cohort(x,l).kind==="draft");assert(draft);
 const picks=[{side:0,lotId:sel("elf",elf).id,quantity:8},{side:1,lotId:sel("khand",horse).id,quantity:8}],pkg={id:"chariot",primary:{side:1,lotId:sel("khand",char).id,quantity:1},crewParts:[{lotId:sel("khand",crew).id,quantity:2}],draft:{lotId:draft.id,quantity:2},horsesPerVehicle:2,evidence:"Referee confirmed ready chariot, crew and its two draught animals"};
 assert.throws(()=>C.tabletopRequest(x,ledger,"SBG","no-evidence","1,0",picks,[{...pkg,evidence:""}],true),/evidence|confirm|explicit encounter crew/i);
 const q=C.tabletopRequest(x,ledger,"SBG","with-evidence","1,0",picks,[pkg],true);
 assert.throws(()=>C.battleOrder(x,ledger,refs,q.request,q.groups,q.componentGroups,""),/muster/i);
 const result=C.battleOrder(x,ledger,refs,q.request,q.groups,q.componentGroups,pkg.evidence);assert.equal(result.trial.state.engagements.at(-1).status,"reserved");assert.equal(sum(result.manifest.components.filter(c=>c.domain==="hardware"),c=>c.quantity),1);assert.equal(sum(result.manifest.components.filter(c=>c.domain==="creature"),c=>c.quantity),10);replay(result.trial);conserved(result.trial);
 return {special:result.manifest.specialAssignments.map(s=>s.id),creatures:10,hardware:1,explicitEvidence:pkg.evidence}
});
finish(path.join(__dirname,"b6-guided-results.json"));

"use strict";
const H=require("./common.cjs"),{assert,base,group,lots,cohort,order,relation,permission,Cmd,P,S,C,ledger,R,train}=H;
const A="Dunlending ancestors",D="Eregion",a="p02b-home-05-001",b="p02b-home-06-003";
function west({meet=false}={}){
 let w=relation(base,A,D,"hostile");w=permission(w,D,"Men of Minhiriath and Enedwaith");
 w=Cmd.add(w,{name:"Audit raid",kind:"attack",ids:[a],target:{type:"hex",id:meet?"74,24":"75,21"},radius:0,autoLoad:true});
 w=Cmd.add(w,{name:"Audit screen",kind:meet?"attack":"assemble",ids:[b],target:{type:"hex",id:meet?"74,24":"74,23"},radius:0,autoLoad:true});return w
}
function continueRun(w,max=8){let r=P.run(w,{maxMonths:1});for(let i=0;i<max&&r.event.kind==="spotted";i++)r=P.run(r.next,{maxMonths:1});return r}
function foot(w,id,min=1){return lots(w,id).find(l=>{const c=cohort(w,l);return l.status==="ready"&&l.quantity>=min&&c.kind==="ordinary"&&!c.roleStockId&&["HI","LI","AR","PH","LE","HO"].includes(c.code?.slice(1))})}
function splitFoot(w,id,newGroup,n){let left=n,moves=[];for(const l of [...lots(w,id)].sort((a,b)=>(cohort(w,a).code?.[0]==="L"?1:0)-(cohort(w,b).code?.[0]==="L"?1:0)||b.quantity-a.quantity)){const c=cohort(w,l);if(l.status!=="ready"||c.kind!=="ordinary"||c.roleStockId||!["HI","LI","AR","PH","LE","HO"].includes(c.code?.slice(1)))continue;const q=Math.min(left,l.quantity);if(q)moves.push({lotId:l.id,quantity:q});left-=q;if(!left)break}assert.equal(left,0,"no compatible infantry lots");return order(w,{kind:"split",group:id,newGroup,capacity:n*60,stock:n*60,moves})}
// Tiny lawful scenario, only real ledger cohorts, no altered state/intel. Used to isolate rare
// awareness dice and contested siege/custody/route mechanics; not a proposed opening.
function tiny({variant=0,terrain="forest",fort=0,garrison=0,third=false,thirdAllied=false,trainLine=false}={}){
 const A="Eregion",B="Mordor",N="Dunlending ancestors",hexes=[{id:"-1,0",q:-1,r:0,terrain:"open",owner:A},{id:"0,0",q:0,r:0,terrain:"open",owner:A},{id:"1,0",q:1,r:0,terrain,owner:B},{id:"2,0",q:2,r:0,terrain:"open",owner:B}];
 if(third)hexes.push({id:"1,-1",q:1,r:-1,terrain:"open",owner:N});
 const sites=[{id:"a",owner:A,hex:"0,0",stock:60000,capacity:120000,production:0,recruitCap:1000,fort:0},{id:"b",owner:B,hex:"1,0",stock:60000,capacity:120000,production:0,recruitCap:1000,fort}];
 if(third)sites.push({id:"n",owner:N,hex:"1,-1",stock:60000,capacity:120000,production:0,recruitCap:1000,fort:0});
 let w=C.create(S.create(ledger,{assumption:"Disposable M3/M4 ledger fixture "+variant,factions:[A,B,...(third?[N]:[])],roster:{baseline:"inactive",day:0,assumption:"Audit only"},hexes,sites,relations:[{a:A,b:B,kind:"hostile"},...(third&&thirdAllied?[{a:N,b:A,kind:"allied"},{a:N,b:B,kind:"hostile"}]:[])]}));
 for(const [id,owner,name,amount,extra] of [["a",A,"a-army",48,0],["b",B,"b-army",48,garrison],...(third?[["n",N,"0-third",48,0]]:[])]){
  const c=w.state.roster.cohorts.find(c=>c.faction===owner&&c.kind==="ordinary"&&!c.roleStockId&&["HI","LI","AR"].includes(c.code?.slice(1))&&w.state.roster.lots.some(l=>l.cohortId===c.id&&l.quantity>=amount+extra&&l.status==="inactive"&&!l.place));assert(c);
  const l=w.state.roster.lots.find(l=>l.cohortId===c.id&&l.status==="inactive"&&!l.place);
  w=order(w,{kind:"deploy",site:id,moves:[{lotId:l.id,quantity:amount+extra}],evidence:"test ledger fixture"});
  const d=w.state.roster.lots.find(l=>l.cohortId===c.id&&l.place==="site:"+id&&l.status==="inactive");
  w=order(w,{kind:"recruit",site:id,moves:[{lotId:d.id,quantity:amount+extra}],evidence:"test ledger fixture"});
  const r=w.state.roster.lots.find(l=>l.cohortId===c.id&&l.place==="site:"+id&&l.status==="ready");
  w=order(w,{kind:"form",site:id,group:name,capacity:amount*60,stock:amount*60,moves:[{lotId:r.id,quantity:amount}]});
 }
 w=train(order(w,{kind:"seal"}));return w
}
module.exports={A,D,a,b,west,continueRun,foot,splitFoot,tiny};

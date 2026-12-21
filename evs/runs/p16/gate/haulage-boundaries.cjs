"use strict";
const H=require("../../m3-m4-gate/common.cjs"),{assert,E,P,C,S,ledger,base,order,group,site,sum,replay,conserved}=H;
const train=w=>order(w,{kind:"supply-trains",policy:"supply-trains-2026-12-20",rangeKm:100,lossPermillePer100km:100,haulage:true,evidence:"Owner decision 2026-12-21"});
let passed=0,failed=0;
function check(name,fn){try{console.log("PASS",name,JSON.stringify(fn()));passed++}catch(e){console.error("FAIL",name,e.stack);failed++}}
check("Freight gross stock, sequential no-overdraft, net delivery, above old cap",()=>{
 const f="Near Harad",hexes=[0,1,2].map(q=>({id:q+",0",q,r:0,terrain:"open",owner:f}));
 const sites=hexes.map((h,i)=>({id:"d"+i,owner:f,hex:h.id,stock:[249999,0,0][i],capacity:400000,production:0,recruitCap:0,fort:0}));
 const w=train(order(C.create(S.create(ledger,{assumption:"Disposable haulage audit",factions:[f],roster:{baseline:"inactive",day:0,assumption:"Disposable fixture"},hexes,sites})),{kind:"seal"}));
 const send=(a,b,q)=>({kind:"freight",from:"d"+a,to:"d"+b,path:[a+",0",b+",0"],quantity:q,reason:"Disposable haulage audit"});
 const q=200000,loss=n=>Math.floor(n*100*19312/1e8),net=q-loss(q),s=E.resourceBatch(w,[send(0,1,q),send(1,2,net)]);
 assert.equal(site(s,"d0").stock,49999);assert.equal(site(s,"d1").stock,0);assert.equal(site(s,"d2").stock,net-loss(net));
 assert.equal(s.state.food.consumed,loss(q)+loss(net));assert.equal(s.state.trains.consumedByTrainsSP,s.state.food.consumed);replay(s);conserved(s);
 const before=E.serialize(w);assert.throws(()=>E.order(w,send(0,1,250000)),/invalid site|insufficient/);
 // Atomic batch must remain sequential: a later return cannot fund the initial gross shipment.
 const bad=[send(0,1,250000),send(1,0,100)];
 let result;try{result=E.resourceBatch(w,bad)}catch(e){assert.match(e.message,/invalid site|insufficient/);assert.equal(E.serialize(w),before)}
 if(result){replay(result);conserved(result);assert.fail("gross 250000 sent from 249999 stock, temporary -1 SP covered by later return of 100 gross; batch accepted; final d0="+site(result,"d0").stock)}
 return {gross:q,arrival:net-loss(net),lost:loss(q)+loss(net)}
});
check("Multi-depot recall+march with haulage, one preview, actual same destination",()=>{
 let w=train(base);const ids=["p02b-home-19-002","p02b-home-20-001"],target=group(w,ids[1]).hex;
 for(const id of ids)w=P.standDown(w,{group:id}).next;w=order(w,{kind:"end-month"});
 const bytes=E.serialize(w),r=P.previewObjective(w,{scope:"faction:Lindon",kind:"recall-march",target,radius:0},{months:6});assert(r.canCommit,r.summary);assert.equal(r.recalled.length,2);assert.equal(E.serialize(w),bytes);
 let cur=r.next;for(let i=0;i<6;i++){const p=P.status(cur,H.by(H.Cmd.data(cur).operations,r.id));if(p.arrived===p.total)break;const x=P.advance(cur,{budget:120});assert(!x.stop,x.stopReason);cur=x.next}
 assert.equal(cur.state.turn-r.next.state.turn,r.forecast.paidMonths);assert(r.recalled.every(id=>group(cur,id).hex===target&&!group(cur,id).lastSupply?.deficit));replay(cur);conserved(cur);
 return {recalled:r.recalled.length,target,months:r.forecast.paidMonths};
});
console.log(JSON.stringify({passed,failed}));process.exitCode=failed?1:0;

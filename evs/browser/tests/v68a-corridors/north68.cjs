const {E,C,L,S}=require('./setup68.cjs'),fs=require('fs'),assert=require('assert');let w=require('/tmp/open68-rights.json');
function det(gid,id,n){let s=w.state,a=s.groups.find(a=>a.id===gid),left=n,moves=[];for(let l of s.roster.lots.filter(l=>l.place==='group:'+gid&&l.status==='ready')){let q=Math.min(left,l.quantity);if(q)moves.push({lotId:l.id,quantity:q});left-=q;if(!left)break}assert.equal(left,0);w=E.order(w,{kind:'split',group:gid,newGroup:id,capacity:n*60,stock:n*60,moves,reason:'Test real builder detachment from standing troops'})}
det('army-home-35','north-builder-a',100);det('army-home-35','north-builder-b',100);det('army-home-09','greenwood-builder',100);
w=L.configure(w,{enabled:true,build:true,split:false,targetDays:60,reserveDays:30,relayCapacity:100000,holdDeficit:true});
w=L.scheduleRelays(w,['110,-27','98,-27'],'north-builder-a');
w=L.scheduleRelays(w,['112,-37','100,-31'],'north-builder-b');
w=L.scheduleRelays(w,['124,-38'],'greenwood-builder');
let a=[],complete=0;
for(let i=0;i<12;i++){
 let st=Date.now(),r=L.run(w,{budget:200});w=r.next;assert(S.validate(w.state));let projects=L.data(w).projects.map(p=>({id:p.id,done:p.done,n:p.hexes.length,group:p.group,hex:w.state.groups.find(g=>g.id===p.group).hex}));let row={turn:w.state.turn,projects,commands:r.commands,depots:w.state.sites.filter(d=>d.id.startsWith('relay-')).map(d=>[d.id,d.stock]),risk:r.risk,stop:r.stopReason,issues:r.issues,results:r.results,seconds:(Date.now()-st)/1000};a.push(row);console.log(JSON.stringify({...row,results:r.results.filter(x=>x.startsWith('Recurring'))}));fs.writeFileSync('/tmp/north68.json',JSON.stringify(a,null,2));fs.writeFileSync('/tmp/north68-save.json',JSON.stringify(w));
 if(r.stop)break;
 if(projects.every(p=>p.done===p.n)){if(!L.data(w).policies.length){for(let [from,hex] of [['home-08','98,-27'],['home-09','100,-31']]){let dest=w.state.sites.find(d=>d.hex===hex);let chain=L.findChain(w,dest.id,new Set(['Greenwood']),50000,null,from);console.log('CHAIN',from,JSON.stringify(chain));w=L.addPolicy(w,{from,to:dest.id,quantity:3000,priority:9})}}else if(++complete>=5)break}
 w=E.order(w,{kind:'end-month',reason:'Independent northern dual-corridor monthly test'});assert(S.validate(w.state));let gaps=w.state.groups.filter(g=>g.lastSupply?.deficit).map(g=>[g.id,g.lastSupply.deficit]);console.log('MONTH',w.state.turn,JSON.stringify(gaps));if(gaps.length)break;
}

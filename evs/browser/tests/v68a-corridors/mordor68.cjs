const {E,C,L,S}=require('./setup68.cjs'),fs=require('fs'),assert=require('assert');let w=require('/tmp/open68-rights.json'),s=w.state;
const gid='army-home-27',g=s.groups.find(g=>g.id===gid),lots=s.roster.lots.filter(l=>l.place==='group:'+gid&&l.status==='ready');let moves=[],left=100;for(let l of lots){let n=Math.min(left,l.quantity);if(n)moves.push({lotId:l.id,quantity:n});left-=n;if(!left)break}assert.equal(left,0);
w=E.order(w,{kind:'split',group:gid,newGroup:'mordor-test-builder',capacity:6000,stock:6000,moves,reason:'Test 100-person builder detachment from existing real lots'});
w=L.configure(w,{enabled:true,build:true,split:false,targetDays:60,reserveDays:30,relayCapacity:100000,holdDeficit:true});
w=L.scheduleRelays(w,['124,13'],'mordor-test-builder');
w=L.scheduleRelays(w,['103,25','91,31'],'army-home-41');
w=L.scheduleRelays(w,['79,31','77,26'],'army-home-40');
let a=[],complete=0;
for(let i=0;i<12;i++){
 let st=Date.now(),r=L.run(w,{budget:200});w=r.next;assert(S.validate(w.state));let projects=L.data(w).projects.map(p=>({id:p.id,done:p.done,n:p.hexes.length,group:p.group,hex:w.state.groups.find(g=>g.id===p.group).hex}));let row={turn:w.state.turn,projects,commands:r.commands,depots:w.state.sites.filter(d=>d.id.startsWith('relay-')).map(d=>[d.id,d.stock]),risk:r.risk,stop:r.stopReason,issues:r.issues,results:r.results,seconds:(Date.now()-st)/1000};a.push(row);console.log(JSON.stringify({...row,results:r.results.filter(x=>x.startsWith('Recurring'))}));fs.writeFileSync('/tmp/mordor68.json',JSON.stringify(a,null,2));fs.writeFileSync('/tmp/mordor68-save.json',JSON.stringify(w));
 if(r.stop)break;
 if(projects.every(p=>p.done===p.n)){let dest=w.state.sites.find(d=>d.hex==='77,26');if(!L.data(w).policies.length){let chain=L.findChain(w,dest.id,new Set(['Mordor']),100000,null,'home-27');console.log('CHAIN',JSON.stringify(chain));w=L.addPolicy(w,{from:'home-27',to:dest.id,quantity:20000,priority:9})}else if(++complete>=5)break}
 w=E.order(w,{kind:'end-month',reason:'Mordor corridor stress test monthly advance'});assert(S.validate(w.state));let gaps=w.state.groups.filter(g=>g.lastSupply?.deficit).map(g=>[g.id,g.lastSupply.deficit]);console.log('MONTH',w.state.turn,JSON.stringify(gaps));if(gaps.length)break;
}

const {E,C,L,S}=require('./setup68.cjs'),fs=require('fs'),assert=require('assert');let w=require('/tmp/open68.json');
// Explicit reciprocal grants only, recorded in strategic journal.
const orders=[
['Native Eriador Men','Lindon'],['Native Eriador Men','Eregion']
];
for(let [actor,owner] of orders)w=E.order(w,{kind:'permission',actor,owner,transit:true,supply:true,evidence:'Hypothetical corridor stress test; not live campaign',reason:'Stress-test specific reciprocal supply right'});
w=L.configure(w,{enabled:true,build:true,split:true,targetDays:60,reserveDays:30,relayCapacity:100000,holdDeficit:true});
let p=L.planLine(w,'home-20','home-06');console.log('SURVEY',JSON.stringify(p));if(p.issue)throw Error(p.issue);
for(let f of [...new Set(p.missing.map(x=>x.owner))]){let h=p.missing.filter(x=>x.owner===f),id=h[0].builders[0];assert(id);w=L.scheduleRelays(w,h.map(x=>x.hex),id)}
console.log('PROJECTS',JSON.stringify(L.data(w).projects));
let output=[];
for(let i=0;i<10;i++){
 let st=Date.now(),r=L.run(w,{budget:400});w=r.next;
 let row={turn:w.state.turn,commands:r.commands,risk:r.risk,stop:r.stopReason,projects:L.data(w).projects.map(p=>({id:p.id,done:p.done,total:p.hexes.length,group:p.group,hex:w.state.groups.find(g=>g.id===p.group).hex})),depots:w.state.sites.filter(d=>d.id.startsWith('relay-')).map(d=>[d.id,d.stock]),issues:r.issues,results:r.results,seconds:(Date.now()-st)/1000};output.push(row);console.log(JSON.stringify(row));fs.writeFileSync('/tmp/west68.json',JSON.stringify(output,null,2));fs.writeFileSync('/tmp/west68-save.json',JSON.stringify(w));
 if(r.stop)break;
 if(row.projects.every(p=>p.done===p.total)){
  let plan=L.findChain(w,'home-06',new Set(['Lindon']),100000,null,'home-20');console.log('CHAIN',JSON.stringify(plan));
  // exact recurring monthly target, independent of builder's future activity
  if(!L.data(w).policies.length)w=L.addPolicy(w,{from:'home-20',to:'home-06',quantity:100000,priority:9});
 }
 w=E.order(w,{kind:'end-month',reason:'Stress-test corridor monthly advance'});assert(S.validate(w.state));let gaps=w.state.groups.filter(g=>g.lastSupply?.deficit).map(g=>[g.id,g.lastSupply.deficit]);console.log('MONTH',w.state.turn,JSON.stringify(gaps));if(gaps.length)break;
}

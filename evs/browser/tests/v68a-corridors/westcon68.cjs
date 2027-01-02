const {E,C,L,S}=require('./setup68.cjs'),fs=require('fs'),assert=require('assert');let w=require('/tmp/west68-concentration-start.json');let s=w.state;console.log('start',s.turn);
const by=(a,id)=>a.find(x=>x.id===id);
const groups=s.groups.filter(g=>['Lindon','Eregion'].includes(g.owner)).map(g=>g.id);
for(let p of L.data(w).policies)w=L.pausePolicy(w,p.id,true);
w=L.scheduleRelays(w,['74,19','74,20','75,20'],'army-home-06');w=L.scheduleRelays(w,['76,17','75,18','75,19'],'army-home-07');
const goal='76,19',start=s.turn;let phase='build',result=[],consecutive=0;
for(let i=0;i<16;i++){
 let st=Date.now(),r=L.run(w,{budget:400});w=r.next;assert(S.validate(w.state));
 let ops=C.data(w).operations.filter(o=>!o.paused),active=ops.find(o=>o.name==='Western concentration'),ids=active?.members.map(m=>m.id)??groups;
 let positions=ids.map(id=>{let g=by(w.state.groups,id);return [g.id,g.hex,S.demand(w.state,g),g.stock,g.lastSupply?.deficit??0]});
 let row={phase,turn:w.state.turn,commands:r.commands,depots:w.state.sites.filter(d=>d.id.startsWith('relay-')).map(d=>[d.id,d.stock]),projects:L.data(w).projects.map(j=>[j.id,j.done,j.hexes.length]),positions,arrived:positions.filter(g=>C.distance(g[1],goal)<=2).reduce((n,g)=>n+g[2],0),risk:r.risk,stop:r.stopReason,issues:r.issues,results:r.results,seconds:(Date.now()-st)/1000};result.push(row);console.log(JSON.stringify({...row,results:undefined}));fs.writeFileSync('/tmp/westcon68.json',JSON.stringify(result,null,2));fs.writeFileSync('/tmp/westcon68-save.json',JSON.stringify(w));
 if(r.stop)break;
 if(phase==='build'&&row.projects.every(j=>j[1]===j[2])){for(let o of ops.filter(o=>o.members.some(m=>groups.includes(m.id))))w=C.pause(w,o.id,true);w=C.add(w,{kind:'assemble',name:'Western concentration',ids:groups,target:{type:'hex',id:goal},radius:2,autoLoad:true});phase='concentrate';}
 w=E.order(w,{kind:'end-month',reason:'Stress-test fortified western supply concentration'});assert(S.validate(w.state));let gaps=w.state.groups.filter(g=>g.lastSupply?.deficit).map(g=>[g.id,g.lastSupply.deficit]);console.log('MONTH',w.state.turn,JSON.stringify(gaps));if(gaps.length)break;
 if(phase==='concentrate'&&row.arrived===28399){if(++consecutive>=5){console.log('SUSTAINED FIVE MONTHS');break}}else consecutive=0;
}

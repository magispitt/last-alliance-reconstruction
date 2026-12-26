"use strict";
function verify(a,fixture){
 let checks=[];const check=(n,v)=>{if(!v)throw Error(n);checks.push(n)},reject=(n,fn)=>{let x=false;try{fn()}catch{x=true}check(n,x)};
 let forecast={rows:[{side:0,faction:"Example",id:"0:AHI-1",profile:"infantry",status:"shattered",input:1000,fatalities:260,survivorsUnresolved:740}],unsupported:[],reserves:[]};
 let initial=a.fromForecast(forecast,{battleId:"synthetic",day:0}),id=initial.cohorts[0].id,states=[initial];for(let e of fixture.events)states.push(a.apply(states.at(-1),e));
 let assessed=states[1],day30=states[2],day60=states[3];
 check("fixture snapshots reproduce exactly",JSON.stringify(states.map(a.report))===JSON.stringify(fixture.snapshots));
 check("survivors are not automatically ready",a.report(initial).sides[0].confirmedReady===0&&a.report(initial).sides[0].possibleReadyUpperBound===740);
 check("day 1 accounted unavailable",a.report(assessed).sides[0].notClearedForDeployment===700);
 check("delayed deaths and disability distinct",day30.cohorts[0].counts.dead===270&&day30.cohorts[0].counts.disabled===40);
 check("recovery only after explicit muster",a.report(day30).sides[0].confirmedReady===400&&a.report(day60).sides[0].confirmedReady===500);
 check("original unchanged",initial.cohorts[0].counts.unassessed===740&&initial.events.length===0);
 reject("no dead resurrection",()=>a.apply(day30,{eventId:"x",day:31,reason:"invalid",moves:[{id,from:"dead",to:"ready",count:1}]}));
 reject("wounded cannot jump directly to ready",()=>a.apply(day30,{eventId:"x",day:31,reason:"invalid",moves:[{id,from:"wounded",to:"ready",count:1}]}));
 reject("duplicate event",()=>a.apply(day30,{eventId:"followup",day:31,reason:"invalid",moves:[{id,from:"regrouping",to:"ready",count:1}]}));
 reject("no retroactive date",()=>a.apply(day30,{eventId:"x",day:29,reason:"invalid",moves:[{id,from:"regrouping",to:"ready",count:1}]}));
 reject("no double spend in batch",()=>a.apply(day30,{eventId:"x",day:31,reason:"invalid",moves:[{id,from:"wounded",to:"regrouping",count:40},{id,from:"wounded",to:"dead",count:40}]}));
 check("all snapshots conserved",states.every(a.validate));return checks
}
if(require.main===module){const result=verify(require("./campaign_availability.cjs"),require("../reference/v47i_availability_fixture.json"));process.stdout.write(JSON.stringify(result,null,2)+"\n");}
module.exports=verify;

"use strict";
function tests(S){
 const out=[],ok=(n,v)=>{if(!v)throw Error(n);out.push(n)},bad=(n,f)=>{let yes=false;try{f()}catch{yes=true}ok(n,yes)};
 for(const m of [1,1.5,2,2.5,3,4,5,6,7,8]){
  for(const [code,key,p,opt] of [["LHI","foot",1000],["AHO","foot",500],["VLE","foot",250],["LHC","riders",500],["ACA","riders",250],["VLC","riders",125],["ACH","chariots",100,{horsesPerVehicle:2}],["ACH","chariots",50,{horsesPerVehicle:4}],["ASCH","chariots",25],["AEL","elephants",10,{escorted:false}],["IEL","elephants",5,{escorted:true}]]){
   let x=S.ratio(code,m,opt);ok("1.2/9.5 "+code+" M="+m+" "+p,x[key]===p*m&&!x.extrapolated);
   if(code==="IEL")ok("1.2 escorted elephants "+m,x.escortFoot===250*m);
  }
 }
 bad("1.2 no implicit M>8",()=>S.ratio("AHI",9));ok("1.2 explicit extrapolation",S.ratio("AHI",9,{allowExtrapolation:true}).extrapolated);
 bad("1.2 require elephant escort selection",()=>S.ratio("AEL",1));bad("1.2 require chariot team selection",()=>S.ratio("ACH",1));bad("1.2 reject invalid code",()=>S.ratio("XYZ",1));
 return out;
}
module.exports=tests;
if(require.main===module)process.stdout.write(JSON.stringify(tests(require("./native_troop_ratio.cjs")),null,2)+"\n");

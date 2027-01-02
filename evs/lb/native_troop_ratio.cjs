"use strict";
const C=require("./native_core.cjs");
// Nominal representation, not an exact integer roster. Appendix 1 §§1.2,9.5.
// Outside M=1..8 is an explicitly labelled EVS extrapolation.
function ratio(code,M,options={}){
 if(!C.validCode(code)||!Number.isFinite(M)||M<1||M>8&&!options.allowExtrapolation)throw Error("invalid native ratio or undeclared extrapolation");
 const type=C.type({code}),q=code[0],r={code,M,extrapolated:M>8,foot:0,riders:0,chariots:0,draughtHorses:0,elephants:0,escortFoot:0};
 if(type==="HI"||type==="LI")r.foot=({L:1000,A:500,V:250})[q]*M;
 else if(type==="HC"||type==="LC")r.riders=({L:500,A:250,V:125})[q]*M;
 else if(code==="ASCH"){r.chariots=25*M;r.draughtHorses=4*r.chariots}
 else if(type==="CH"){if(![2,4].includes(options.horsesPerVehicle))throw Error("choose two- or four-horse chariots");r.chariots=200/options.horsesPerVehicle*M;r.draughtHorses=options.horsesPerVehicle*r.chariots}
 else if(type==="EL"){if(typeof options.escorted!=="boolean")throw Error("choose escorted or unaccompanied elephants");r.elephants=(options.escorted?5:10)*M;r.escortFoot=options.escorted?50*r.elephants:0}
 return r;
}
module.exports={ratio};

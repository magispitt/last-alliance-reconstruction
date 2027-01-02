"use strict";
function selective(core,base){
 // Optimistic tactical timing: know rolled result before choosing to spend.
 // Only spend if it increases native hits without all-out; no guarantee of extra
 // effective hits after defensive rallies. Not a historically justified ability.
 function afterRoll(s,a,d,c,reserved,roll){
  let before=core.attackResult(a,d,roll,c),after=core.attackResult(a,d,roll+1,c);
  if(after.hits<=before.hits)return 0;
  return base.beforeAttack(s,a,d,c,reserved)
 }
 return {initialize:base.initialize,afterRoll}
}
module.exports=selective(require("./native_core.cjs"),require("./experimental_support.cjs"));

"use strict";
function verify(req=require){
 const old=req("./verify_v48d.cjs")(req),extra=req("./scenario_isolation_tests.cjs")(req("./native_game.cjs"),req("./manual_session.cjs"));
 return {checks:{...old.checks,scenarioIsolation:extra},counts:{...old.counts,scenarioIsolation:extra.length},total:old.total+extra.length};
}
module.exports=verify;
if(require.main===module)process.stdout.write(JSON.stringify(verify(),null,2)+"\n");

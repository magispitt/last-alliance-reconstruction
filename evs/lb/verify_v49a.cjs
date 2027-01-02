"use strict";
function verify(req=require){
 const old=req("./verify_v48g.cjs")(req),ai=req("./tactical_ai_tests.cjs")(req("./native_core.cjs"),req("./native_board.cjs"),req("./native_game.cjs"),req("./tactical_ai.cjs"),req("./manual_session.cjs"),req("./tactical_session.cjs"),req("./tactical_cli.cjs"),req("./historical_cannae.cjs")[0]);
 return {...old,checks:{...old.checks,ai},counts:{...old.counts,ai:ai.length},total:old.total+ai.length};
}
module.exports=verify;
if(require.main===module)process.stdout.write(JSON.stringify(verify(),null,2)+"\n");

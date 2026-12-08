"""Run trial opening logistics with known-rate columns only; no tactical battle."""
import json,time,argparse
from pathlib import Path
import campaign_session as session

def exercise(directory, turns=3):
    state=json.loads((directory/'opening_state.json').read_text()); orders=json.loads((directory/'opening_orders.json').read_text()); initial_models=sum(session.core.count(a) for a in state['armies'].values());start=time.monotonic();history=[]
    for i in range(turns):
        state=session.step(state,orders if i==0 else []); report=session.tools.report(state);history.append(report)
        rates=[a['coverage'] for a in report['armies'].values() if a['coverage'] is not None];print(f"Turn {i+1} / {turns}: phase={state['phase']}, min coverage={min(rates) if rates else 'n/a'}, consumed={state['ledger']['consumed']:,}, elapsed={time.monotonic()-start:.2f}s",flush=True)
        assert state['phase']=='closed' and all(a==100 for a in rates)
        assert sum(session.core.count(a) for a in state['armies'].values())==initial_models
        assert session.audit(state)==state['conservation']
        (directory/'after_test.json').write_text(json.dumps(state,separators=(',',':'))+'\n');(directory/'history.json').write_text(json.dumps(history,indent=2)+'\n')
    summary=dict(turns=turns,columns=len(state['armies']),models=initial_models,active_columns=sum(a['status']=='active' for a in state['armies'].values()),active_models=sum(session.core.count(a) for a in state['armies'].values() if a['status']=='active'),consumed=state['ledger']['consumed'],procured=state['ledger']['procured'],minimum_coverage=100,classification='TRIAL STOCKS AND LOCAL MARKETS; NOT HISTORICAL FEASIBILITY')
    (directory/'test_report.json').write_text(json.dumps(summary,indent=2)+'\n');return summary

if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('directory',type=Path);p.add_argument('--turns',type=int,default=3);a=p.parse_args();print(json.dumps(exercise(a.directory,a.turns),indent=2))

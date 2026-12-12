"""Optional historical-arrival validation guard. Not installed in campaign runtime."""
import json
from pathlib import Path
import campaign as core,full_campaign as full,campaign_session as session
R=Path(__file__).resolve().parent
KEY='EVS-Numenorean-relief-expedition-01'
def release_historical_relief(s,sponsor,objective,manifest,reason):
    # A manifest is a referee assertion, NOT a fleet capacity verification.
    core.check(s['year']>=1700,'Historical arrival not yet eligible')
    core.check(objective in ('Mithlond','Lond Daer'),'Not a historical arrival destination')
    core.check(isinstance(manifest,str) and bool(manifest.strip()),'Referee transport manifest required')
    full.release_reserve(s,KEY,sponsor,s['campaign_objectives'][objective],reason=reason+'; transport manifest: '+manifest)
def trial():
    def state(y):
        s=json.load(open(R/'geography_campaign_state.json'));s['year']=y;core.begin(s);return s
    s=state(1693);snap=session.audit(s);h=s['campaign_objectives']['Mithlond'];full.release_reserve(s,KEY,'Lindon',h,reason='isolated unguarded early release test');assert session.audit(s)==snap;assert core.count(s['armies'][KEY])==8545 and s['armies'][KEY]['engines']==396
    for y,objective,manifest in [(1693,'Mithlond','test'),(1700,'Ost-in-Edhil','test'),(1700,'Mithlond','')]:
        s=state(y);snap=session.audit(s)
        try:release_historical_relief(s,'Lindon',objective,manifest,'test')
        except ValueError:pass
        else:raise AssertionError('invalid release accepted')
        assert session.audit(s)==snap and KEY in s['reserve_rosters']
    for objective,sponsor in [('Mithlond','Lindon'),('Lond Daer','Mainland Numenoreans')]:
        s=state(1700);snap=session.audit(s);release_historical_relief(s,sponsor,objective,'synthetic test only','isolated validation');assert session.audit(s)==snap
        assert KEY not in s['reserve_rosters'] and core.demand(s,s['armies'][KEY])==9733 and s['factions'][s['armies'][KEY]['faction']]['cash']==0
        try:release_historical_relief(s,sponsor,objective,'synthetic test','duplicate')
        except ValueError:pass
        else:raise AssertionError('duplicate release accepted')
    print('PASS: demonstrated unguarded 1693 release; 3 guarded rejections; 2 guarded destination releases with conservation and 2 duplicate rejections. No actual arrival or fleet approval.')
if __name__=='__main__':trial()

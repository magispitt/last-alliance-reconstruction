"""Local, private, point-and-click campaign workbench. Python 3.10+ only."""
import argparse, json, secrets, threading, webbrowser, os, sys
from pathlib import Path
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlsplit, parse_qs
import campaign_session as session

ROOT=Path(__file__).resolve().parent
core=session.core

def read(p): return json.loads(p.read_text(encoding='utf-8'))
def write(p,s):
    temp=p.with_suffix('.tmp'); temp.write_text(json.dumps(s,separators=(',',':')),encoding='utf-8'); os.replace(temp,p)

def serve(directory=ROOT,port=8765,open_browser=True,save_path=None):
    directory=Path(directory); save=Path(save_path) if save_path else directory/'campaign-save.json'
    base=directory/'geography_campaign_state.json'; state=read(save if save.exists() else base); core.validate(state)
    undo=save.with_name(save.stem+'-undo.json')
    revision=0; lock=threading.Lock(); token=secrets.token_hex(24)
    board=read(directory/'extended_board.json'); geo=read(directory/'extended_geometry.json'); claims=read(directory/'territorial_claims.json');
    scale=board['summary']['scale']; offset=board['summary']['display_offset']; coords={h['id']:h for h in geo['hexes']}
    def map_cell(c):
        h=coords[c['id']]; x=h['x']*scale[0]+offset[0]; y=h['y']*scale[1]+offset[1]
        # Excluded legend areas are background only: no new playable cells.
        t=c.get('terrain_candidate'); status=c['status']; r=claims['cells'].get(c['id'],{}); amended=claims.get('terrain_overrides',{}).get(c['id'])
        if status=='excluded': t=None
        if c['id'] in claims.get('v20_review_land',[]): status='review_land'
        if status=='review_land': t=amended
        if status=='review' and (c.get('reason')=='border_clipped' or (min(c.get('rgb') or [0])>=245 and not c.get('gis_cell'))): t=None
        return dict(id=c['id'],x=x,y=y,t=t,claim_terrain=amended or t,status=status,claim=r.get('faction'),geographic_identity=r.get('geographic_identity'),range_uncertainty=r.get('range_uncertainty'),claim_status=r.get('status'),alternate=r.get('alternate'),population=r.get('population'),population_basis=r.get('population_basis'),population_source=r.get('population_source'),sector=c.get('sector_candidate'))
    economic=read(directory/'economic_view.json');
    amended_ids=set(claims.get('terrain_overrides',{})); water_v20=set(claims.get('v20_water',[])); water_ids=water_v20|set(claims.get('v21_water',[])); world={'size':board['summary']['image_size'],'hexes':[map_cell(c) for c in board['hexes']], 'places':[dict(name=p['name'],hex=claims.get('v20_place_overrides',{}).get(p['name'],{}).get('hex',p['hex']),source_hex=p['hex']) for p in board['named_points'] if p['status']!='outside_raster'], 'contacts':geo['geometric_contacts'], 'rivers':read(directory/'map_rivers.json')+read(directory/'v21_river_review.json'), 'geographic_identity':claims.get('geographic_identity',{}), 'claim_seeds':claims['seeds']}; del board,geo,claims,coords

    catalog=read(directory/'evs_catalog_runtime.json'); sides={f['faction']:f['side'] for f in catalog['wars'][0]['factions']}; policies=read(directory/'full_opening/opening_orders.json'); policies_v23=read(directory/'opening_orders_v23.json'); policies_v24=read(directory/'opening_orders_v24.json')
    def view():
        r=session.tools.report(state)
        return dict(year=state['year'],month=state['month'],phase=state['phase'],revision=revision,pending=state.get('pending'),sides={**sides,**state.get('faction_sides',{})},terrain_overrides={**{k:state['hexes'][k]['terrain'] for k in amended_ids if k in state['hexes']}, **({k:'water' for k in (water_ids if state.get('geography_revision') in ('v0.21','v0.22','v0.23','v0.24') else water_v20)} if state.get('geography_revision') in ('v0.20','v0.21','v0.22','v0.23','v0.24') else {})},hexes={k:h['controller'] for k,h in state['hexes'].items()},cash=r['cash'],income={k:f['income'] for k,f in state['factions'].items()},depots={k:dict(**v,hex=state['depots'][k]['hex'],owner=state['depots'][k]['owner'],market=state['depots'][k]['market']) for k,v in r['depots'].items()},armies={k:dict(**v,faction=a['faction'],home=a['home'],issues=a.get('setup_issues',[]),unknown_rates=[p for p,n in a['units'].items() if n and state['rates'].get(p) is None],engines=a.get('engines',0),zero_food=any(state['rates'].get(p)==0 for p,n in a['units'].items() if n),monthly_need=30*(sum(n*(state['rates'].get(p) or 0) for p,n in a['units'].items())+a.get('engine_food',0)),destination=state.get('standing_marches',{}).get(k,{}).get('destination')) for k,v in r['armies'].items() for a in [state['armies'][k]]},saved=save.exists(),can_undo=undo.exists(),scenario=state.get('scenario_name','Earlier trial or practice'),scenario_notes=state.get('scenario_notes',[]),objectives={k:dict(hex=h,controller=state['hexes'].get(h,{}).get('controller')) for k,h in state.get('campaign_objectives',{}).items()},reserves={k:dict(faction=r['faction'],models=r['models'],engines=r['engines'],engine_food=3*r['engines'],zero=any(v==0 for v in r['food_rates'].values())) for k,r in state.get('reserve_rosters',{}).items()},fortresses=state.get('fortresses',{}),projects=state.get('projects',{}),blockades=state.get('fort_blockades',{}),verdict=state.get('campaign_verdict'),access={k:{x:v.get(x,[]) for x in ('transit','supply','enemies')} for k,v in state['factions'].items()})
    def report(r):
        return dict(calendar=r['calendar'],phase=r['phase'],active=sum(a['status']=='active' for a in r['armies'].values()),shortages={k:a['coverage'] for k,a in r['armies'].items() if a['coverage'] is not None and a['coverage']<100},pending=bool(r['pending']),cash=r['cash'],armies=r['armies'],depots=r['depots'],planning=r.get('planning',[]))
    def defaults(orders):
        if state['phase']=='closed' and not state.get('supply_policies'): return (policies_v24 if state.get('geography_revision')=='v0.24' else policies_v23 if state.get('geography_revision')=='v0.23' else policies)+orders
        return orders
    class Handler(BaseHTTPRequestHandler):
        def reply(self,data,status=200,kind='application/json',attachment=None):
            if not isinstance(data,bytes):data=json.dumps(data,separators=(',',':')).encode()
            self.send_response(status);self.send_header('Content-Type',kind);self.send_header('Content-Length',str(len(data)));self.send_header('Cache-Control','no-store');self.send_header('X-Content-Type-Options','nosniff')
            if attachment:self.send_header('Content-Disposition','attachment; filename="campaign-save.json"')
            self.end_headers();self.wfile.write(data)
        def do_GET(self):
            p=urlsplit(self.path).path
            try:
                with lock:
                    if p=='/': self.reply((directory/'play.html').read_text(encoding='utf-8').replace('__TOKEN__',token).encode(),kind='text/html; charset=utf-8')
                    elif p=='/map.png':self.reply((directory/'extended_map.png').read_bytes(),kind='image/png')
                    elif p=='/api/map':self.reply(world)
                    elif p=='/api/economy':self.reply(economic)
                    elif p=='/api/state':self.reply(view())
                    elif p=='/api/save':self.reply(state,attachment=True)
                    elif p=='/api/route':
                        q=parse_qs(urlsplit(self.path).query);f=q['faction'][0];a=q['start'][0];b=q['end'][0];mode=q.get('kind',['transit'])[0];path,cost=session.tools.shortest(state,f,a,b,kind=mode,metric='movement' if mode=='transit' else 'fee',invasion=mode=='transit');self.reply({'path':path,'cost':float(cost) if cost is not None else None,'days':session.tools.route_days(state,path) if path else None,'fee':core.fee(state,path,int(q.get('quantity',['0'])[0])) if path and mode=='supply' else None})
                    elif p=='/api/review-links':
                        h=parse_qs(urlsplit(self.path).query)['hex'][0]; self.reply([dict(hex=next(x for x in k.split('|') if x!=h),type=v['type'],open=k in state['edges']) for k,v in state.get('review_links',{}).items() if h in k.split('|')])
                    elif p=='/api/retreat':self.reply(session.aftermath.retreat_options(state,parse_qs(urlsplit(self.path).query)['army'][0])[:20])
                    else:self.reply({'error':'Not found'},404)
            except (ValueError,KeyError,TypeError,AssertionError) as e:self.reply({'error':str(e)},400)
        def do_POST(self):
            nonlocal state,revision
            try:
                core.check(self.headers.get('X-Session-Token')==token,'Invalid session token'); n=int(self.headers.get('Content-Length','0'));core.check(0<n<=30_000_000,'Invalid request size'); q=json.loads(self.rfile.read(n))
                with lock:
                    core.check(q['revision']==revision,'State changed; reload the page')
                    if self.path=='/api/undo':
                        core.check(undo.exists(),'No previous turn to restore'); new=read(undo);core.validate(new);session.audit(new);write(save,new);state=new;undo.unlink();revision+=1;self.reply({'state':view()});return
                    if self.path in ('/api/new','/api/load'):
                        scenario=q.get('scenario','strict' if q.get('strict') else 'full')
                        variants={'geography':'geography_campaign_state.json','full':'full_campaign_state.json','strict':'full_opening/opening_state.json','connected':'trial_connected_state.json','practice':'practice_ready.json'}
                        new=read(directory/variants[scenario]) if self.path=='/api/new' else q['state'];core.validate(new);session.audit(new)
                        # A separate backup preserves the last campaign when replacing it.
                        if save.exists():write(save.with_name('previous-campaign.json'),state)
                        write(save,new);state=new;undo.unlink(missing_ok=True);revision+=1;self.reply({'state':view()});return
                    orders=q.get('orders',[]);core.check(isinstance(orders,list),'Invalid order queue')
                    if self.path=='/api/preview':
                        months=q.get('months',1);core.check(type(months)is int and 1<=months<=12,'Preview 1–12 turns'); self.reply({'report':[report(r) for r in session.preview(state,months,defaults(orders))]})
                    elif self.path=='/api/step':
                        new=session.step(state,defaults(orders));write(undo,state);write(save,new);state=new;revision+=1;rr=session.tools.report(state);rr['planning']=state.get('planning_report',[]);self.reply({'state':view(),'report':report(rr)})
                    else:self.reply({'error':'Not found'},404)
            except (ValueError,KeyError,TypeError,AssertionError,OSError) as e:self.reply({'error':str(e)},400)
    server=ThreadingHTTPServer(('127.0.0.1',port),Handler);url=f'http://127.0.0.1:{server.server_port}';print(f'Campaign ready: {url}\nKeep this window open while playing. Progress is saved automatically.',flush=True)
    if open_browser: webbrowser.open(url)
    try:server.serve_forever()
    except KeyboardInterrupt:pass
    finally:server.server_close()

if __name__=='__main__':
    if sys.version_info < (3,10): sys.exit('Python 3.10 or newer is required.')
    p=argparse.ArgumentParser();p.add_argument('--port',type=int,default=8765);p.add_argument('--no-browser',action='store_true');p.add_argument('--save',type=Path);a=p.parse_args();serve(port=a.port,open_browser=not a.no_browser,save_path=a.save)

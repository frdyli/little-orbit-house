"""Validate declarative content, then publish the same manifests to both interfaces."""
import json, math, re
from pathlib import Path
from catalogue import write, update_archive
from datetime import datetime, timezone
ROOT=Path(__file__).resolve().parents[1]

def validate(curriculum, templates, districts):
    nodes={x['id']:x for x in curriculum['concepts']}
    if len(nodes)!=len(curriculum['concepts']):raise ValueError('Duplicate concept IDs')
    if any(not re.fullmatch(r'[a-z0-9]+(?:-[a-z0-9]+)*',key) for key in nodes):raise ValueError('Invalid concept ID')
    intervals=templates.get('review_intervals_days',[])
    if not intervals or any(not isinstance(n,int) or n<=0 for n in intervals) or intervals!=sorted(set(intervals)):raise ValueError('Review intervals must be positive and increasing')
    visiting,visited=set(),set()
    def walk(key):
        if key not in nodes:raise ValueError('Unknown prerequisite: '+key)
        if key in visiting:raise ValueError('Prerequisite cycle at '+key)
        if key in visited:return
        visiting.add(key)
        for p in nodes[key]['prerequisites']:walk(p)
        visiting.remove(key);visited.add(key)
    for key,c in nodes.items():
        walk(key)
        for field in ['title','summary','example','build','recall','group']:
            if not isinstance(c.get(field),str) or not c[field]:raise ValueError('Missing concept field: '+field)
        for resource in c['resources']:
            from catalogue import canonical
            canonical(resource['url'])
        if c['recipe']['kind'] not in ['flow','dependencies']:raise ValueError('Unsupported recipe renderer')
        if not c['recipe']['steps']:raise ValueError('Empty recipe')
    ids=[d['id'] for d in districts]
    if len(set(ids))!=len(ids):raise ValueError('Duplicate district IDs')
    if not {'home-commons','ml-conservatory','quant-coast'}.issubset(ids):raise ValueError('Core world districts missing')
    for d in districts:
        if not all(isinstance(d.get(key),str) and d[key] for key in ['id','title','route','icon','question','learnerOutput']):raise ValueError('Missing district fields')
        if not re.fullmatch(r'[a-z][a-z0-9-]*(?:/[a-zA-Z0-9_%:.-]+)*',d['route']):raise ValueError('District routes must be internal app paths')
        if not d.get('portal') and not all(isinstance(d.get(key),(int,float)) and math.isfinite(d[key]) for key in ['x','z','r']):raise ValueError('Invalid base district coordinates')
        if d['visual'] not in ['books','bars','orbit','home','ml','quant']:raise ValueError('Unsupported exhibit primitive')
        if any(c not in nodes for c in d.get('concepts',[])):raise ValueError('Unknown district concept')
    if not any(t['id']=='resource' and 'resource' in t['kinds'] for t in templates['templates']):raise ValueError('Missing fallback resource template')
    if len({t['id'] for t in templates['templates']})!=len(templates['templates']):raise ValueError('Duplicate template IDs')

def build(root=ROOT):
    curriculum=json.loads((root/'content/concepts.json').read_text())
    templates=json.loads((root/'content/activity-templates.json').read_text())
    packs=[json.loads(p.read_text()) for p in sorted((root/'content/packs').glob('*.json'))]
    districts=[d for p in packs for d in p['districts']]
    validate(curriculum,templates,districts)
    portal=[d for d in districts if d.get('portal')]
    for i,d in enumerate(portal):
        angle=i*2*math.pi/len(portal)
        d.update(x=round(39*math.cos(angle),3),z=round(39*math.sin(angle),3),r=4.8)
    connections=[c for p in packs for c in p.get('connections',[])]
    ids={d['id'] for d in districts}
    if any(c['from'] not in ids or c['to'] not in ids for c in connections):raise ValueError('Unknown world connection endpoint')
    write(root/'site/data/curriculum.json',{**curriculum,'activity_templates':templates['templates'],'review_intervals_days':templates['review_intervals_days']})
    write(root/'site/data/world.json',{'schema_version':1,'districts':districts})
    write(root/'site/data/atlas.json',{'schemaVersion':3,'districts':districts,'connections':connections})
    if not (root/'site/data/archive/index.json').exists():
        feed=json.loads((root/'site/data/feed.json').read_text())
        seeds=json.loads((root/'site/data/catalog.json').read_text())['items']
        update_archive(root,feed.get('items',[])+seeds,[],datetime.now(timezone.utc).isoformat())
    village=json.loads((root/'content/village.json').read_text())
    engines={'idempotency','containers','agents','analytics'}
    contract_ids=[c['id'] for c in village['contracts']]
    item_ids=[i['id'] for i in village['items']]
    if len(set(contract_ids))!=len(contract_ids) or len(set(item_ids))!=len(item_ids):raise ValueError('Duplicate village IDs')
    for c in village['contracts']:
        if c['engine'] not in engines:raise ValueError('Unknown village engine')
        if any(k not in {n['id'] for n in curriculum['concepts']} for k in c['concepts']):raise ValueError('Unknown village concept')
        for q in [c['prediction'],c['transfer']]:
            if q['answer'] not in q['options']:raise ValueError('Invalid challenge answer')
        if any(c['defaults'][control['key']] not in [o['value'] for o in control['options']] for control in c['controls']):raise ValueError('Invalid challenge default')
        for source in c['sources']:
            from catalogue import canonical
            canonical(source['url'])
    if any(i['price']<0 or i['action'] not in {'recall','board','tools','evidence','focus','accessory'} for i in village['items']):raise ValueError('Invalid marketplace item')
    plots=village['plots']
    if len({p['id'] for p in plots})!=len(plots) or any(not all(isinstance(p[k],(int,float)) and math.isfinite(p[k]) for k in ['x','z']) for p in plots):raise ValueError('Invalid garden plots')
    write(root/'site/data/village.json',village)
    print(f'Validated {len(curriculum["concepts"])} concepts, {len(districts)} districts and {len(templates["templates"])} activity templates')

if __name__=='__main__':build()

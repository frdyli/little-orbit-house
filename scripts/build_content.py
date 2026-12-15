"""Validate declarative content, then publish the same manifests to both interfaces."""
import json, math
from pathlib import Path
from catalogue import write, update_archive
from datetime import datetime, timezone
ROOT=Path(__file__).resolve().parents[1]

def validate(curriculum, templates, districts):
    nodes={x['id']:x for x in curriculum['concepts']}
    if len(nodes)!=len(curriculum['concepts']):raise ValueError('Duplicate concept IDs')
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
    for d in districts:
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
    write(root/'site/data/curriculum.json',{**curriculum,'activity_templates':templates['templates'],'review_intervals_days':templates['review_intervals_days']})
    write(root/'site/data/world.json',{'schema_version':1,'districts':districts})
    write(root/'site/data/atlas.json',{'schemaVersion':3,'districts':districts,'connections':connections})
    if not (root/'site/data/archive/index.json').exists():
        feed=json.loads((root/'site/data/feed.json').read_text())
        seeds=json.loads((root/'site/data/catalog.json').read_text())['items']
        update_archive(root,feed.get('items',[])+seeds,[],datetime.now(timezone.utc).isoformat())
    print(f'Validated {len(curriculum["concepts"])} concepts, {len(districts)} districts and {len(templates["templates"])} activity templates')

if __name__=='__main__':build()

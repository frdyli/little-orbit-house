"""Retained public catalogue and observed weekly boards. Never stores learner data."""
import hashlib
import json
from datetime import datetime, timezone, timedelta
from zoneinfo import ZoneInfo
DISPLAY_ZONE=ZoneInfo("Asia/Singapore")
from pathlib import Path
from urllib.parse import urlsplit, urlunsplit, parse_qsl, urlencode

PAGE_SIZE = 200

def canonical(url):
    u = urlsplit(url)
    if u.scheme != 'https' or not u.netloc or u.username or u.password:
        raise ValueError('Only public HTTPS sources are accepted')
    return urlunsplit(('https', u.netloc.lower(), u.path.rstrip('/'), urlencode([(k,v) for k,v in parse_qsl(u.query) if not k.lower().startswith('utm_')]), ''))

def stamp(value):
    try:
        d=datetime.fromisoformat(str(value).replace('Z','+00:00'))
        return d.replace(tzinfo=d.tzinfo or timezone.utc)
    except (ValueError, TypeError):
        return None

def load(path, fallback):
    return json.loads(path.read_text()) if path.exists() else fallback

def write(path, value):
    path.parent.mkdir(parents=True, exist_ok=True)
    body=json.dumps(value, ensure_ascii=False, indent=2)+'\n'
    if path.exists() and path.read_text()==body:
        return
    temp=path.with_suffix('.tmp');temp.write_text(body);temp.replace(path)

def update_archive(root, bootstrap, observed, checked, histories=None):
    """Latest source records are retained; previous weekly boards are not rewritten."""
    at=stamp(checked)
    if not at:
        raise ValueError('A valid observation timestamp is required')
    folder=Path(root)/'site/data/archive'
    index=load(folder/'index.json', {'schema_version':1,'months':[],'weeks':[]})
    records={}
    for month in index['months']:
        for page in month['pages']:
            for item in load(Path(root)/'site'/page, {'items':[]})['items']:
                records[canonical(item['url'])]=item
    observed_urls={canonical(x['url']) for x in observed}
    for item in list(bootstrap)+list(observed):
        try:
            url=canonical(item['url'])
        except (ValueError, KeyError):
            continue
        previous=records.get(url,{})
        first=previous.get('first_observed') or item.get('first_observed') or item.get('collected_at') or checked
        if not stamp(first) or stamp(first)>at:
            first=checked
        records[url]={**previous,**item,'id':hashlib.sha256(url.encode()).hexdigest()[:20],'url':url,
                      'first_observed':first,
                      'last_observed':checked if url in observed_urls else previous.get('last_observed') or item.get('checked_at') or first}
    buckets={}
    for item in records.values():
        key=stamp(item['first_observed']).astimezone(DISPLAY_ZONE).strftime('%Y-%m')
        buckets.setdefault(key,[]).append(item)
    months=[]
    for key,items in sorted(buckets.items(),reverse=True):
        ordered=sorted(items,key=lambda x:x['id']);pages=[]
        for start in range(0,len(ordered),PAGE_SIZE):
            name=f'page-{start//PAGE_SIZE+1:04}.json'
            write(folder/key/name,{'schema_version':1,'month':key,'items':ordered[start:start+PAGE_SIZE]})
            pages.append(f'data/archive/{key}/{name}')
        months.append({'key':key,'count':len(items),'pages':pages})
    local=at.astimezone(DISPLAY_ZONE)
    monday=local.date()-timedelta(days=local.weekday())
    week=f'{local.isocalendar().year}-W{local.isocalendar().week:02}'
    current=[x for x in records.values() if stamp(x['last_observed']).astimezone(DISPLAY_ZONE).date()>=monday]
    repos=[x for x in current if isinstance(x.get('stars'),int) and not x.get('archived')]
    rising=[]
    for item in repos:
        samples=[s for s in (histories or {}).get(item.get('repo'),[]) if stamp(s.get('at')) and stamp(s['at']).astimezone(DISPLAY_ZONE).date()>=monday]
        if len(samples)<2:
            continue
        hours=(stamp(samples[-1]['at'])-stamp(samples[0]['at'])).total_seconds()/3600
        delta=samples[-1]['stars']-samples[0]['stars']
        if hours>=6 and delta>0:
            rising.append({**item,'observed_growth':{'stars':delta,'hours':round(hours,2),'from':samples[0]['at'],'to':samples[-1]['at']}})
    board={'schema_version':1,'week':week,'timezone':'Asia/Singapore','from':str(monday),'through':checked,
           'meaning':'Observed sample of configured sources; ISO weeks use Asia/Singapore. Popular uses current lifetime stars; rising uses measured growth within this ISO week, not a seven-day forecast.',
           'popular':sorted(repos,key=lambda x:x['stars'],reverse=True)[:25],
           'rising':sorted(rising,key=lambda x:x['observed_growth']['stars'],reverse=True)[:25],
           'newly_discovered':sorted([x for x in current if stamp(x['first_observed']).astimezone(DISPLAY_ZONE).date()>=monday],key=lambda x:x['first_observed'],reverse=True)[:25],
           'releases':sorted([x for x in current if x.get('resource_type') in ['release','announcement']],key=lambda x:x.get('published_at') or '',reverse=True)[:25]}
    write(folder/'weeks'/f'{week}.json',board)
    weeks={x['key']:x for x in index.get('weeks',[])}
    weeks[week]={'key':week,'path':f'data/archive/weeks/{week}.json','through':checked}
    result={'schema_version':1,'retention_started':index.get('retention_started',checked),'updated_at':checked,
            'total':len(records),'months':months,'weeks':sorted(weeks.values(),key=lambda x:x['key'],reverse=True)}
    write(folder/'index.json',result)
    return result

import sys,json,tempfile,unittest
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'scripts'))
from catalogue import update_archive,load
from build_content import validate
class CatalogueTests(unittest.TestCase):
 def item(self,n):return {'id':str(n),'url':f'https://example.com/tool-{n}','title':f'Tool {n}','description':'An observed resource','category':'Tools','collected_at':'2026-12-15T00:00:00Z'}
 def test_retention_exceeds_home_feed_cap_and_shards_are_complete(self):
  with tempfile.TemporaryDirectory() as temp:
   root=Path(temp);all_items=[self.item(n) for n in range(620)]
   first=update_archive(root,[],all_items,'2026-12-15T00:00:00Z')
   second=update_archive(root,[],[self.item(0)],'2026-12-16T00:00:00Z')
   self.assertEqual(first['total'],620);self.assertEqual(second['total'],620)
   pages=second['months'][0]['pages'];self.assertEqual(len(pages),4)
   retained=[x for p in pages for x in load(root/'site'/p, {})['items']]
   self.assertEqual(len({x['url'] for x in retained}),620)
 def test_old_week_is_frozen_and_first_observed_does_not_move(self):
  with tempfile.TemporaryDirectory() as temp:
   root=Path(temp);a=self.item(1)
   first=update_archive(root,[],[a],'2026-12-15T00:00:00Z');week=root/'site'/first['weeks'][0]['path'];body=week.read_bytes()
   next=update_archive(root,[],[{**a,'title':'Updated'}],'2026-12-22T00:00:00Z')
   self.assertEqual(week.read_bytes(),body);self.assertEqual(len(next['weeks']),2)
   row=load(root/'site'/next['months'][0]['pages'][0],{})['items'][0]
   self.assertEqual(row['first_observed'],'2026-12-15T00:00:00Z');self.assertEqual(row['title'],'Updated')
 def test_weekly_growth_is_pending_until_observed(self):
  with tempfile.TemporaryDirectory() as temp:
   root=Path(temp);a={**self.item(1),'repo':'a/b','stars':120,'resource_type':'repository'}
   index=update_archive(root,[],[a],'2026-12-15T12:00:00Z',{'a/b':[{'at':'2026-12-15T12:00:00Z','stars':120}]})
   self.assertEqual(load(root/'site'/index['weeks'][0]['path'],{})['rising'],[])
   index=update_archive(root,[],[a],'2026-12-15T18:00:00Z',{'a/b':[{'at':'2026-12-15T12:00:00Z','stars':100},{'at':'2026-12-15T18:00:00Z','stars':120}]})
   row=load(root/'site'/index['weeks'][0]['path'],{})['rising'][0]
   self.assertEqual(row['observed_growth']['stars'],20);self.assertEqual(row['observed_growth']['hours'],6)
 def test_content_packs_reject_cycles_missing_refs_and_unknown_exhibits(self):
  root=Path(__file__).resolve().parents[1]
  c=json.loads((root/'content/concepts.json').read_text());t=json.loads((root/'content/activity-templates.json').read_text());d=json.loads((root/'content/packs/core.json').read_text())['districts']
  validate(c,t,d)
  c['concepts'][0]['prerequisites']=[c['concepts'][0]['id']]
  with self.assertRaisesRegex(ValueError,'cycle'):validate(c,t,d)
  c['concepts'][0]['prerequisites']=['missing']
  with self.assertRaisesRegex(ValueError,'Unknown prerequisite'):validate(c,t,d)

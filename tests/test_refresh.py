import importlib.util
import unittest
from pathlib import Path
from unittest.mock import patch
import json
import tempfile

spec = importlib.util.spec_from_file_location('refresh', Path(__file__).resolve().parents[1] / 'scripts/refresh.py')
r = importlib.util.module_from_spec(spec)
spec.loader.exec_module(r)


class FeedTests(unittest.TestCase):
    def test_papers_link_to_original_and_use_publication_date(self):
        config = {'format': 'daily-papers', 'url': 'https://example.org', 'category': 'ML research', 'name': 'Daily'}
        row = {'paper': {'id': '2612.12345', 'title': 'New paper', 'summary': 'Abstract',
                         'publishedAt': '2026-12-23T12:00:00Z'}, 'publishedAt': '2026-12-25T00:00:00Z'}
        with patch.object(r, 'get', return_value=[{}, row, {'paper': {'id': '../fake'}}]):
            [paper] = r.research_entries(config)
        self.assertEqual(paper['url'], 'https://arxiv.org/abs/2612.12345')
        self.assertEqual(paper['published_at'], row['paper']['publishedAt'])
        self.assertEqual(paper['resource_type'], 'paper')
        rss = b'<rss><channel><item><title>Quant</title><link>http://arxiv.org/abs/2612.00001</link></item></channel></rss>'
        with patch.object(r, 'get', return_value=rss):
            [entry] = r.research_entries({**config, 'format': 'rss'})
        self.assertIsNone(entry['published_at'])
        self.assertIn('announcement', entry['date_note'])

    def test_empty_daily_feed_uses_recent_listing_without_inventing_publication_time(self):
        config = {'format': 'rss', 'category': 'Quant research', 'name': 'arXiv q-fin',
                  'url': 'https://rss.arxiv.org/rss/q-fin', 'recent': 'https://arxiv.org/list/q-fin/recent'}
        page = b'<h3>Fri, 25 Dec 2026 (12)</h3><a href="/abs/2612.12345">1</a><div class="list-title mathjax"><span>Title:</span> Testing &amp; time</div>'
        with patch.object(r, 'get', side_effect=[b'<rss><channel/></rss>',page]):
            [entry] = r.research_entries(config)
        self.assertEqual(entry['title'], 'Testing & time')
        self.assertEqual(entry['published_at'], '2026-12-25T00:00:00+00:00')
        self.assertEqual(entry['url'], 'https://arxiv.org/abs/2612.12345')
        self.assertIn('announcement',entry['date_note'])

    def test_maintained_classic_stays_in_current_window(self):
        items = [{'url': 'https://example.org/' + str(i), 'resource_type': 'repository',
                  'checked_at': '2026-12-01', 'created_at': '2026-11-01'} for i in range(200)]
        classic = {'url': 'https://example.org/classic', 'resource_type': 'repository',
                   'checked_at': '2026-12-29', 'created_at': '2010-01-01'}
        self.assertEqual(r.merge(items, [classic])[0]['url'], classic['url'])
        self.assertEqual(r.repo_category({'name': 'backtesting'}), 'Quant research')

    def test_canonical_deduplication(self):
        old = r.entry('old', 'https://example.com/release/?utm_source=mail', 'old', 'Models', 'Release')
        new = r.entry('new', 'https://example.com/release#section', 'new', 'Models', 'Release')
        merged = r.merge([old], [new])
        self.assertEqual(len(merged), 1)
        self.assertEqual(merged[0]['title'], 'new')

    def test_failed_source_history_is_preserved(self):
        old = r.entry('Keep me', 'https://example.com/old', 'description', 'Models', 'Release')
        self.assertEqual(r.merge([old], [])[0]['title'], 'Keep me')

    def test_only_https_links(self):
        for url in ['javascript:alert(1)', 'http://example.com', 'https://secret:password@example.com']:
            with self.assertRaises(ValueError):
                r.canonical(url)

    def test_rss_atom_and_plain_excerpts(self):
        body = b'<feed xmlns="http://www.w3.org/2005/Atom"><entry><title>A tool</title><link href="https://example.com/tool"/><summary>&lt;b&gt;hello&lt;/b&gt;</summary></entry></feed>'
        self.assertEqual(r.parse_rss(body, 'Tools')[0]['description'], 'hello')

    def test_no_false_freshness_on_total_failure(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            (root / 'site/data').mkdir(parents=True)
            (root / 'scripts').mkdir()
            f = root / 'site/data/feed.json'
            f.write_text(json.dumps({'last_success': '2026-01-01T00:00:00+00:00', 'items': []}))
            (root / 'site/data/catalog.json').write_text('{"items":[]}')
            (root / 'scripts/sources.json').write_text('{"repos":["a/b"],"feeds":[]}')
            with patch.object(r, 'ROOT', root), patch.object(r, 'FEED', f), patch.object(r, 'get', side_effect=OSError('offline')):
                self.assertEqual(r.refresh(), 1)
            result = json.loads(f.read_text())
            self.assertEqual(result['last_success'], '2026-01-01T00:00:00+00:00')
            self.assertEqual(result['sources'][0]['status'], 'error')

    def test_unchanged_summary_cached(self):
        old = {'url':'https://example.com/x', 'description':'A cached summary', 'summary_origin':'OpenAI summary', 'source_hash':'same'}
        new = {**old, 'description':'Original excerpt', 'summary_origin':'source excerpt'}
        self.assertEqual(r.merge([old], [new])[0]['description'], 'A cached summary')

    def test_growth_requires_real_nearby_baseline(self):
        recent = '2026-12-15T12:00:00Z'
        self.assertIsNone(r.star_growth([{'at':recent,'stars':300}],recent,24))
        samples = [{'at':'2026-12-14T11:00:00Z','stars':220},{'at':recent,'stars':300}]
        self.assertEqual(r.star_growth(samples,recent,24)['stars'],80)
        self.assertEqual(r.star_growth(samples,recent,24)['hours'],25)
        self.assertIsNone(r.star_growth(samples,recent,168))

    def test_repo_metadata_preserves_true_creation_and_baseline(self):
        repo={'full_name':'a/b','html_url':'https://github.com/a/b','created_at':'2020-01-01T00:00:00Z','pushed_at':'2026-12-15T00:00:00Z','stargazers_count':100}
        history={}
        first=r.repo_entry(repo,history,'2026-12-14T00:00:00Z')
        self.assertIsNone(first['growth_24h'])
        second=r.repo_entry({**repo,'stargazers_count':125},history,'2026-12-15T00:00:00Z')
        self.assertEqual(second['created_at'],repo['created_at'])
        self.assertEqual(second['growth_24h']['stars'],25)
        self.assertEqual(len(history['a/b']),2)

    def test_source_inspection_is_pinned_and_cached(self):
        import base64
        manifest=json.dumps({'dependencies':{'react':'19'},'scripts':{'build':'vite build'}})
        payload={'encoding':'base64','size':len(manifest),'content':base64.b64encode(manifest.encode()).decode()}
        with patch.object(r,'get',side_effect=[[{'sha':'abc123'}],[{'path':'package.json','type':'file'}],payload]) as get:
            result=r.inspect_repo({'repo':'a/b','pushed_at':'today'})
        self.assertEqual(result['dependencies'],['react'])
        self.assertIn('/blob/abc123/',result['files'][0]['url'])
        self.assertTrue(all('ref=abc123' in call.args[0] for call in get.call_args_list[1:]))
        with patch.object(r,'get') as get:
            self.assertEqual(r.inspect_repo({'repo':'a/b','pushed_at':'today'},result),result)
            get.assert_not_called()


if __name__ == '__main__':
    unittest.main()

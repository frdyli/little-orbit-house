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


if __name__ == '__main__':
    unittest.main()

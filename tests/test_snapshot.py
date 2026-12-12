import csv
import json
import re
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]

class SnapshotTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.pubs = json.loads((ROOT / 'dh_metadata.json').read_text(encoding='utf-8-sig'))
        with (ROOT / 'dh_citations.csv').open(encoding='utf-8-sig', newline='') as f:
            cls.cites = list(csv.DictReader(f))
        raw = (ROOT / 'web/dataset.js').read_text(encoding='utf-8').strip()
        cls.snapshot = json.loads(raw.removeprefix('window.BIBLIOGRAPHIC_DATA = ').removesuffix(';'))

    def test_lossless_selected_fields(self):
        self.assertEqual(self.snapshot['publications'], [[p.get(k) for k in self.snapshot['publicationFields']] for p in self.pubs])
        self.assertEqual(self.snapshot['citations'], [[c[k] for k in self.snapshot['citationFields']] for c in self.cites])

    def test_counts(self):
        self.assertEqual(len(self.pubs), 10708)
        self.assertEqual(len(self.cites), 13146)
        self.assertEqual(len({c['oci'] for c in self.cites}), 13146)
        self.assertEqual(sum(not p['title'] for p in self.pubs), 1957)

    def test_flags(self):
        self.assertEqual(sum(c['author_sc']=='yes' for c in self.cites), 298)
        self.assertEqual(sum(c['journal_sc']=='yes' for c in self.cites), 403)
        self.assertEqual(sum(c['author_sc']==c['journal_sc']=='yes' for c in self.cites), 44)

    def test_primary_omid_coverage(self):
        ids = [next((i for i in p['id'] if i.startswith('omid:')), p['id'][0]) for p in self.pubs]
        self.assertEqual(len(set(ids)), len(ids))
        ids = set(ids)
        self.assertEqual(sum(c['citing'] not in ids or c['cited'] not in ids for c in self.cites), 2)

    def test_year_and_duration(self):
        self.assertEqual(sum(c['creation'].startswith('2024') for c in self.cites), 1781)
        self.assertEqual(sum(bool(re.fullmatch(r'P\d+Y', c['timespan'])) for c in self.cites), 4858)

if __name__ == '__main__':
    unittest.main()

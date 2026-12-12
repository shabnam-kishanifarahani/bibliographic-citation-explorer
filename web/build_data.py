"""Build the browser's static dataset from the original coursework files."""
import csv
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
with (ROOT / 'dh_metadata.json').open(encoding='utf-8-sig') as file:
    publications = json.load(file)
with (ROOT / 'dh_citations.csv').open(encoding='utf-8-sig', newline='') as file:
    citations = list(csv.DictReader(file))
# Preserve source values; compact column arrays reduce download size.
fields = ['title', 'author', 'pub_date', 'venue', 'id']
columns = ['oci', 'citing', 'cited', 'creation', 'timespan', 'author_sc', 'journal_sc']
payload = {'publicationFields': fields, 'citationFields': columns,
           'publications': [[p.get(k) for k in fields] for p in publications],
           'citations': [[c[k] for k in columns] for c in citations]}
output = ROOT / 'web' / 'dataset.js'
output.write_text('window.BIBLIOGRAPHIC_DATA = ' + json.dumps(payload, ensure_ascii=False, separators=(',', ':')) + ';\n', encoding='utf-8')
print(f'Exported {len(publications):,} bibliographic records and {len(citations):,} citation records to {output.name}.')

# Bibliographic & Citation Explorer

A static companion to the original collaborative university coursework project. It reads a generated snapshot of the original JSON and CSV datasets and runs filters in JavaScript. No live SQLite, SPARQL or Blazegraph connection is used. It is an added presentation layer, not a replacement for the original query engine.

## Open the explorer

Open `index.html` in a modern browser, or use the deployed [GitHub Pages interface](https://shabnam-kishanifarahani.github.io/bibliographic-citation-explorer/).

## Regenerate the data

From the repository root, run `python web/build_data.py`. The script reads `dh_metadata.json` and `dh_citations.csv` and recreates `web/dataset.js` with the original field values. It requires only the Python standard library.

## Scope

The snapshot contains 10,708 bibliographic records and 13,146 citation records, including 298 author self-citation flags and 403 journal self-citation flags. Flags may overlap. Two cited identifiers do not match a metadata record. Counts describe the supplied dataset, not all scholarly literature. The local network displays up to six direct citation records per direction; totals include all matching edges. Whole-year filters follow the original parser's accepted PnY syntax, whereas the browser's date filter uses year prefixes. Search and aggregate results are calculated separately from the original live engine. CSV exports use spreadsheet-safe escaping and semicolon-separated values for list fields.

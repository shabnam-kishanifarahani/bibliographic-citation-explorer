# Bibliographic & Citation Explorer

**Interactive research companion | Digital Humanities | University of Bologna**

Portfolio extension by **Shabnam Kishanifarahani**, building on the original collaborative university coursework project.

[Explore the interactive dataset](https://shabnam-kishanifarahani.github.io/bibliographic-citation-explorer/) · [Original hybrid query engine](https://github.com/shabnam-kishanifarahani/hybrid-bibliographic-citation-engine)

## Overview

This project makes a bibliographic and citation dataset accessible through an interactive browser interface. It extends the original hybrid relational/semantic query engine with an independent presentation and exploration layer. The original academic implementation combines SQLite for bibliographic metadata with RDF citation data in Blazegraph and a Python query interface. The browser uses a reproducible snapshot of the same source records, rather than a live database connection.

## Dataset

| Measure | Count |
| --- | ---: |
| Bibliographic records | 10,708 |
| Citation records (unique OCI) | 13,146 |
| Author self-citation flags | 298 |
| Journal self-citation flags | 403 |
| Records with both flags | 44 |
| Citations with both endpoints resolved | 13,144 |
| Bibliographic records without titles | 1,957 |
| Citation records with whole-year timespans (PnY) | 4,858 |

These counts describe the supplied coursework dataset only. Self-citation flags are taken as provided and can overlap. Two cited identifiers have no matching metadata record; unresolved endpoints remain visible. Missing titles and other missing values are not imputed. Citation creation dates are recorded source values, not publication dates. The dataset does not establish comprehensive citation coverage.

## Features

- Search by title, author, venue and identifier; citation searches can target either endpoint, citing works or cited works.
- Filter publication and citation records by recorded year; filter citations by self-citation flags and whole-year timespan.
- Explore the distribution of citation creation years and select a year to filter records.
- Inspect bibliographic metadata, identifiers and local directed citation networks. The graph displays up to six direct citation records in each direction; counts cover all matching records. Use the record links or the "View all" controls for further exploration.
- Export filtered records as CSV (list values are joined with semicolons; potential spreadsheet formulas are escaped).

## Architecture

```text
Original coursework (preserved)             Browser extension
JSON -> SQLite                               JSON + CSV
CSV  -> RDF / Blazegraph                       | Python snapshot builder
         |                                     v
     Python query engine                    dataset.js
                                               | JavaScript filters and OMID joins
                                               v
                                            Interactive explorer / CSV export
```

The browser is an independent implementation, not a live SQL or SPARQL client and not a validated equivalent of every Python query. The original engine accepts date strings; the browser filters recorded year prefixes. When a timespan bound is set, the browser includes only durations matching `PnY`, consistent with the original parser's accepted duration format. The interface searches metadata aliases as strings and joins citation endpoints using primary OMIDs. It does not infer author identities or citation impact outside this dataset.

## Repository structure

| File or directory | Purpose |
| --- | --- |
| `index.html`, `web/` | Static browser interface and assets |
| `web/build_data.py` | Reproducible snapshot generator (Python standard library) |
| `web/dataset.js` | Generated compact source-record snapshot |
| `dh_metadata.json`, `dh_citations.csv` | Unmodified original datasets |
| `impl1.py`, `project_test.py`, `requirements.txt` | Original collaborative engine and demonstration workflow, preserved without changes |
| `tests/` | Snapshot validation and optional browser smoke tests |

## Run the browser locally

Open `index.html` in a modern browser. No backend or package installation is required. Alternatively, serve the repository with `python -m http.server 8000` and open `http://localhost:8000/`.

To regenerate the snapshot:

```bash
python web/build_data.py
python -m unittest discover -s tests -p 'test_snapshot.py'
```

For the original live engine, install `requirements.txt` and configure a local Blazegraph instance, following the [original repository instructions](https://github.com/shabnam-kishanifarahani/hybrid-bibliographic-citation-engine). The original demonstration script retains its original local-network endpoint; replace it in a local copy with your own accessible endpoint. This extension does not require that endpoint or send data to it.

## Attribution and scope

The original query engine and source data come from the collaborative coursework repository linked above. This portfolio extension presents an additional browser-based exploration workflow; it does not claim that the original engine was developed individually. No live Blazegraph integration is claimed for the extension. Source records are unchanged, and the snapshot is generated directly from them.

## Validation

The five snapshot tests compare selected source fields exactly and verify record counts, flags, identifier coverage and date/timespan counts. Optional browser smoke checks exercise the interface using locally inlined copies of the packaged HTML/CSS/JavaScript (no live deployment required):

```bash
python -m pip install playwright
python -m playwright install chromium
python tests/browser_smoke.py
```

The snapshot and isolated Chromium checks passed during packaging. The original Blazegraph workflow and live GitHub Pages deployment were not exercised in these checks.

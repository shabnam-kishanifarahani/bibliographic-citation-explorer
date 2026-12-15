# Bibliographic & Citation Explorer

This project grew out of the Computational Management of Data course in the Digital Humanities and Digital Knowledge programme at the University of Bologna.

Together with Saman Abdolrashidi and Mahboobeh Shafaei Darestani, I developed a hybrid query engine that brings bibliographic and citation data together through relational and semantic data models.

I later developed a web interface to make the original dataset and its query capabilities accessible directly through a browser.

[Explore the website](https://shabnam-kishanifarahani.github.io/bibliographic-citation-explorer/) · [Original project](https://github.com/shabnam-kishanifarahani/hybrid-bibliographic-citation-engine)

## Working with bibliographic and citation data

The original implementation uses Python and SQLite to manage bibliographic metadata, while citation relationships are represented in RDF and queried through Blazegraph using SPARQL.

The web interface provides an independent way to explore the same dataset. It supports:

- Bibliographic search by title, author, venue and identifier.
- Exploration of citation relationships and local citation networks.
- Author and journal self-citation analysis.
- Publication and citation date filtering.
- Citation timespan filtering.
- Visualisation of citation creation years.
- CSV export of filtered records.

## The dataset

| Description | Records |
|---|---:|
| Bibliographic records | 10,708 |
| Citation records | 13,146 |
| Author self-citations | 298 |
| Journal self-citations | 403 |
| Citations carrying both self-citation flags | 44 |
| Citations with both endpoints resolved | 13,144 |
| Bibliographic records without titles | 1,957 |
| Citations with whole-year timespans | 4,858 |

The original source records have been preserved. Missing metadata is not inferred or replaced, and self-citation flags are retained as provided in the source dataset.

The figures describe this particular dataset rather than the wider scholarly citation landscape.

## Implementation

The browser interface uses a reproducible snapshot generated from the original JSON and CSV files through a Python script.

Publication identifiers are used to connect bibliographic records with citation relationships. Searching, filtering and network visualisation are performed in JavaScript without requiring a live database connection.

The original Python implementation remains available in the repository. The web interface is an independent extension rather than a replacement for the original SQL and SPARQL query engine.

Citation networks display up to six direct citation records in each direction, while the associated counts include all matching records. Timespan filters use whole-year durations, consistent with the original implementation.

## Running the project

Open `index.html` in a browser to use the interactive interface. No additional installation is required.

Alternatively, run a local server:

```bash
python -m http.server 8000
```

To regenerate and validate the browser dataset:

```bash
python web/build_data.py
python -m unittest discover -s tests -p 'test_snapshot.py'
```

For the original Python implementation, follow the instructions in the original project repository. A configured Blazegraph instance is required.

## Repository structure

| File or directory | Purpose |
|---|---|
| `index.html` | Website entry point |
| `web/` | Browser interface, visualisation and dataset generation |
| `dh_metadata.json` | Original bibliographic metadata |
| `dh_citations.csv` | Original citation records |
| `impl1.py` | Original Python query engine |
| `project_test.py` | Original demonstration workflow |
| `requirements.txt` | Python dependencies |
| `tests/` | Data validation and browser tests |

The browser extension is tested separately from the original database implementation. It does not claim full equivalence with every query supported by the Python engine.

## Credits

**Original project:** Shabnam Kishanifarahani, Saman Abdolrashidi and Mahboobeh Shafaei Darestani.

**Web interface:** Shabnam Kishanifarahani.

Computational Management of Data  
Digital Humanities and Digital Knowledge  
University of Bologna

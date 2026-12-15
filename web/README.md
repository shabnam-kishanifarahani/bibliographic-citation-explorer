# Browser implementation

The explorer is a static interface built on the source files of the original collaborative coursework project. It does not require SQLite or Blazegraph at runtime.

## Files

- `index.html`: alternate entry point; the main entry point is in the repository root. Both load the same scripts and stylesheet.
- `style.css`: shared layout, table styles, keyboard focus and responsive rules.
- `app.js`: metadata search, citation filters, record details, directed local networks and CSV export.
- `dataset.js`: generated snapshot; do not edit by hand.
- `build_data.py`: regenerates the snapshot from the original JSON and CSV files using the Python standard library.

From the repository root, run `python web/build_data.py` to regenerate the data. Open either HTML entry point in a modern browser or use the [online explorer](https://shabnam-kishanifarahani.github.io/bibliographic-citation-explorer/).

## Data and interpretation

The snapshot includes 10,708 bibliographic records and 13,146 citation records. Primary OMIDs link citation endpoints to metadata, while identifier aliases remain searchable. Two citation records have an unmatched endpoint. Counts and source self-citation flags describe this collection only. Year filters refer to recorded publication or citation creation dates; duration bounds apply only to whole-year `PnY` values. Each local graph shows up to six citation records in each direction. CSV exports cover the complete filtered set, with semicolon-separated list values and spreadsheet-safe escaping.

See the [main README](../README.md) for the architecture, validation instructions and attribution.

## Browser checks

From the repository root, install Playwright (`python -m pip install playwright`), install Chromium (`python -m playwright install chromium`), then run `python tests/browser_smoke.py`. The checks load both entry points and exercise search, pagination, sorting, filters, network selection, CSV export and responsive layout without accessing a database or network.

The interface requests IBM Plex Sans from Google Fonts; Arial and other system fonts are fallbacks. The font is optional and is excluded from the offline browser checks. The layout takes inspiration from OpenCitations, without using its branding or services.

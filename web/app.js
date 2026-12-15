'use strict';
const $ = id => document.getElementById(id);
const fmt = n => n.toLocaleString('en-US');
const { publications: pubs, citations: cites } = window.BIBLIOGRAPHIC_DATA;
const norm = v => String(v ?? '').toLocaleLowerCase();
const mainId = p => p[4].find(x => x.startsWith('omid:')) || p[4][0];
const byId = new Map(pubs.map(p => [mainId(p), p]));
const pubSearch = new Map(pubs.map(p => [mainId(p), [p[0], (p[1] || []).join(' '), p[3], p[4].join(' ')].map(norm)]));
const incoming = new Map(), outgoing = new Map();
for (const c of cites) {
    for (const [map, id] of [[outgoing, c[1]], [incoming, c[2]]]) {
        if (!map.has(id))
            map.set(id, []);
        map.get(id).push(c);
    }
}
const el = (tag, text, cls) => { const e = document.createElement(tag); if (text != null)
    e.textContent = text; if (cls)
    e.className = cls; return e; };
const title = id => byId.get(id)?.[0] || (byId.has(id) ? 'Untitled record' : 'Metadata unavailable');
const flag = (c, i) => norm(c[i]) === 'yes';
const year = s => /^\d{4}/.test(s || '') ? Number(s.slice(0, 4)) : null;
const span = s => /^P\d+Y$/.test(s || '') ? Number(s.slice(1, -1)) : null;
const authorCount = cites.filter(c => flag(c, 5)).length, journalCount = cites.filter(c => flag(c, 6)).length;
for (const [n, label, detail] of [[pubs.length, 'Bibliographic records', fmt(pubs.filter(p => p[0]).length) + ' with titles'], [cites.length, 'Citation records', fmt(cites.filter(c => byId.has(c[1]) && byId.has(c[2])).length) + ' linked at both ends'], [authorCount, 'Author self-citation flags', (100 * authorCount / cites.length).toFixed(2) + '% of citation records'], [journalCount, 'Journal self-citation flags', (100 * journalCount / cites.length).toFixed(2) + '% of citation records']]) {
    const m = el('div', null, 'metric');
    m.append(el('strong', fmt(n)), el('span', label), el('small', detail));
    $('metrics').append(m);
}
const counts = new Map();
for (const c of cites) {
    const y = year(c[3]);
    if (y !== null)
        counts.set(y, (counts.get(y) || 0) + 1);
}
const years = [...counts.keys()].sort((a, b) => a - b), max = Math.max(...counts.values());
for (let y = years[0]; y <= years.at(-1); y++) {
    const n = counts.get(y) || 0;
    const wrap = el('div', null, 'baritem'), b = el('button');
    b.style.height = `${100 * n / max}%`;
    b.title = `${y}: ${fmt(n)} citations`;
    b.setAttribute('aria-label', b.title);
    b.addEventListener('click', () => { reset(); setMode('citations'); $('from').value = y; $('to').value = y; apply(); $('resultcount').scrollIntoView({ block: 'center' }); });
    wrap.append(b, el('b', fmt(n)), el('span', y));
    $('trend').append(wrap);
}
$('coverage').textContent = `Metadata coverage: ${fmt(pubs.filter(p => p[0]).length)} records with titles · ${fmt(pubs.filter(p => p[1]?.length).length)} with authors · ${fmt(pubs.filter(p => p[2]).length)} with publication dates · ${fmt(pubs.filter(p => p[3]).length)} with venues. ${fmt(cites.filter(c => !byId.has(c[1]) || !byId.has(c[2])).length)} citation records have an unmatched endpoint.`;
let mode = 'publications', page = 0, results = [], selected = null;
const PAGE = 20;
// All filters are applied locally to the supplied source records.
const inputIds = ['search', 'field', 'from', 'to', 'self', 'direction', 'minspan', 'maxspan'];
function reset() { for (const id of ['search', 'from', 'to', 'minspan', 'maxspan'])
    $(id).value = ''; $('field').value = 'all'; $('self').value = 'all'; $('direction').value = 'either'; $('sort').value = 'titled'; apply(); }
function setMode(m) { mode = m; if (m === 'publications' && $('field').value === 'exact-endpoint')
    $('field').value = 'all'; $('exactfield').hidden = m !== 'citations'; $('pubtab').setAttribute('aria-pressed', String(m === 'publications')); $('citetab').setAttribute('aria-pressed', String(m === 'citations')); document.querySelectorAll('.citeonly').forEach(e => e.hidden = m !== 'citations'); $('searchlabel').textContent = m === 'citations' ? 'Search citation endpoints or OCI' : 'Title, author, venue or identifier'; $('filterhint').textContent = m === 'citations' ? 'Year refers to citation creation. Duration bounds apply to whole-year records only. Search also matches OCI and endpoint identifiers.' : 'Year refers to publication date. Records without a year are included only if both bounds are empty.'; apply(); }
function val(id) { const x = $(id).value; return x === '' ? null : Number(x); }
function within(x, a, b) { return a === null && b === null || x !== null && (a === null || x >= a) && (b === null || x <= b); }
function matches(id, q, f) { if (!q)
    return true; if (f === 'exact-endpoint')
    return norm(id) === q; const values = pubSearch.get(id) || ['', '', '', norm(id)]; if (f === 'all')
    return values.some(v => v.includes(q)); return values[['title', 'author', 'venue', 'id'].indexOf(f)].includes(q); }
function apply() {
    const q = norm($('search').value.trim()), f = $('field').value, a = val('from'), b = val('to'), lo = val('minspan'), hi = val('maxspan'), sf = $('self').value, d = $('direction').value;
    if (mode === 'publications') {
        results = pubs.filter(p => matches(mainId(p), q, f) && within(year(p[2]), a, b));
    }
    else {
        results = cites.filter(c => { const s = flag(c, 5), j = flag(c, 6), flagOK = ({ all: true, author: s, journal: j, either: s || j, both: s && j, neither: !s && !j })[sf]; const searchOK = !q || (f === 'exact-endpoint' ? ((d !== 'cited' && norm(c[1]) === q) || (d !== 'citing' && norm(c[2]) === q)) : false) || (f === 'all' && norm(c[0]).includes(q)) || (d !== 'cited' && matches(c[1], q, f)) || (d !== 'citing' && matches(c[2], q, f)); return flagOK && searchOK && within(year(c[3]), a, b) && within(span(c[4]), lo, hi); });
    }
    if (mode === 'publications') {
        const order = $('sort').value;
        const citationDifference = (a, b) => (incoming.get(mainId(b))?.length || 0) - (incoming.get(mainId(a))?.length || 0);
        if (order === 'cited')
            results.sort(citationDifference);
        if (order === 'titled')
            results.sort((a, b) => (Boolean(b[0]) - Boolean(a[0])) || citationDifference(a, b));
    }
    page = 0;
    render();
}
function recButton(id, label) { const b = el('button', label || title(id), 'recordlink'); b.addEventListener('click', () => select(id, true)); return b; }
function td(tr, content) { const cell = el('td'); if (content instanceof Node)
    cell.append(content);
else
    cell.textContent = content || '—'; tr.append(cell); return cell; }
function endpoint(c, id) { const box = el('div'); box.append(recButton(id), el('span', id, 'identifier')); return box; }
function render() {
    const isPub = mode === 'publications';
    $('sortlabel').hidden = !isPub;
    $('sortlabel').style.display = isPub ? 'flex' : 'none';
    $('tbody').closest('table').className = isPub ? 'publications' : 'citations';
    const headers = isPub ? ['Identifier', 'Publication date', 'Title / Venue', 'Authors', 'Cited by (local)', 'References (local)'] : ['Citing work →', 'Cited work', 'Creation date / OCI', 'Timespan', 'Self-citation flags'];
    const tr = el('tr');
    headers.forEach(h => { const cell = el('th', h); cell.scope = 'col'; tr.append(cell); });
    $('thead').replaceChildren(tr);
    $('tbody').replaceChildren();
    for (const row of results.slice(page * PAGE, (page + 1) * PAGE)) {
        const tr = el('tr');
        if (isPub) {
            const id = mainId(row), box = el('div');
            const idbox = el('div', id, 'identifier-cell');
            td(tr, idbox);
            td(tr, row[2] || '—');
            box.className = 'pubtitle-cell';
            box.append(recButton(id), el('div', row[3] || 'Venue unavailable', 'recordmeta'));
            td(tr, box);
            td(tr, el('div', (row[1] || []).join('; ') || '—', 'authors-cell'));
            td(tr, fmt(incoming.get(id)?.length || 0)).className = 'numeric';
            td(tr, fmt(outgoing.get(id)?.length || 0)).className = 'numeric';
            if (selected === id)
                tr.classList.add('selected-row');
        }
        else {
            td(tr, endpoint(row, row[1]));
            td(tr, endpoint(row, row[2]));
            const box = el('div', row[3] || '—');
            box.append(el('span', row[0], 'identifier'));
            td(tr, box);
            td(tr, row[4]);
            const flags = el('div');
            flags.append(el('span', `Author: ${row[5] || 'unknown'}`, 'flag'), el('span', `Journal: ${row[6] || 'unknown'}`, 'flag'));
            td(tr, flags);
        }
        $('tbody').append(tr);
    }
    if (!results.length) {
        const tr = el('tr');
        const cell = td(tr, 'No records match these filters.');
        cell.colSpan = isPub ? 6 : 5;
        $('tbody').append(tr);
    }
    $('resultcount').textContent = `${fmt(results.length)} ${isPub ? 'publication records' : 'citation records'}`;
    $('pageinfo').textContent = results.length ? `${fmt(page * PAGE + 1)}–${fmt(Math.min(results.length, (page + 1) * PAGE))} of ${fmt(results.length)}` : '0 results';
    $('prev').disabled = page === 0;
    $('next').disabled = (page + 1) * PAGE >= results.length;
    $('download').disabled = !results.length;
}
// Inspect a single record and its direct, directed citation relationships.
function select(id, scroll) {
    selected = id;
    $('network').hidden = false;
    render();
    $('closefocus').hidden = false;
    const p = byId.get(id), ins = incoming.get(id) || [], outs = outgoing.get(id) || [];
    $('networkhint').textContent = 'Arrows point from citing work to cited work. The diagram shows up to six citation records in each direction; counts refer to the full supplied dataset.';
    const card = el('div', null, 'focuscard');
    card.append(el('h3', title(id)), el('div', p ? `${(p[1] || []).join('; ') || 'Authors unavailable'} · ${p[2] || 'Date unavailable'} · ${p[3] || 'Venue unavailable'}` : 'No bibliographic record matches this identifier.'), el('div', p ? p[4].join(' · ') : id, 'identifier'), el('strong', `${fmt(ins.length)} incoming citations · ${fmt(outs.length)} outgoing references`));
    $('focus').replaceChildren(card);
    const ns = 'http://www.w3.org/2000/svg', svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '0 0 320 214');
    svg.setAttribute('class', 'graph');
    svg.setAttribute('role', 'group');
    svg.setAttribute('aria-label', 'Directed local citation graph; full labels below');
    const shape = (tag, attrs, text) => { const s = document.createElementNS(ns, tag); for (const [k, v] of Object.entries(attrs))
        s.setAttribute(k, v); if (text != null)
        s.textContent = text; return s; };
    const defs = shape('defs', {}), marker = shape('marker', { id: 'arrow', markerWidth: 6, markerHeight: 6, refX: 5, refY: 3, orient: 'auto' });
    marker.append(shape('path', { d: 'M0 0 L5 3 L0 6 Z', fill: '#87847a' }));
    defs.append(marker);
    svg.append(defs);
    for (const [arr, side] of [[ins.slice(0, 6), 'in'], [outs.slice(0, 6), 'out']]) {
        arr.forEach((c, i) => { const x = side === 'in' ? 43 : 277, y = arr.length === 1 ? 101 : 36 + i * 130 / Math.max(1, arr.length - 1), other = side === 'in' ? c[1] : c[2]; const coords = side === 'in' ? { x1: x + 7, y1: y, x2: 149, y2: 101 } : { x1: 171, y1: 101, x2: x - 7, y2: y }; svg.append(shape('line', { ...coords, 'marker-end': 'url(#arrow)' })); const n = shape('circle', { cx: x, cy: y, r: 6, class: side, tabindex: '0', role: 'button', 'aria-label': title(other) }); n.style.cursor = 'pointer'; n.append(shape('title', {}, title(other))); n.addEventListener('click', () => select(other, false)); n.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            select(other, false);
        } }); svg.append(n); });
    }
    svg.append(shape('circle', { cx: 160, cy: 101, r: 10, class: 'center' }), shape('text', { x: 160, y: 126, 'text-anchor': 'middle' }, 'Selected work'), shape('text', { x: 43, y: 19, 'text-anchor': 'middle' }, 'Citing works'), shape('text', { x: 277, y: 19, 'text-anchor': 'middle' }, 'References'), shape('text', { x: 43, y: 199, 'text-anchor': 'middle' }, fmt(ins.length) + ' total'), shape('text', { x: 277, y: 199, 'text-anchor': 'middle' }, fmt(outs.length) + ' total'));
    $('graph').replaceChildren(svg);
    const grid = el('div', null, 'neighborgrid');
    for (const [arr, dir] of [[ins, 'Incoming citations'], [outs, 'Outgoing references']]) {
        const col = el('div');
        col.append(el('h3', `${dir} (${fmt(arr.length)})`));
        const ul = el('ul');
        for (const c of arr.slice(0, 6)) {
            const other = dir === 'Incoming citations' ? c[1] : c[2], li = el('li');
            li.append(recButton(other), el('span', ` ${other} · ${c[3] || 'date unavailable'}`, 'identifier'));
            ul.append(li);
        }
        if (!arr.length)
            ul.append(el('li', 'No matching citation records in this dataset.'));
        col.append(ul);
        if (arr.length) {
            const more = el('button', `View all ${fmt(arr.length)} records`, 'secondary');
            more.addEventListener('click', () => { reset(); setMode('citations'); $('field').value = 'exact-endpoint'; $('search').value = id; $('direction').value = dir === 'Incoming citations' ? 'cited' : 'citing'; apply(); $('resultcount').scrollIntoView({ block: 'center' }); });
            col.append(more);
        }
        grid.append(col);
    }
    $('neighborlist').replaceChildren(grid);
    if (scroll) {
        $('network').scrollIntoView({ block: 'start' });
        $('network').focus({ preventScroll: true });
    }
}
$('closefocus').addEventListener('click', () => { selected = null; $('network').hidden = true; render(); $('resultcount').focus({ preventScroll: true }); $('closefocus').hidden = true; $('networkhint').textContent = 'Select a record to inspect its citation relationships.'; for (const id of ['focus', 'graph', 'neighborlist'])
    $(id).replaceChildren(); });
$('pubtab').addEventListener('click', () => setMode('publications'));
$('citetab').addEventListener('click', () => setMode('citations'));
$('reset').addEventListener('click', reset);
$('prev').addEventListener('click', () => { if (page > 0) {
    page--;
    render();
} });
$('next').addEventListener('click', () => { if ((page + 1) * PAGE < results.length) {
    page++;
    render();
} });
for (const id of inputIds)
    $(id).addEventListener('input', apply);
function quote(x) { let s = Array.isArray(x) ? x.join('; ') : String(x ?? ''); if (/^[\s]*[=+\-@]|^[\t\r\n]/.test(s))
    s = "'" + s; return '"' + s.replaceAll('"', '""') + '"'; }
$('download').addEventListener('click', () => { const fields = mode === 'publications' ? window.BIBLIOGRAPHIC_DATA.publicationFields : window.BIBLIOGRAPHIC_DATA.citationFields; const lines = [fields, ...results].map(r => r.map(quote).join(',')).join('\r\n'); const blob = new Blob(['\ufeff', lines], { type: 'text/csv;charset=utf-8' }), url = URL.createObjectURL(blob), a = el('a'); a.href = url; a.download = mode + '-filtered.csv'; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000); });
setMode('publications');
$('sort').addEventListener('change', apply);
$('searchsubmit').addEventListener('click', () => { apply(); $('resultcount').scrollIntoView({ block: 'nearest' }); });
$('search').addEventListener('keydown', e => { if (e.key === 'Enter')
    $('searchsubmit').click(); });

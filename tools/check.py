#!/usr/bin/env python3
"""Check the data files and every internal link. Run from the repo root: python3 tools/check.py
Needs PyYAML (pip install pyyaml). Prints problems and exits 1 if there are any."""
import glob, re, sys, yaml

bad = []
load = lambda n: yaml.safe_load(open(f'_data/{n}.yml', encoding='utf-8'))
data = {n: load(n) for n in ('people', 'places', 'items', 'mysteries', 'jobs', 'band')}
sessions = load('sessions')
home = {'people': '/npcs/', 'items': '/items/', 'mysteries': '/mysteries/', 'places': '/places/',
        'jobs': '/jobs/', 'band': '/band/'}

targets = {'/', '/coppervane/#what-everyone-in-town-already-knows'}
for f in glob.glob('*/index.md') + ['index.md']:
    t = open(f, encoding='utf-8').read()
    page = re.search(r'^permalink: (\S+)', t, re.M)[1]
    targets.add(page)
    targets |= {f'{page}#{i}' for i in re.findall(r'\bid="([\w-]+)"', t)}
for kind, entries in data.items():
    ids = [e['id'] for e in entries]
    bad += [f'{kind}: id "{i}" is used twice' for i in {i for i in ids if ids.count(i) > 1}]
    for e in entries:
        for field in ('id', 'name', 'text'):
            if not e.get(field): bad.append(f'{kind}/{e.get("id")}: no {field}')
        if e.get('holder') and e['holder'] not in {b['id'] for b in data['band']}: bad.append(f'{kind}/{e["id"]}: no one called "{e["holder"]}" in band.yml')
        for n in e.get('sessions', []):
            if n > len(sessions): bad.append(f'{kind}/{e["id"]}: there is no session {n}')
        targets.add(('/coppervane/' if e.get('area') == 'coppervane' else home[kind]) + '#' + e['id'])
targets.add('/band-life/#the-reputation-ladder')
for i, s in enumerate(sessions, 1):
    if s['number'] != i: bad.append(f'sessions: expected session {i}, found {s["number"]}')
    targets.add(f'/sessions/#session-{s["number"]}')
    if not s.get('happened'): bad.append(f'session {i}: no "happened" list')
    for kind in data:
        for x in s.get(kind, []):
            if x not in {e['id'] for e in data[kind]}: bad.append(f'session {i}: {kind} has no id "{x}"')

extra = load('timeline')
for d in extra['days']:
    for n in d['sessions']:
        if n > len(sessions): bad.append(f'timeline, {d["month"]} {d["day"]}: there is no session {n}')
told = {n for d in extra['days'] for n in d['sessions']}
bad += [f'timeline: session {s["number"]} is missing' for s in sessions if s['number'] not in told]

links = 0
for f in glob.glob('_data/*.yml') + glob.glob('*/index.md') + ['index.md']:
    t = open(f, encoding='utf-8').read()
    t = re.sub(r'^\s*#.*$', '', t, flags=re.M) if f.endswith('.yml') else t
    for u in re.findall(r'\]\((/[^)]*)\)', t) + re.findall(r'to: "(/[^"]*)"', t) + re.findall(r"'(/[^']*)' \| relative_url", t):
        if u.startswith('/assets/'): continue
        links += 1
        if u not in targets: bad.append(f'{f}: broken link {u}')
print('\n'.join(bad) or f'OK: {len(sessions)} sessions, {sum(map(len, data.values()))} entries, {links} links')
sys.exit(bool(bad))

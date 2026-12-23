#!/usr/bin/env python3
"""Checks a reel's data for mistakes that are easy to miss by eye (run before every render).

Usage (project root): python3 -I scripts/qa_check.py src/data/<slug>.json

SHORT    a caption cue shorter than 6 frames: it flashes and reads as missing. Re-time it from the audio.
PAN      a zoom inside one continuous take that also moves the frame sideways: use the same `center` on both pieces.
MISSING  a cut whose file is not in public/media.
LOW      captions so low that the platform's own text and buttons cover them (y > 1700).
LEVEL    a cut without its volume gain: run normalize_cuts.py.
LONG     a transition longer than the cut it leads into.
Exit code 1 if there is any problem.
"""
import json, os, sys

d = json.load(open(sys.argv[1]))
cuts, caps, style = d['cuts'], d.get('captions', []), d.get('style', {})
bad = []

for c in caps:
    if c['to'] - c['from'] < 6:
        bad.append(f"SHORT    cue at {c['from']} '{c['text']}' lasts {c['to'] - c['from']} frames")


def shown_center(c):  # Reel.tsx clamps the center to avoid black edges
    z = c['zoom']
    return tuple(round(min(max(v, 0.5 / z), 1 - 0.5 / z), 3) for v in c['center'])


for a, b in zip(cuts, cuts[1:]):
    continuous = a['src'] == b['src'] and abs(a['srcIn'] + a['dur'] - b['srcIn']) <= 1
    if continuous and abs(a['zoom'] - b['zoom']) > 0.01 and shown_center(a) != shown_center(b):
        bad.append(f"PAN      cuts at {a['from']} and {b['from']}: {shown_center(a)} -> {shown_center(b)}")

for s in sorted({c['src'] for c in cuts}):
    if not os.path.exists(os.path.join('public', s)):
        bad.append(f"MISSING  {s}")
for c in cuts:
    if 'gainDb' not in c:
        bad.append(f"LEVEL    cut at {c['from']} has no gainDb")
    if c.get('transition') and c['transition']['frames'] > c['dur']:
        bad.append(f"LONG     transition into the cut at {c['from']}")

bottom = style.get('top', 1400) + 2 * 1.2 * style.get('size', 54) + 20
if caps and bottom > 1700:
    bad.append(f"LOW      a 2-line caption ends at y {bottom:.0f}")

print('\n'.join(bad + [f'{len(bad)} problem(s)']) if bad else 'qa OK')
sys.exit(1 if bad else 0)

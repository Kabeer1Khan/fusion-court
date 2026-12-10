"""Extracts per-seat data from the merged-mesh stadium GLB.
Usage: python3 tools/extract_seats.py <input.glb> <out_dir>
Outputs seats.json + sections.json (world coords, Y-up, same units as the GLB)."""
import sys, json, math, random
import numpy as np, trimesh
from sklearn.cluster import DBSCAN

src, out = sys.argv[1], sys.argv[2]
sc = trimesh.load(src, force='scene')
V, F, off = [], [], 0
for node in sc.graph.nodes_geometry:
    if not node.startswith('Object_'): continue
    n = int(node.split('_')[1])
    if 18 <= n <= 41:                      # the 24 merged seat meshes
        T, gn = sc.graph[node]; g = sc.geometry[gn].copy(); g.apply_transform(T)
        V.append(g.vertices); F.append(g.faces + off); off += len(g.vertices)
M = trimesh.Trimesh(np.vstack(V), np.vstack(F), process=False); M.merge_vertices(digits_vertex=3)
parts = M.split(only_watertight=False)
back = np.array([p.bounds.mean(0) for p in parts if len(p.faces) == 44])
base_b = [p for p in parts if len(p.faces) == 20]
base = np.array([p.bounds.mean(0) for p in base_b]); base_min_y = np.array([p.bounds[0][1] for p in base_b])

# pair every cushion with its backrest (nearest in XZ) -> facing direction
pairs = []
for i, b in enumerate(base):
    d = np.hypot(back[:, 0] - b[0], back[:, 2] - b[2]); j = int(d.argmin())
    v = np.array([b[0] - back[j][0], b[2] - back[j][2]])      # back -> cushion = facing
    pairs.append((i, j, v))
face = []
for i, j, v in pairs:
    ax = np.array([np.sign(v[0]), 0]) if abs(v[0]) > abs(v[1]) else np.array([0, np.sign(v[1])])
    face.append(ax)
face = np.array(face)
back_off = float(np.median([np.hypot(*v) for _, _, v in pairs]))
back_dy = float(np.median([back[j][1] - base[i][1] for i, j, _ in pairs]))
ry = np.array([math.atan2(f[0], f[1]) for f in face])        # seat model faces +Z at ry=0

# sections via clustering
lab = DBSCAN(eps=1.6, min_samples=3).fit_predict(base[:, [0, 2]])
groups = {l: np.where(lab == l)[0] for l in sorted(set(lab))}
main = {l: ix for l, ix in groups.items() if len(ix) > 20}
court = {l: ix for l, ix in groups.items() if len(ix) <= 20}
# order main sections clockwise (top view: +x right, -z up) starting at the north-west
def ang(ix):
    cx, cz = base[ix][:, 0].mean(), base[ix][:, 2].mean()
    return (math.degrees(math.atan2(cx, -cz)) + 360 - 1e-6 + 40) % 360   # start just left of north-west
order = sorted(main, key=lambda l: ang(main[l]))
sections, seats = [], []
random.seed(7)
def price(sec_kind, row, rows):
    p = 130 - (row - 1) * (80 / max(rows - 1, 1))
    return int(round(p * {'corner': .85, 'end': .9, 'side': 1.0, 'center': 1.2}[sec_kind] / 5) * 5)

def add_section(sid, label, ix, kind):
    P = base[ix]; raw = P[:, 1]; srt = np.sort(raw); cuts = np.where(np.diff(srt) > 0.4)[0]
    centers = [g.mean() for g in np.split(srt, cuts + 1)]
    ys = np.array([int(np.argmin([abs(v - c) for c in centers])) for v in raw]); levels = list(range(len(centers)))
    f = face[ix].mean(0); f = f / (np.linalg.norm(f) + 1e-9)
    lat = np.array([-f[1], f[0]])
    for k, i in enumerate(ix):
        row = int(ys[k]) + 1
        s = dict(row=row, lat=float(P[k][0] * lat[0] + P[k][2] * lat[1]), i=int(i))
        seats.append((sid, s))
    return P, f, lat, levels

sec_meta = {}
for n, l in enumerate(order, 1):
    ix = main[l]; sid = f'C{n:02d}'
    cx, cz = base[ix][:, 0].mean(), base[ix][:, 2].mean()
    kind = 'end' if abs(cz) < 8 else ('center' if abs(cx) < 12 else ('corner' if abs(cx) > 34 else 'side'))
    P, f, lat, levels = add_section(sid, f'Column {n}', ix, kind)
    sec_meta[sid] = dict(label=f'Column {n}', kind=kind, ix=ix, P=P, f=f, lat=lat, rows=len(levels), premium=False)
for side, name in ((-1, 'A'), (1, 'B')):
    ix = np.concatenate([court[l] for l in court if np.sign(base[court[l]][:, 2].mean()) == side])
    sid = f'CT{name}'
    P, f, lat, levels = add_section(sid, f'Courtside {name}', ix, 'court')
    sec_meta[sid] = dict(label=f'Courtside {name}', kind='court', ix=ix, P=P, f=f, lat=lat, rows=1, premium=True)

# build seat records
seat_out, per_sec_seats = [], {sid: [] for sid in sec_meta}
for sid, s in seats: per_sec_seats[sid].append(s)
for sid, lst in per_sec_seats.items():
    m = sec_meta[sid]
    for row in sorted(set(s['row'] for s in lst)):
        rs = sorted([s for s in lst if s['row'] == row], key=lambda s: s['lat'])
        for num, s in enumerate(rs, 1):
            i = s['i']; b = base[i]
            pr = 450 if m['premium'] else price(m['kind'], row, m['rows'])
            seat_out.append(dict(id=f'{sid}-R{row:02d}-S{num:02d}', section=sid, row=row, num=num,
                x=round(float(b[0]), 3), y=round(float(base_min_y[i]), 3), z=round(float(b[2]), 3),
                ry=round(float(ry[i]), 4), price=pr,
                status='booked' if random.random() < .28 else 'available'))
# section records (camera + glass-window helpers)
for sid, m in sec_meta.items():
    P, f, lat = m['P'], m['f'], m['lat']
    cx, cy, cz = P[:, 0].mean(), P[:, 1].mean(), P[:, 2].mean()
    w = float(np.ptp(P[:, 0] * lat[0] + P[:, 2] * lat[1])); h = float(np.ptp(P[:, 1]))
    dist = max(w * .75, h * 1.25) + 4
    sections.append(dict(id=sid, label=m['label'], kind=m['kind'], premium=m['premium'], seats=int(len(m['ix'])),
        rows=m['rows'], center=[round(cx, 2), round(cy, 2), round(cz, 2)], facing=[round(float(f[0]), 3), round(float(f[1]), 3)],
        width=round(w + 1.1, 2), height=round(h + 1.2, 2),
        bbox=dict(min=[round(float(P[:, 0].min()), 2), round(float(P[:, 1].min()), 2), round(float(P[:, 2].min()), 2)],
                  max=[round(float(P[:, 0].max()), 2), round(float(P[:, 1].max()), 2), round(float(P[:, 2].max()), 2)]),
        camera=dict(position=[round(cx + f[0] * dist, 2), round(max(2.6, cy * .45), 2), round(cz + f[1] * dist, 2)],
                    target=[round(cx, 2), round(cy, 2), round(cz, 2)])))
meta = dict(currency='USD', note='mock data - replace price/status with backend later', units='GLB units (~0.5 m)',
    seat=dict(width=1.1, depth=1.1, cushionThickness=0.27, backHeight=round(back_dy * 2, 2), backThickness=0.37,
              backOffset=round(back_off, 2), facing='model faces +Z at ry=0'),
    totals=dict(seats=len(seat_out), sections=len(sections)))
json.dump(dict(meta=meta, seats=seat_out), open(f'{out}/seats.json', 'w'), separators=(',', ':'))
json.dump(dict(meta=meta, sections=sections), open(f'{out}/sections.json', 'w'), indent=1)
print('seats', len(seat_out), 'sections', len(sections), 'back_off', back_off, 'back_dy', back_dy)
for s in sections: print(s['id'], s['label'], s['kind'], s['seats'], 'rows', s['rows'], 'facing', s['facing'], 'cam', s['camera']['position'])
# sanity: facing should point towards the court centre
bad = sum(1 for s in seat_out if (-s['x'] * math.sin(s['ry']) - s['z'] * math.cos(s['ry'])) < 0)
print('seats facing away from centre:', bad)

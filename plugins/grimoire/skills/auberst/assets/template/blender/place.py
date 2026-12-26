"""Puts finished objects of ende into a garden, a street or a hillside, for the light in Blender and for the page. No thing is drawn here, only placed.
  from place import *
  post = load('things/log-fence')['post-1'][0]                 # a part of the object, in metres, y up; load(folder) gives part -> shapes
  lamp = put(cut(iron, 'few'), yaw(1.2), [x, y + 1.248, z])     # stands on the MEASURED top of the post, not on a guessed height
  save = join([lamp, ...])                                      # one mesh of many places
'full' = every triangle, 'few' = the lighter version for things farther away. P points, N normals, C colour (linear), U place on the surface photo, L place inside the object, F triangles."""
import json, os, struct
import numpy as np
def load(folder):
    with open(os.path.join(folder, 'baked', 'object.bin'), 'rb') as f: b = f.read()
    n = struct.unpack('<I', b[:4])[0]; d = json.loads(b[4:4 + n]); at = lambda T, r: np.frombuffer(b, T, r[1] // np.dtype(T).itemsize, 4 + n + r[0]); out = {}
    for m in d['meshes']:
        k = m['count']; P = np.array(m['lo']) + at(np.uint16, m['position']).reshape(k, 3) / 65535. * np.array(m['span']); N = at(np.int8, m['normal']).reshape(k, 4)[:, :3] / 127.; C = (at(np.uint8, m['color']).reshape(k, 4)[:, :3] / 255.) ** 2 * m['bright']
        U = np.zeros((k, 2)) if not m.get('uv') else np.array(m['uvLo']) + at(np.uint16, m['uv']).reshape(k, 2) / 65535. * np.array(m['uvSpan']); W = np.uint32 if k > 65535 else np.uint16; full = at(W, m['index']).astype(int).reshape(-1, 3)
        out.setdefault(m['where'], []).append(dict(P=P / 100, N=N, C=C, U=U, full=full, few=at(W, m['few']).astype(int).reshape(-1, 3) if m.get('few') else full, mat=m['material']))
    return out
def cut(o, k='full'): u, i = np.unique(o[k], return_inverse=True); return {**{q: o[q][u] for q in 'PNCU'}, 'F': i.reshape(-1, 3)}
def put(o, M, at): N = o['N'] @ np.linalg.inv(M); return {**o, 'P': o['P'] @ M.T + np.asarray(at, float), 'N': N / np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-6), 'L': o['P']}
def join(L): k = np.cumsum([0] + [len(o['P']) for o in L]); return {**{q: np.concatenate([o[q] for o in L]) for q in 'PNCUL'}, 'F': np.concatenate([o['F'] + a for o, a in zip(L, k)])}
def axes(up, spin=0.):  # turns a thing so that its y points along up: a rail along its line, a stone lying on a slope
    y = np.array(up, float); y /= np.linalg.norm(y); x = np.cross(y, [0, 0, 1]) if abs(y[2]) < .9 else np.cross(y, [1, 0, 0]); x /= np.linalg.norm(x); z = np.cross(x, y); c, s = np.cos(spin), np.sin(spin); return np.stack([x * c - z * s, y, x * s + z * c], 1)
def yaw(a): return np.array([[np.cos(a), 0, np.sin(a)], [0, 1, 0], [-np.sin(a), 0, np.cos(a)]])

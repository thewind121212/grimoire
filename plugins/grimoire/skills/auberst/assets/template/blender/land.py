"""Numbers for a landscape: heights, roads, level places, what stands where. Used by far_plan.py and far.py; needs numpy only.
Metres; x to the right, y up, z towards the viewer's side of the page (the axes of plan.json, divided by 100)."""
import math
import numpy as np
S = lambda t: (lambda q: q * q * (3 - 2 * q))(np.clip(t, 0, 1))  # 0..1 with soft ends
_T = np.random.RandomState(7).rand(256, 256)
def noise(x, y):
    i, j = np.floor(x).astype(int), np.floor(y).astype(int); a, b = S(x - i), S(y - j); g = lambda p, q: _T[p & 255, q & 255]
    return (g(i, j) * (1 - a) + g(i + 1, j) * a) * (1 - b) + (g(i, j + 1) * (1 - a) + g(i + 1, j + 1) * a) * b
def fbm(x, y, n=5):  # 0..1, middle near .5
    s, k, t = 0, .5, 0
    for o in range(n): s = s + k * noise(x + 17.3 * o, y + 9.1 * o); t += k; k *= .5; x = x * 2.03; y = y * 2.03
    return s / t
ridge = lambda x, y, n=5: 1 - np.abs(2 * fbm(x, y, n) - 1)  # mountains with ribs: ridge(x / 1900, z / 1900) ** 2.2 * 620
def curve(p):  # a smooth line through a few points
    p = np.array(p, float); q = np.concatenate([[2 * p[0] - p[1]], p, [2 * p[-1] - p[-2]]]); t = np.arange(0, 1, .1)[:, None]
    return np.concatenate([.5 * (2 * q[i] + (q[i + 1] - q[i - 1]) * t + (2 * q[i - 1] - 5 * q[i] + 4 * q[i + 1] - q[i + 2]) * t ** 2 + (3 * q[i] - q[i - 1] - 3 * q[i + 1] + q[i + 2]) * t ** 3) for i in range(1, len(q) - 2)] + [p[-1:]])
class Roads:  # Roads([(points, half width), ...]); call it with x, z: metres to the nearest edge, negative on the road
    def __init__(s, lines): s.lines = [(curve(p), w) for p, w in lines]
    def __call__(s, x, z):
        x, z = np.asarray(x, float), np.asarray(z, float); d = np.full(x.shape, 1e9)
        for L, w in s.lines:
            box = (x > L[:, 0].min() - 40) & (x < L[:, 0].max() + 40) & (z > L[:, 1].min() - 40) & (z < L[:, 1].max() + 40)
            if not box.any(): continue
            X, Z = x[box], z[box]; e = np.full(X.shape, 1e9)
            for a, b in zip(L[:-1], L[1:]): u = b - a; t = np.clip(((X - a[0]) * u[0] + (Z - a[1]) * u[1]) / max(u @ u, 1e-9), 0, 1); e = np.minimum(e, np.hypot(X - a[0] - t * u[0], Z - a[1] - t * u[1]))
            d[box] = np.minimum(d[box], e - w)
        return d
    def beside(s, step, away, rand):  # places along the roads: x, z, turn (front to the road)
        for L, w in s.lines:
            seg = np.hypot(*np.diff(L, axis=0).T); at = np.concatenate([[0], np.cumsum(seg)]); q = step / 2
            while q < at[-1] - step / 3:
                i = int(np.searchsorted(at, q)) - 1; d = (L[i + 1] - L[i]) / seg[i]; n = np.array([-d[1], d[0]]) * (1 if rand.rand() < .5 else -1); x, z = L[i] + d * (q - at[i]) + n * (w + rand.uniform(*away)); yield x, z, math.atan2(-n[0], -n[1]) + rand.uniform(-.12, .12); q += step * rand.uniform(.6, 1.3)
class Land:
    def __init__(s, height, eye, sizes, seed=29): s.raw, s.eye, s.size, s.R, s.pads, s.places, s.taken = height, eye, sizes, np.random.RandomState(seed), [], {}, []
    def names(s, n): return [k for k in s.size if k == n or k.startswith(n + '/')] or (_ for _ in ()).throw(SystemExit(f'"{n}" is not in THINGS; there are: ' + ', '.join(s.size)))  # 'far-house' = any of the set, 'far-house/house-2' = this one
    def ground(s, x, z, soft=5.):  # the land with its level places
        x, z = np.asarray(x, float), np.asarray(z, float); h = np.array(s.raw(x, z), float)
        for px, pz, w, l, t, y in s.pads:
            m = np.hypot(x - px, z - pz) < math.hypot(w, l) + soft
            if m.any(): u, v = s._in(x[m], z[m], px, pz, t); d = np.hypot(np.maximum(np.abs(u) - w, 0), np.maximum(np.abs(v) - l, 0)); k = S(1 - d / soft); h[m] = h[m] * (1 - k) + y * k
        return h
    def _in(s, x, z, px, pz, t): dx, dz = x - px, z - pz; return dx * math.cos(t) - dz * math.sin(t), dx * math.sin(t) + dz * math.cos(t)
    def inside(s, x, z):  # metres to the nearest building or garden, negative within: nothing grows in a living room
        x, z = np.asarray(x, float), np.asarray(z, float); d = np.full(x.shape, 1e9)
        for px, pz, w, l, t, _ in s.pads:
            m = np.hypot(x - px, z - pz) < 60
            if m.any(): u, v = (np.abs(q) - r for q, r in zip(s._in(x[m], z[m], px, pz, t), (w, l))); d[m] = np.minimum(d[m], np.where((u < 0) & (v < 0), np.maximum(u, v), np.hypot(np.maximum(u, 0), np.maximum(v, 0))))
        return d
    def free(s, x, z, r): return all(math.hypot(x - a, z - b) > r + c for a, b, c in s.taken)
    def level(s, x, z, w, l, t):  # flat ground w x l metres; gives its height
        q = np.array([[a * w / 2, b * l / 2] for a in (-1, 0, 1) for b in (-1, 0, 1)]); y = float(s.raw(x + q[:, 0] * math.cos(t) + q[:, 1] * math.sin(t), z - q[:, 0] * math.sin(t) + q[:, 1] * math.cos(t)).mean()); s.pads.append((x, z, w / 2, l / 2, t, y)); s.taken.append((x, z, math.hypot(w, l) / 2)); return y
    def put(s, n, x, y, z, turn=0., size=1., lean=0.): s.places.setdefault(n, []).append((x, y, z, turn, size, lean))
    def stand(s, n, x, z, turn, room=1.5, sink=.05, size=1.):  # one building on ground made level for it; False when the place is taken. Which one of a set: chance, but never the same twice running
        L = [k for k in s.names(n) if k != getattr(s, 'last', None)] or s.names(n); k = L[s.R.randint(len(L))]; w, _, l = (v * size for v in s.size[k])
        if not s.free(x, z, math.hypot(w, l) / 2 + room): return False
        s.last = k; s.put(k, x, s.level(x, z, w + room, l + room, turn) - sink, z, turn, size); return True
    def ring(s, r0, r1, step, a0=0., a1=2 * math.pi):  # points about step metres apart, r0..r1 metres from the eye; angle 0 = to the right, pi / 2 = towards +z
        n = int((a1 - a0) / 2 * (r1 ** 2 - r0 ** 2) / step ** 2); r = np.sqrt(s.R.uniform(r0 ** 2, r1 ** 2, n)); a = s.R.uniform(a0, a1, n); return s.eye[0] + r * np.cos(a), s.eye[2] + r * np.sin(a)
    def scatter(s, names, x, z, keep=None, size=(.7, 1.1), sink=.05, lean=.05):  # many things on the ground, every one turned, sized and leaning differently. keep: chance or yes/no for every point
        N = [k for n in ([names] if isinstance(names, str) else names) for k in s.names(n)]
        if keep is not None: m = s.R.rand(len(x)) < np.asarray(keep, float); x, z = x[m], z[m]
        if not len(x): return 0
        # the side of the land that turns away is see-through in the picture (far.py), so nothing may stand there
        e = .5; h = s.ground(x, z); nx, nz = (h - s.ground(x + e, z)) / e, (h - s.ground(x, z + e)) / e; m = (nx * (s.eye[0] - x) + s.eye[1] - h + nz * (s.eye[2] - z) > 0) | (np.hypot(x - s.eye[0], z - s.eye[2]) > 90); x, z, y = x[m], z[m], h[m] - sink; k = s.R.randint(0, len(N), len(x)); a = np.stack([x, y, z, s.R.uniform(0, 2 * math.pi, len(x)), s.R.uniform(*size, len(x)), s.R.uniform(-lean, lean, len(x))], 1)
        for i, n in enumerate(N): s.places.setdefault(n, []).extend(a[k == i].tolist())
        return len(x)

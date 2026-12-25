"""Real shape for the pieces of a room: rounded edges that catch light, gaps that hold shade, profiles, openings cut out.
  blender -b --factory-startup -P blender/shape.py -- parts.json out.json
parts.json (cm, y up):  { "wood": [ { "box": [x, y, z, wide, high, deep], "bevel": 0.3, "turn": 0, "cut": [[x, y, z, w, h, d]] },
                                    { "sweep": [[0,0],[1.8,0],[1.8,7],[1.2,8],[0,8]], "along": [[x,y,z],[x,y,z]], "closed": false, "bevel": 0.1 } ] }
  "fine": 20 (the default, 0 = off): long boards get points every 20 cm, because a thing knows its light only at its points; with points at the two ends alone, a board whose ends lie hidden turns black all along
  box: middle of its foot, like the boxes of plan.json. sweep: a profile [out, up] pushed along a line on the floor plan (skirting, casing, cornice); out is to the left of the way.
out.json:  { "wood": { position, normal, uv, index } }, uv in cm with the grain (v) along the longest side: ready for THREE.BufferGeometry and src/layers.js
"""
import bpy, bmesh, json, math, sys
from mathutils import Matrix, Vector
SRC, OUT = sys.argv[sys.argv.index('--') + 1:][:2]; bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
up = lambda x, y, z: Vector((x, -z, y))                                     # y up -> z up
def block(b, grow=0):
    x, y, z, w, h, d = b; m = bmesh.new(); bmesh.ops.create_cube(m, size=1); bmesh.ops.scale(m, vec=(w + grow, d + grow, h + grow), verts=m.verts); bmesh.ops.translate(m, vec=up(x, y + h / 2, z), verts=m.verts); return m
def sweep(p, way, closed):
    m = bmesh.new(); W = [up(*q) for q in way]; n = len(W); rings = []
    for i, q in enumerate(W):
        a = (q - W[i - 1]).normalized() if i or closed else None; b = (W[(i + 1) % n] - q).normalized() if i + 1 < n or closed else None; a, b = a or b, b or a
        L, R = Vector((-a.y, a.x, 0)), Vector((-b.y, b.x, 0)); s = L + R; s = s / max(.2, s.dot(L)) if s.length > 1e-6 else L       # mitred corner
        rings.append([m.verts.new(q + s * o + Vector((0, 0, u))) for o, u in p])
    k = len(p)
    for i in range(n if closed else n - 1):
        A, B = rings[i], rings[(i + 1) % n]
        for j in range(k): m.faces.new((A[j], B[j], B[(j + 1) % k], A[(j + 1) % k]))
    if not closed: m.faces.new(rings[0]); m.faces.new(rings[-1][::-1])
    bmesh.ops.recalc_face_normals(m, faces=m.faces); return m
def along(m, step):                                                          # cut across, every so many cm; nothing changes in the shape
    for k in range(3):
        lo, hi = min(v.co[k] for v in m.verts), max(v.co[k] for v in m.verts); n = int((hi - lo) // step) + 1
        for i in range(1, n): bmesh.ops.bisect_plane(m, geom=[*m.verts, *m.edges, *m.faces], plane_co=[lo + (hi - lo) * i / n if j == k else 0 for j in range(3)], plane_no=[float(j == k) for j in range(3)])
    return m
def thing(m, name): me = bpy.data.meshes.new(name); m.to_mesh(me); m.free(); o = bpy.data.objects.new(name, me); sc.collection.objects.link(o); return o
res = {}
for mat, parts in json.load(open(SRC)).items():
    P, N, T, I = [], [], [], []
    for q in parts:
        m = block(q['box']) if 'box' in q else sweep(q['sweep'], q['along'], q.get('closed', False)); o = thing(m, 'part'); away = []
        for c in q.get('cut', []): t = thing(block(c), 'hole'); away.append(t); b = o.modifiers.new('cut', 'BOOLEAN'); b.object, b.operation, b.solver = t, 'DIFFERENCE', 'EXACT'
        m = bmesh.new(); m.from_mesh(o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh()); o.modifiers.clear(); m = along(m, q.get('fine', 20)) if q.get('fine', 20) else m; m.to_mesh(o.data); m.free()   # openings first: cutting them out joins the points again
        if q.get('bevel', .2) > 0: b = o.modifiers.new('edge', 'BEVEL'); b.width, b.segments, b.limit_method, b.angle_limit, b.harden_normals = q.get('bevel', .2), q.get('segments', 2), 'ANGLE', math.radians(35), False
        w = o.modifiers.new('even', 'WEIGHTED_NORMAL'); w.keep_sharp = False; w.weight = 80
        for f in o.data.polygons: f.use_smooth = True
        dg = bpy.context.evaluated_depsgraph_get(); ev = o.evaluated_get(dg); me = ev.to_mesh(); me.calc_loop_triangles(); R = Matrix.Identity(3); mid = Vector((0, 0, 0))
        if q.get('turn') and 'box' in q: R = Matrix.Rotation(math.radians(q['turn']), 3, 'Z'); mid = up(q['box'][0], 0, q['box'][2])
        S = [max(v.co[k] for v in me.vertices) - min(v.co[k] for v in me.vertices) for k in range(3)]; g = S.index(max(S)); seen = {}
        for t in me.loop_triangles:
            fn = t.normal; ax = max(range(3), key=lambda k: abs(fn[k])); free = [k for k in range(3) if k != ax]; v = g if g in free else free[1]; u = free[0] if free[1] == v else free[1]
            for l, vi in zip(t.loops, t.vertices):
                c, n = me.vertices[vi].co, me.corner_normals[l].vector; key = (vi, ax, round(n.x, 3), round(n.y, 3), round(n.z, 3))
                if key not in seen: seen[key] = len(P) // 3; C, M = R @ (c - mid) + mid, R @ n; P += [round(C.x, 3), round(C.z, 3), round(-C.y, 3)]; N += [round(M.x, 4), round(M.z, 4), round(-M.y, 4)]; T += [round(c[u], 2), round(c[v], 2)]
                I.append(seen[key])
        ev.to_mesh_clear()
        for x in (o, *away): bpy.data.objects.remove(x)
    res[mat] = dict(position=P, normal=N, uv=T, index=I); print(f'{mat}: {len(parts)} parts, {len(I) // 3} triangles')
json.dump(res, open(OUT, 'w'), separators=(',', ':'))

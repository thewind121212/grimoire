"""The far view: objects of ende stand in a landscape of their own, and the page gets a picture of it. Started by far.mjs; what stands where is in far_plan.py.
Three things make it clean: the mist is worked out in the materials, where the ray lands, so no edge has a light rim; the picture is sharp only in a band of 24 degrees up and down and coarse above and below; land that turns its back to the eye lets the camera through, so somebody at the fence looks down into the valley and not at the underside of the hill."""
import bpy, json, math, os, struct, sys, time, mathutils, numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); HOME = os.path.dirname(HERE); sys.path.insert(0, HERE); sys.dont_write_bytecode = True
import place; import far_plan as F
from land import Land
A = sys.argv[sys.argv.index('--') + 1:]; T0 = time.time(); say = lambda *a: print('##', *a, round(time.time() - T0), 's', flush=True); V = lambda x, y, z: (float(x), float(-z), float(y))
SUN = np.array(F.SUN) / np.linalg.norm(F.SUN); OUT = HOME + '/far'
LIGHTS = {'window': (16., .92, (1, .43, .12, 1)), 'lamp': (70., .55, (1, .52, .19, 1)), 'film': (.13, .55, (1, .50, .20, 1))}  # materials of ende with these names shine in the evening: strength, how many of them are on, colour
lin = lambda c: tuple(((v / 255 + .055) / 1.055) ** 2.4 if v > 10 else v / 255 / 12.92 for v in ((c >> 16) & 255, (c >> 8) & 255, c & 255))
def nodes(tree):  # short words for making materials
    N, L = tree.nodes, tree.links
    def feed(s, v):
        if v is None: return
        if hasattr(v, 'links'): L.new(v, s)
        elif isinstance(v, (tuple, list)): s.default_value = (*v, 1) if len(v) == 3 and len(s.default_value) == 4 else v
        else: s.default_value = v
    def new(kind, **k): n = N.new(kind); [setattr(n, a, b) for a, b in k.items()]; return n
    def calc(op, *v): n = new('ShaderNodeMath', operation=op); [feed(s, q) for s, q in zip(n.inputs, v)]; return n.outputs[0]
    def mix(f, a, b, how='MIX'): n = new('ShaderNodeMix', data_type='RGBA', blend_type=how); feed(n.inputs[0], f); feed(n.inputs[6], a); feed(n.inputs[7], b); return n.outputs[2]
    def blend(f, a, b): n = new('ShaderNodeMixShader'); feed(n.inputs[0], f); feed(n.inputs[1], a); feed(n.inputs[2], b); return n.outputs[0]
    return N, L, feed, new, calc, mix, blend
def air(T, way):  # colour of the air in a direction
    N, L, feed, new, calc, mix, blend = T; d = new('ShaderNodeVectorMath', operation='DOT_PRODUCT'); feed(d.inputs[0], way); d.inputs[1].default_value = V(*SUN); return mix(calc('POWER', calc('MAXIMUM', d.outputs['Value'], 0.), 3.), F.AIR, F.AIR_SUN)
def mist():
    g = bpy.data.node_groups.new('mist', 'ShaderNodeTree'); g.interface.new_socket('In', in_out='INPUT', socket_type='NodeSocketShader'); g.interface.new_socket('Out', in_out='OUTPUT', socket_type='NodeSocketShader'); T = N, L, feed, new, calc, mix, blend = nodes(g); I, O = new('NodeGroupInput'), new('NodeGroupOutput')
    p = new('ShaderNodeNewGeometry').outputs['Position']; to = new('ShaderNodeVectorMath', operation='SUBTRACT'); feed(to.inputs[0], p); to.inputs[1].default_value = V(*F.EYE); ln = new('ShaderNodeVectorMath', operation='LENGTH'); feed(ln.inputs[0], to.outputs[0]); un = new('ShaderNodeVectorMath', operation='NORMALIZE'); feed(un.inputs[0], to.outputs[0]); s = new('ShaderNodeSeparateXYZ'); feed(s.inputs[0], p); M = F.MIST
    low = calc('EXPONENT', calc('MULTIPLY', calc('MAXIMUM', calc('SUBTRACT', s.outputs['Z'], M['base']), 0.), -1 / M['low'])); f = calc('SUBTRACT', 1., calc('EXPONENT', calc('MULTIPLY', calc('MULTIPLY', calc('DIVIDE', ln.outputs['Value'], M['far']), calc('ADD', 1., calc('MULTIPLY', low, 1.2))), -1.)))
    e = new('ShaderNodeEmission', name='AIR'); feed(e.inputs[0], air(T, un.outputs[0])); feed(O.inputs[0], blend(calc('MULTIPLY', f, new('ShaderNodeLightPath').outputs['Is Camera Ray']), I.outputs[0], e.outputs[0])); return g
def material(name, g):
    m = bpy.data.materials.new(name); m.use_nodes = True; T = nodes(m.node_tree); b = T[0]['Principled BSDF']; x = T[3]('ShaderNodeGroup', node_tree=g); T[2](x.inputs[0], b.outputs[0]); T[2](T[0]['Material Output'].inputs[0], x.outputs[0]); b.inputs['Roughness'].default_value = .9; b.inputs['Specular IOR Level'].default_value = .2; return m, T, b, x
def picture(path): return bpy.data.images.load(path, check_existing=True)
def look(j, hd, raw, folder, g, seen):  # a material of ende, as it is: colour, gloss, picture, holes, light that comes through, evening lights by name
    q = j['json']; name = q.get('name', ''); key = json.dumps([folder, {k: v for k, v in q.items() if k not in ('uuid', 'metadata')}, j['maps'].get('map')], sort_keys=True, default=str)
    if key in seen: return seen[key]
    m, T, b, x = material(name or folder, g); N, L, feed, new, calc, mix, blend = T; tint = lin(q.get('color', 0xffffff)); v = new('ShaderNodeVertexColor', layer_name='Col'); col = mix(1., v.outputs[0], tint, 'MULTIPLY'); r = new('ShaderNodeObjectInfo').outputs['Random']; r2 = calc('FRACT', calc('MULTIPLY', r, 7.31)); thin = q.get('userData', {}).get('thin') or (.38 if name.split('-')[0] in ('leaf', 'needle', 'grass') else 0); clear = q.get('transmission', 0) > 0 or (q.get('transparent') and q.get('opacity', 1) < 1)
    if 'map' in j['maps']:
        p = hd['pictures'][j['maps']['map']]; f = f"{OUT}/tmp/{folder}-{j['maps']['map']}.webp"; o, k = p['data']; open(f, 'wb').write(raw[o:o + k]); t = new('ShaderNodeTexImage', image=picture(f)); uv = new('ShaderNodeUVMap', uv_map='U'); mp = new('ShaderNodeMapping'); feed(mp.inputs[0], uv.outputs[0]); mp.inputs['Scale'].default_value = (p['repeat'][0], p['repeat'][1] * (1 if p['flip'] else -1), 1); mp.inputs['Location'].default_value = (p['offset'][0], p['offset'][1] if p['flip'] else 1 - p['offset'][1], 0); feed(t.inputs[0], mp.outputs[0]); col = mix(1., col, t.outputs[0], 'MULTIPLY')
        if q.get('alphaTest') or q.get('transparent'): feed(b.inputs['Alpha'], calc('GREATER_THAN', t.outputs[1], q.get('alphaTest') or .5))
    h = new('ShaderNodeHueSaturation'); feed(h.inputs['Color'], col)  # no two alike: plants differ in hue and brightness, the rest a little
    if thin: feed(h.inputs['Hue'], calc('MULTIPLY_ADD', r2, .045, .478)); feed(h.inputs['Value'], calc('MULTIPLY_ADD', r, .6, .9))
    else: feed(h.inputs['Value'], calc('MULTIPLY_ADD', r, .22, .88)); feed(h.inputs['Saturation'], calc('MULTIPLY_ADD', r2, .3, .8))
    col = h.outputs[0]; feed(b.inputs['Base Color'], col); b.inputs['Roughness'].default_value = max(.08, q.get('roughness', .9)); b.inputs['Metallic'].default_value = min(.7, q.get('metalness', 0)); b.inputs['Specular IOR Level'].default_value = .5 if clear else .25; o = b.outputs[0]
    if thin: t = new('ShaderNodeBsdfTranslucent'); feed(t.inputs[0], col); o = blend(min(.5, thin), o, t.outputs[0])
    if clear and name.split('-')[0] != 'window': o = blend(.35, o, new('ShaderNodeBsdfTransparent').outputs[0])
    feed(x.inputs[0], o)
    kind = name.split('-')[0]
    if kind in LIGHTS: n = new('ShaderNodeValue', name='NIGHT', label=kind); n.outputs[0].default_value = 0.; feed(b.inputs['Emission Strength'], calc('MULTIPLY', calc('LESS_THAN', r, LIGHTS[kind][1]), n.outputs[0])); b.inputs['Emission Color'].default_value = LIGHTS[kind][2]
    seen[key] = m; return m
def mesh(name, P, F_, smooth=True): me = bpy.data.meshes.new(name); me.vertices.add(len(P)); me.vertices.foreach_set('co', np.stack([P[:, 0], -P[:, 2], P[:, 1]], 1).astype(np.float32).ravel()); k = F_.shape[1]; me.loops.add(F_.size); me.loops.foreach_set('vertex_index', F_.astype(np.int32).ravel()); me.polygons.add(len(F_)); me.polygons.foreach_set('loop_start', np.arange(0, F_.size, k)); me.polygons.foreach_set('use_smooth', np.full(len(F_), smooth)); return me
def colour(me, n, c): c = np.asarray(c, np.float32); at = me.color_attributes.new(n, 'FLOAT_COLOR', 'POINT'); at.data.foreach_set('color', np.concatenate([c, np.ones((len(c), 4 - c.shape[1]), np.float32)], 1).ravel())
def things(g):  # name -> object, standing on its foot, its middle at 0. A set gives folder/part, anything else is one thing
    lib = bpy.data.collections.new('things'); out, seen = {}, {}
    for t in F.THINGS:
        d = f'{HOME}/things/{t}'
        if not os.path.exists(d + '/baked/object.bin'): raise SystemExit(f'things/{t} is not there: make it with ende first, then bake it')
        b = open(d + '/baked/object.bin', 'rb').read(); n = struct.unpack('<I', b[:4])[0]; hd = json.loads(b[4:4 + n]); raw = b[4 + n:]; parts = place.load(d); groups = {f'{t}/{k}': v for k, v in parts.items()} if hd.get('set') else {t: [s for v in parts.values() for s in v]}
        for name, shapes in groups.items():
            J = place.join([{**place.cut(s), 'L': s['P'][:0]} for s in shapes]); P = J['P']; lo, hi = P.min(0), P.max(0); P = P - [(lo[0] + hi[0]) / 2, 0, (lo[2] + hi[2]) / 2]; me = mesh(name, P, J['F']); [me.materials.append(look(hd['materials'][s['mat']], hd, raw, t, g, seen)) for s in shapes]; me.polygons.foreach_set('material_index', np.repeat(np.arange(len(shapes)), [len(s['full']) for s in shapes]).astype(np.int32)); u = me.uv_layers.new(name='U'); u.data.foreach_set('uv', J['U'][J['F'].ravel()].astype(np.float32).ravel()); colour(me, 'Col', J['C']); me.update(calc_edges=True); o = bpy.data.objects.new(name, me); lib.objects.link(o); out[name] = (o, tuple(hi - lo)); print('##', name, len(J['F']), 'triangles', np.round(hi - lo, 1), 'm')
    return out
def stand(name, L_, o):  # places are points, the object is drawn on each: a hundred thousand trees cost next to nothing
    a = np.array(L_); me = bpy.data.meshes.new('places ' + name); me.vertices.add(len(a)); me.vertices.foreach_set('co', np.stack([a[:, 0], -a[:, 2], a[:, 1]], 1).astype(np.float32).ravel()); me.attributes.new('turn', 'FLOAT_VECTOR', 'POINT').data.foreach_set('vector', np.stack([a[:, 5], a[:, 5] * .6, a[:, 3]], 1).astype(np.float32).ravel()); me.attributes.new('size', 'FLOAT', 'POINT').data.foreach_set('value', a[:, 4].astype(np.float32)); me.update(); q = bpy.data.objects.new('places ' + name, me); bpy.context.scene.collection.objects.link(q)
    g = bpy.data.node_groups.new('put ' + name, 'GeometryNodeTree'); [g.interface.new_socket('G', in_out=k, socket_type='NodeSocketGeometry') for k in ('INPUT', 'OUTPUT')]; N, L = g.nodes, g.links; i, e = N.new('NodeGroupInput'), N.new('NodeGroupOutput'); p = N.new('GeometryNodeMeshToPoints'); L.new(i.outputs[0], p.inputs[0]); f = N.new('GeometryNodeObjectInfo'); f.inputs['Object'].default_value = o; f.inputs['As Instance'].default_value = True; s = N.new('GeometryNodeInstanceOnPoints'); L.new(p.outputs[0], s.inputs['Points']); L.new(f.outputs['Geometry'], s.inputs['Instance'])
    for n, t, to in (('turn', 'FLOAT_VECTOR', 'Rotation'), ('size', 'FLOAT', 'Scale')):
        v = N.new('GeometryNodeInputNamedAttribute'); v.data_type = t; v.inputs['Name'].default_value = n; src = next(x for x in v.outputs if x.enabled and x.name == 'Attribute')
        if to == 'Rotation': r = N.new('FunctionNodeEulerToRotation'); L.new(src, r.inputs[0]); src = r.outputs[0]
        L.new(src, s.inputs[to])
    L.new(s.outputs[0], e.inputs[0]); q.modifiers.new('put', 'NODES').node_group = g
def build():
    os.makedirs(OUT + '/tmp', exist_ok=True); bpy.ops.wm.read_factory_settings(use_empty=True); SC = bpy.context.scene; g = mist(); O = things(g); L = Land(F.height, F.EYE, {k: v[1] for k, v in O.items()}); F.plan(L); [stand(k, v, O[k][0]) for k, v in L.places.items()]; say(sum(map(len, L.places.values())), 'things in', len(L.places), 'kinds')
    near = getattr(F, 'NEAR', 24.); rr = np.concatenate([np.linspace(near, near * 1.7, 14), near * 1.7 * (9000 / near / 1.7) ** np.linspace(.002, 1, 940)]); aa = np.linspace(0, 2 * math.pi, 2200, endpoint=False); RR, AA = np.meshgrid(rr, aa, indexing='ij'); X, Z = F.EYE[0] + RR * np.cos(AA), F.EYE[2] + RR * np.sin(AA); H = L.ground(X, Z); a, b = X.shape; i = np.arange(a * b).reshape(a, b); j = np.roll(i, -1, 1); me = mesh('land', np.stack([X, H, Z], -1).reshape(-1, 3), np.stack([i[:-1], j[:-1], j[1:], i[1:]], -1).reshape(-1, 4)); C = [np.clip(c, 0, 1) for c in F.cover(L, X, Z)][:3]; C += [np.zeros_like(X)] * (3 - len(C)); colour(me, 'Mask', np.stack(C, -1).reshape(-1, 3)); from land import fbm; colour(me, 'Tone', np.stack([.75 + .55 * fbm(X / 18, Z / 18, 4), .75 + .5 * fbm(X / 60 + 3, Z / 60, 3), fbm(X / 2.1, Z / 2.1, 3)], -1).reshape(-1, 3)); me.update(calc_edges=True); SC.collection.objects.link(bpy.data.objects.new('land', me))
    m, T, bs, x = material('land', g); me.materials.append(m); N, _, feed, new, calc, mix, blend = T; geo = new('ShaderNodeNewGeometry')
    def surface(name, photo, size, tint):  # the same photo at two sizes and two turns, so that nothing repeats
        if not photo: return tint
        q = []
        for s, t in ((size, 0.), (size * 3.7, 1.1)): im = new('ShaderNodeTexImage', image=picture(f'{HOME}/photos-real/{photo}')); mp = new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1 / s,) * 3; mp.inputs['Rotation'].default_value[2] = t; feed(mp.inputs[0], geo.outputs['Position']); feed(im.inputs[0], mp.outputs[0]); q.append(im.outputs[0])
        return mix(1., mix(.5, *q), tint, 'MULTIPLY')
    def three(n): s = new('ShaderNodeSeparateColor'); feed(s.inputs[0], new('ShaderNodeVertexColor', layer_name=n).outputs[0]); return s.outputs
    M, K = three('Mask'), three('Tone'); S_ = [surface(*s) for s in F.SURFACES[:4]]; c = S_[0]
    for k, s in enumerate(S_[1:]): c = mix(M[k], c, s)
    t = new('ShaderNodeVectorMath', operation='SCALE'); feed(t.inputs[0], c); feed(t.inputs['Scale'], calc('MULTIPLY', calc('MULTIPLY', K[0], K[1]), calc('MULTIPLY_ADD', K[2], .8, .6))); feed(bs.inputs['Base Color'], t.outputs[0]); feed(N['Material Output'].inputs[0], blend(calc('MULTIPLY', geo.outputs['Backfacing'], new('ShaderNodeLightPath').outputs['Is Camera Ray']), x.outputs[0], new('ShaderNodeBsdfTransparent').outputs[0]))
    s = bpy.data.lights.new('sun', 'SUN'); s.energy = getattr(F, 'SUN_POWER', 5.2); s.color = getattr(F, 'SUN_COLOUR', (1, .80, .56)); s.angle = .012; o = bpy.data.objects.new('sun', s); o.rotation_euler = mathutils.Vector(V(*SUN)).to_track_quat('Z', 'Y').to_euler(); SC.collection.objects.link(o)
    w = bpy.data.worlds.new('sky'); SC.world = w; w.use_nodes = True; T = N, _, feed, new, calc, mix, blend = nodes(w.node_tree); way = new('ShaderNodeTexCoord').outputs['Generated']; z = new('ShaderNodeSeparateXYZ'); feed(z.inputs[0], way)
    if F.SKY:  # the sky picture is turned until its brightest place stands where the sun is
        im = picture(f'{HOME}/{F.SKY}'); e = new('ShaderNodeTexEnvironment', image=im); mp = new('ShaderNodeMapping'); feed(mp.inputs[0], way); feed(e.inputs[0], mp.outputs[0]); px = np.empty(im.size[0] * im.size[1] * 4, np.float32); im.pixels.foreach_get(px); lum = px.reshape(im.size[1], im.size[0], 4)[..., :3].sum(-1); _, x_ = np.unravel_index(lum.argmax(), lum.shape); mp.inputs['Rotation'].default_value[2] = -(math.atan2(-SUN[2], SUN[0]) + (x_ / im.size[0] - .5) * 2 * math.pi); q = new('ShaderNodeVectorMath', operation='MINIMUM'); q.inputs[1].default_value = (2.2, 2., 1.75); feed(q.inputs[0], e.outputs[0]); sky = q.outputs[0]
    else: up = calc('POWER', calc('MAXIMUM', z.outputs['Z'], 0.), .55); sky = mix(up, (.42, .55, .74), (.10, .22, .52))
    seen = mix(calc('MULTIPLY', calc('EXPONENT', calc('MULTIPLY', calc('MAXIMUM', z.outputs['Z'], 0.), -1 / .13)), .6), sky, air(T, way)); feed(N['Background'].inputs[0], mix(new('ShaderNodeLightPath').outputs['Is Camera Ray'], sky, seen)); N['Background'].inputs[1].default_value = 1
    SC.render.engine = 'CYCLES'; SC.cycles.max_bounces = 6; SC.cycles.transparent_max_bounces = 16; SC.view_settings.view_transform = 'Standard'; json.dump(sorted({k.split('/')[0] for k in L.places}), open(OUT + '/shows.json', 'w')); bpy.ops.wm.save_as_mainfile(filepath=OUT + '/far.blend', compress=False); say('built')
def ready():
    SC = bpy.context.scene; p = bpy.context.preferences.addons['cycles'].preferences; SC.cycles.device = 'CPU'
    for t in ('OPTIX', 'CUDA', 'HIP', 'METAL', 'ONEAPI'):
        try: p.compute_device_type = t; p.get_devices()
        except Exception: continue
        if any(d.type == t for d in p.devices): [setattr(d, 'use', d.type == t) for d in p.devices]; SC.cycles.device = 'GPU'; break
    SC.cycles.use_denoising = True; SC.cycles.denoiser = 'OPENIMAGEDENOISE'; SC.cycles.denoising_use_gpu = SC.cycles.device == 'GPU'; print('##', 'worked out on the', SC.cycles.device); SC.render.use_persistent_data = True
def evening():
    bpy.context.scene.world.node_tree.nodes['Background'].inputs[1].default_value = 0; bpy.data.lights['sun'].energy = 0; bpy.data.node_groups['mist'].nodes['AIR'].inputs[1].default_value = 0
    for m in bpy.data.materials:
        for n in (m.node_tree.nodes if m.node_tree else []):
            if n.name.startswith('NIGHT'): n.outputs[0].default_value = LIGHTS[n.label][0]
def shoot(path, w, h, spp, gain):  # bright places bend towards white instead of being cut off; stored as a plain picture
    SC = bpy.context.scene; SC.render.resolution_x, SC.render.resolution_y, SC.cycles.samples = w, h, spp; s = SC.render.image_settings; s.file_format = 'OPEN_EXR'; s.color_mode = 'RGB'; s.color_depth = '16'; raw = f'{OUT}/tmp/raw.exr'; SC.render.filepath = raw; bpy.ops.render.render(write_still=True); im = bpy.data.images.load(raw, check_existing=False); a = np.empty(w * h * 4, np.float32); im.pixels.foreach_get(a); bpy.data.images.remove(im)
    a = np.maximum(a.reshape(h, w, 4)[..., :3] * gain, 0); m = a.max(-1, keepdims=True); a = np.clip(a * np.where(m > .6, .6 + .4 * np.tanh((m - .6) / .7), m) / np.maximum(m, 1e-6), 0, 1); a = np.where(a < .0031308, a * 12.92, 1.055 * np.maximum(a, 1e-9) ** (1 / 2.4) - .055); im = bpy.data.images.new('out', w, h); im.colorspace_settings.name = 'Non-Color'; im.pixels.foreach_set(np.concatenate([a, np.ones((h, w, 1))], -1).astype(np.float32).ravel()); im.filepath_raw = path; im.file_format = 'PNG'; im.save(); bpy.data.images.remove(im); say(os.path.basename(path), f'{w} x {h}, half of it brighter than {np.median(a):.2f}')
def camera(kind, a, b): c = bpy.data.cameras.new('c'); c.type = kind; c.clip_end = 20000; c.clip_start = .05; o = bpy.data.objects.new('c', c); bpy.context.scene.collection.objects.link(o); bpy.context.scene.camera = o; o.location = V(*a); o.rotation_euler = (mathutils.Vector(V(*b)) - mathutils.Vector(V(*a))).to_track_quat('-Z', 'Y').to_euler(); return c
if A[0] == 'build': build()
else:
    ready(); dark = 'night' in A; A = [a for a in A if a != 'night']; tag = '-night' if dark else ''; gain = .8 if dark else getattr(F, 'GAIN', 1.15); dark and evening()
    if A[0] == 'view':
        for i, v in enumerate(q for q in A[1:] if ':' in q): p = v.split(':'); c = camera('PERSP', [float(q) for q in p[0].split(',')], [float(q) for q in p[1].split(',')]); c.angle = math.radians(float(p[2]) if len(p) > 2 else 60); shoot(f'{OUT}/view-{i}{tag}.png', 1200, 620, 64 if dark else 40, gain)
    if A[0] == 'pano':
        w, spp = int(A[1]) // 2, int(A[2]); c = camera('PANO', F.EYE, (F.EYE[0], F.EYE[1], F.EYE[2] + 7)); c.panorama_type = 'EQUIRECTANGULAR'; r = math.radians
        for n, lo, hi, x0, x1, W, k in (('band-l', -24, 24, -180, 0, w, spp), ('band-r', -24, 24, 0, 180, w, spp), ('dome', -40, 90, -180, 180, max(1024, w // 2), 48)): c.latitude_min, c.latitude_max, c.longitude_min, c.longitude_max = r(lo), r(hi), r(x0), r(x1); shoot(f'{OUT}/{n}{tag}.png', W, round(W * (hi - lo) / (x1 - x0)), k, gain)

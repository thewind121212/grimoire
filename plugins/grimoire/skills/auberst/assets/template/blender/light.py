"""Works out the light of a scene with Cycles, called by light.mjs:   blender -b --factory-startup -P blender/light.py -- <folder> <samples>
The folder holds what the page handed over (pos, nor, rgb, idx, quiet .bin and scene.json) and gets back sky, sun and lamp .bin: float rgb for every point, light that arrives divided by pi.
  sky   the open sky with every bounce        sun   only what sunlit places give back (the sharp sun itself is drawn on the page)        lamp   all lamps, white
Every point is a tiny triangle of its own, 0.7 cm above the surface, and one pixel of the baked picture. Nothing else can see these triangles.
"""
import bpy, json, sys, time, numpy as np
from mathutils import Vector
D, SPP = sys.argv[sys.argv.index('--') + 1], int(sys.argv[sys.argv.index('--') + 2]); T0 = time.time()
S = json.load(open(D + '/scene.json')); N, W, H = S['points'], S['wide'], S['tall']
load = lambda n, t, k: np.fromfile(f'{D}/{n}.bin', t).reshape(-1, k) if k > 1 else np.fromfile(f'{D}/{n}.bin', t)
turn = lambda a: np.stack([a[:, 0], -a[:, 2], a[:, 1]], 1)                # y up, cm -> z up, m
pos, nor, rgb, idx, quiet = turn(load('pos', 'f4', 3)) * .01, turn(load('nor', 'f4', 3)), load('rgb', 'f4', 3), load('idx', 'u4', 3).astype('i4'), load('quiet', 'u1', 1)

bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; sc.render.engine = 'CYCLES'; cy = sc.cycles
def card():
    try: p = bpy.context.preferences.addons['cycles'].preferences
    except KeyError: return 'CPU'
    for t in ('OPTIX', 'CUDA', 'HIP', 'METAL', 'ONEAPI'):
        try: p.compute_device_type = t; p.get_devices()
        except Exception: continue
        if any(d.type == t for d in p.devices):
            for d in p.devices: d.use = d.type == t
            cy.device = 'GPU'; return t
    return 'CPU'
used = card(); cy.samples = SPP; cy.use_adaptive_sampling = False; cy.use_denoising = False; cy.max_bounces = cy.diffuse_bounces = 8; cy.sample_clamp_indirect = 8; cy.caustics_reflective = cy.caustics_refractive = False

def mesh(name, P, F, C, flat_n=None):
    m = bpy.data.meshes.new(name); m.vertices.add(len(P)); m.vertices.foreach_set('co', P.astype('f4').ravel()); m.loops.add(F.size); m.loops.foreach_set('vertex_index', F.astype('i4').ravel()); m.polygons.add(len(F)); m.polygons.foreach_set('loop_start', np.arange(0, F.size, 3, 'i4')); m.update(calc_edges=True)
    if C is not None: a = m.attributes.new('albedo', 'FLOAT_COLOR', 'POINT'); a.data.foreach_set('color', np.c_[C, np.ones(len(C))].astype('f4').ravel())
    o = bpy.data.objects.new(name, m); sc.collection.objects.link(o); return o
def paint(o, attr):
    m = bpy.data.materials.new(o.name); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); out, dif = t.nodes.new('ShaderNodeOutputMaterial'), t.nodes.new('ShaderNodeBsdfDiffuse'); t.links.new(dif.outputs[0], out.inputs[0])
    if attr: a = t.nodes.new('ShaderNodeAttribute'); a.attribute_name = 'albedo'; t.links.new(a.outputs['Color'], dif.inputs['Color'])
    else: dif.inputs['Color'].default_value = (1, 1, 1, 1)
    o.data.materials.append(m); return m

# faces that turn their back to their own points would be lit from the wrong side
g = np.cross(pos[idx[:, 1]] - pos[idx[:, 0]], pos[idx[:, 2]] - pos[idx[:, 0]]); back = (g * nor[idx].sum(1)).sum(1) < 0; idx[back] = idx[back][:, ::-1]
lampish = quiet[idx[:, 0]] > 0; room, shades = mesh('room', pos, idx[~lampish], rgb), None; paint(room, True)
if lampish.any(): shades = mesh('shades', pos, idx[lampish], rgb); paint(shades, True)
# one tiny triangle for each point
ln = np.maximum(np.linalg.norm(nor, axis=1, keepdims=True), 1e-6); n = nor / ln; side = np.where(np.abs(n[:, 2:3]) < .9, [[0., 0., 1.]], [[1., 0., 0.]]); a = np.cross(side, n); a /= np.linalg.norm(a, axis=1, keepdims=True); b = np.cross(n, a); at = pos + n * .007; e = .0004
P = np.stack([at - a * e - b * e, at + a * e - b * e, at + b * e], 1).reshape(-1, 3); eyes = mesh('eyes', P, np.arange(N * 3).reshape(-1, 3), None); mat = paint(eyes, False)
i = np.arange(N); px = np.stack([i % W, i // W], 1).astype('f8'); uv = np.stack([px + [.1, .15], px + [.9, .15], px + [.5, .95]], 1) / [W, H]; eyes.data.uv_layers.new(name='uv').data.foreach_set('uv', uv.astype('f4').ravel())
for k in ('visible_diffuse', 'visible_glossy', 'visible_transmission', 'visible_volume_scatter', 'visible_shadow'): setattr(eyes, k, False)   # not the camera: a thing hidden from everything is left out altogether, and the picture stays black
img = bpy.data.images.new('light', W, H, alpha=False, float_buffer=True); img.colorspace_settings.name = 'Non-Color'; tex = mat.node_tree.nodes.new('ShaderNodeTexImage'); tex.image = img; mat.node_tree.nodes.active = tex

world = bpy.data.worlds.new('sky'); sc.world = world; world.use_nodes = True; w = world.node_tree; w.nodes.clear(); wo, bg, geo = w.nodes.new('ShaderNodeOutputWorld'), w.nodes.new('ShaderNodeBackground'), w.nodes.new('ShaderNodeTexCoord'); w.links.new(bg.outputs[0], wo.inputs[0])
def calc(op, x, y=None):
    q = w.nodes.new('ShaderNodeMath'); q.operation = op
    for j, v in enumerate((x, y)):
        if v is None: continue
        if isinstance(v, (int, float)): q.inputs[j].default_value = v
        else: w.links.new(v, q.inputs[j])
    return q.outputs[0]
def sky(on):
    if not on: bg.inputs['Strength'].default_value = 0; [w.links.remove(l) for l in list(bg.inputs['Strength'].links)]; return
    k = S['sky']; v = w.nodes.new('ShaderNodeSeparateXYZ'); w.links.new(geo.outputs['Generated'], v.inputs[0]); dot = w.nodes.new('ShaderNodeVectorMath'); dot.operation = 'DOT_PRODUCT'; w.links.new(geo.outputs['Generated'], dot.inputs[0]); x, y, z = k['from']; dot.inputs[1].default_value = Vector((x, -z, y)).normalized()
    beam = calc('MULTIPLY', calc('POWER', calc('MAXIMUM', dot.outputs['Value'], 0), k['narrow']), k['beam']); up = calc('ADD', calc('ADD', calc('MULTIPLY', v.outputs[2], .9), .75), beam); above = calc('GREATER_THAN', v.outputs[2], 0); s = calc('ADD', calc('MULTIPLY', up, above), calc('MULTIPLY', calc('SUBTRACT', 1, above), .2)); w.links.new(calc('MULTIPLY', s, k['strength']), bg.inputs['Strength']); bg.inputs['Color'].default_value = (*k['color'], 1)

def bake(name, direct=True):
    t = time.time(); bk = sc.render.bake; bk.use_pass_direct, bk.use_pass_indirect, bk.use_pass_color, bk.margin, bk.use_clear = direct, True, False, 0, True; bpy.ops.object.select_all(action='DESELECT'); eyes.select_set(True); bpy.context.view_layer.objects.active = eyes; bpy.ops.object.bake(type='DIFFUSE')
    f = np.empty(W * H * 4, 'f4'); img.pixels.foreach_get(f); f = f.reshape(-1, 4)[:N, :3]; f = calm(np.nan_to_num(f));
    if f.mean() < 1e-6: sys.exit(f'Error: {name} came out black')
    f.astype('f4').tofile(f'{D}/{name}.bin'); print(f'{name}: mean {f.mean():.4f}, {time.time() - t:.0f} s', flush=True)
# neighbours on one smooth face: takes the grain of the light out, and points buried in another thing borrow from those outside
E2 = np.unique(np.sort(np.concatenate([idx[:, [0, 1]], idx[:, [1, 2]], idx[:, [2, 0]]]), 1), axis=0); flat = (n[E2[:, 0]] * n[E2[:, 1]]).sum(1) > .9; E2 = E2[flat]; near = np.exp(-np.linalg.norm(pos[E2[:, 0]] - pos[E2[:, 1]], axis=1) / .16)
def spread(f, wt):
    out, s = np.zeros_like(f), np.zeros(N)
    for p, q in ((0, 1), (1, 0)):
        k = near * wt[E2[:, q]]; s += np.bincount(E2[:, p], k, N)
        for c in range(3): out[:, c] += np.bincount(E2[:, p], k * f[E2[:, q], c], N)
    return out, s
def calm(f):
    f = f.astype('f8')
    for r in range(4):                                                      # buried: nearly black while those around are not
        o, s = spread(f, np.ones(N)); m = o / np.maximum(s, 1e-9)[:, None]; hid = (f.sum(1) < .12 * m.sum(1)) & (s > 0); f[hid] = m[hid] * .85
    for r in range(5): o, s = spread(f, np.ones(N)); f = (f + o * .5) / (1 + s * .5)[:, None]
    return f
print(f'{N} points, {len(idx)} triangles on {used}, ready after {time.time() - T0:.0f} s', flush=True)
sky(True); bake('sky')
sky(False)
if S.get('sun'):
    l = bpy.data.lights.new('sun', 'SUN'); l.energy = np.pi; l.color = S['sun']['color']; l.angle = .0093; o = bpy.data.objects.new('sun', l); x, y, z = S['sun']['from']; o.rotation_euler = Vector((x, -z, y)).to_track_quat('Z', 'Y').to_euler(); sc.collection.objects.link(o); bake('sun', direct=False); bpy.data.objects.remove(o)
if S['lamps']:
    if shades: shades.visible_shadow = False                                # a bulb sits inside its lamp; the page draws the glow
    for q in S['lamps']:
        cone = q.get('cone'); l = bpy.data.lights.new('lamp', 'SPOT' if cone else 'POINT'); l.energy = 100 * q.get('power', 1); l.shadow_soft_size = .05
        if cone: l.spot_size, l.spot_blend = np.radians(cone), .6
        o = bpy.data.objects.new('lamp', l); x, y, z = q['at']; o.location = (x * .01, -z * .01, y * .01); sc.collection.objects.link(o)
    bake('lamp')
print(f'light worked out in {time.time() - T0:.0f} s')

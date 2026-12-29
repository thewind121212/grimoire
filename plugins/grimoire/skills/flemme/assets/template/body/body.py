"""The dressed, rigged body from person.json "body" -> data/body.blend, public/body.glb, shots/body-*.png        ./body.sh
MakeHuman for Blender (MPFB): program GPL, the figures and clothes it makes CC0. Its own head stays in the file only to fit the collar and to measure: the head of this project goes on top."""
import bpy,os,sys,json,glob,gzip,numpy as np
from mathutils import Vector,Matrix,Euler
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));W=json.load(open(R+'/person.json')).get('body',{});A=os.environ['FLEMME_ASSETS']
bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.preferences.addon_enable(module='bl_ext.user_default.mpfb')
from bl_ext.user_default.mpfb.services.humanservice import HumanService
from bl_ext.user_default.mpfb.services.targetservice import TargetService
from bl_ext.user_default.mpfb.services.locationservice import LocationService
def find(kind,name,ext='mhclo'):
    f=glob.glob(f'{A}/{kind}/{name}/*.{ext}')
    if not f: raise SystemExit(f'no {kind}/{name}; there are: '+' '.join(sorted(os.listdir(f'{A}/{kind}'))))
    return f[0]
macro={'gender':.03,'age':.46,'muscle':.42,'weight':.45,'proportions':.62,'height':.5,'cupsize':.45,'firmness':.55,'race':{'asian':.9,'caucasian':.1,'african':0.}};macro.update(W.get('macro',{}))
h=HumanService.create_human(macro_detail_dict=macro);T=LocationService.get_mpfb_data('targets')
for k,v in W.get('targets',{'hands/*-hand-fingers-diameter-decr':.2,'hands/*-hand-scale-decr':.3}).items():
    for n in ([k.replace('*',s) for s in 'lr'] if '*' in k else [k]):
        f=f'{T}/{n}.target.gz'
        if os.path.exists(f): TargetService.load_target(h,f,weight=v)
        else: print('NO TARGET',n)
rig=HumanService.add_builtin_rig(h,'default');HumanService.set_character_skin(find('skins',W.get('skin','young_asian_female'),'mhmat'),h,skin_type='MAKESKIN')
parts=[HumanService.add_mhclo_asset(find('clothes',n),h,asset_type='Clothes',subdiv_levels=0) for n in W.get('clothes',['toigo_fisherman_sweater','toigo_wool_pants','shoes01'])]
parts.append(HumanService.add_mhclo_asset(find('eyes','high-poly'),h,asset_type='Eyes',subdiv_levels=0))
for o in [h]+parts:
    bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o
    if o.data.shape_keys: bpy.ops.object.shape_key_remove(all=True,apply_mix=True)
    for m in list(o.modifiers):
        if m.type=='MASK': bpy.ops.object.modifier_apply(modifier=m.name)          # skin under the clothes goes, or it comes through
    print('PART',o.name,len(o.data.vertices),'points')
# ---- layers: what lies under may nowhere come out. In the rest pose, so it holds for every movement
from mathutils.bvhtree import BVHTree
from mathutils.kdtree import KDTree
def under(inner,outer,gap=.004):
    """points of the inner thing that stand less than gap below the outer cloth go below it. The push fades out softly past a hem or cuff:
    pushing point by point tears the edge into teeth, and the rolled inside of a hem looks the other way and must not count"""
    me=outer.data;t=BVHTree.FromPolygons([v.co[:] for v in me.vertices],[p.vertices[:] for p in me.polygons]);M=outer.matrix_world.inverted()@inner.matrix_world;B=M.inverted();use={}
    for p in me.polygons:
        for e in p.edge_keys: use[e]=use.get(e,0)+1
    rim=[me.vertices[i].co for i in {i for e,c in use.items() if c==1 for i in e}];kd=KDTree(max(1,len(rim)));[kd.insert(c,i) for i,c in enumerate(rim)];kd.balance()
    N=len(inner.data.vertices);D=np.zeros((N,3));R3=M.to_3x3()
    for v in inner.data.vertices:
        p=M@v.co;q,no,_,d=t.find_nearest(p,.04)
        if q is None or no.dot((R3@v.normal).normalized())<.3: continue
        h=(p-q).dot(no)
        if h>-gap and (d<.001 or abs(h)>.75*d) and (not rim or kd.find(p)[2]>.012): D[v.index]=(-no*(h+gap))[:]
    e=np.array([x.vertices[:] for x in inner.data.edges]);deg=np.bincount(e.ravel(),minlength=N)[:,None].clip(1);S=D.copy();keep=np.linalg.norm(D,axis=1)>0
    for _ in range(10):
        a=np.zeros_like(S);np.add.at(a,e[:,0],S[e[:,1]]);np.add.at(a,e[:,1],S[e[:,0]]);S=.4*S+.6*a/deg;S[keep]=np.where(np.linalg.norm(S[keep],axis=1,keepdims=True)>np.linalg.norm(D[keep],axis=1,keepdims=True),S[keep],D[keep])
    for v in inner.data.vertices: v.co=B@(M@v.co+Vector(S[v.index]))
    inner.data.update();print('LAYER',inner.name,'under',outer.name,int(keep.sum()),'points, most',round(float(np.linalg.norm(S,axis=1).max()*100),1),'cm')
for a in range(len(parts)-2,-1,-1):                                              # person.json lists clothes from the outside in
    if any(w in parts[a].name.lower() for w in('shoe','boot','flat','bootie')): continue      # a trouser leg stands around a shoe, it does not press it flat
    for b in range(a): under(parts[a],parts[b],.004+.002*(a-b))
for o in parts[:-1]: under(h,o,.008)
bpy.context.view_layer.objects.active=rig;bpy.ops.object.mode_set(mode='POSE');P=rig.pose.bones
def turn(name,x=0,y=0,z=0):
    "degrees about the world's axes (x to her left, y to her back, z up) about the start of the bone"
    b=P[name];bpy.context.view_layer.update();m=b.matrix.copy();at=m.translation.copy();r=Euler([np.radians(v) for v in(x,y,z)]).to_matrix().to_4x4();b.matrix=Matrix.Translation(at)@r@Matrix.Translation(-at)@m;bpy.context.view_layer.update()
for n,*a in W.get('pose',[['upperarm01.L',3,32,0],['upperarm01.R',1,-33,0],['lowerarm01.L',9,7,0],['lowerarm01.R',13,-5,0],['upperleg01.L',0,5,0],['upperleg01.R',-3,-3,0],['lowerleg01.R',3,0,0],['neck01',2,0,3],['head',1,2,5],['finger2-1.L',2.5,8.7,0],['finger2-2.L',0,12.4,0],['finger2-3.L',0,7.4,0],['finger3-1.L',0,11.2,0],['finger3-2.L',0,14.9,0],['finger3-3.L',0,8.7,0],['finger4-1.L',-2.5,13.6,0],['finger4-2.L',0,16.7,0],['finger4-3.L',0,9.3,0],['finger5-1.L',-5,16.1,0],['finger5-2.L',0,18.6,0],['finger5-3.L',0,9.9,0],['finger1-1.L',42,2,0],['finger1-2.L',12,2,0],['finger1-3.L',8,2,0],['finger2-1.R',2.5,-8.7,0],['finger2-2.R',0,-12.4,0],['finger2-3.R',0,-7.4,0],['finger3-1.R',0,-11.2,0],['finger3-2.R',0,-14.9,0],['finger3-3.R',0,-8.7,0],['finger4-1.R',-2.5,-13.6,0],['finger4-2.R',0,-16.7,0],['finger4-3.R',0,-9.3,0],['finger5-1.R',-5,-16.1,0],['finger5-2.R',0,-18.6,0],['finger5-3.R',0,-9.9,0],['finger1-1.R',42,-2,0],['finger1-2.R',12,-2,0],['finger1-3.R',8,-2,0]]): turn(n,*a)
bpy.ops.object.mode_set(mode='OBJECT');bpy.context.view_layer.update()
top=lambda o:max((o.matrix_world@v.co).z for v in o.data.vertices);head=rig.matrix_world@P['head'].head
print('BONES',len(rig.data.bones),'HEAD JOINT (cm, y up)',[round(q*100,1) for q in(head.x,head.z,-head.y)])
bpy.ops.wm.save_as_mainfile(filepath=R+'/data/body.blend')
sc=bpy.context.scene;sc.render.engine='BLENDER_WORKBENCH';sc.display.shading.light='STUDIO';sc.display.shading.color_type='TEXTURE';sc.display.shading.show_cavity=True;sc.render.film_transparent=False;w=bpy.data.worlds.new('w');sc.world=w;w.color=(.35,.38,.35);sc.render.resolution_x,sc.render.resolution_y=480,900
cam=bpy.data.objects.new('c',bpy.data.cameras.new('c'));sc.collection.objects.link(cam);sc.camera=cam;cam.data.type='ORTHO';cam.data.ortho_scale=1.75
for n,d in(('front',(0,-3,.0)),('side',(3,0,0)),('back',(0,3,0))): cam.location=Vector((0,0,.86))+Vector(d);cam.rotation_euler=(-Vector(d)).to_track_quat('-Z','Y').to_euler();sc.render.filepath=f'{R}/shots/body-{n}.png';bpy.ops.render.render(write_still=True)
bpy.data.objects.remove(cam)
bpy.ops.export_scene.gltf(filepath=R+'/public/body.glb',export_format='GLB',export_image_format='WEBP',export_animations=False,export_yup=True);print('GLB MB',round(os.path.getsize(R+'/public/body.glb')/1e6,1))

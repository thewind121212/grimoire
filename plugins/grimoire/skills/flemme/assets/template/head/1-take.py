# Blender: the head and its eyes out of the Blender Studio bundle (CC0) -> data/base.npz   (cm; x to the head's left, y up, z to the front)
import bpy,os,numpy as np
p=os.environ['FLEMME_BUNDLE']; N='GEO-head_animation_realistic'
with bpy.data.libraries.load(p) as (a,b): b.objects=[n for n in a.objects if n==N or n.startswith(N+'.')]
for o in b.objects: bpy.context.scene.collection.objects.link(o)
m=bpy.data.objects[N]
for q in m.modifiers:
    if q.type=='MULTIRES': q.levels=q.total_levels
s=m.modifiers.new('s','SUBSURF'); s.levels=1; s.subdivision_type='CATMULL_CLARK'
bpy.context.view_layer.update(); dg=bpy.context.evaluated_depsgraph_get(); out={}
def take(o):
    e=o.evaluated_get(dg); me=e.to_mesh(); W=np.array(m.matrix_world.inverted()@o.matrix_world); v=np.empty(len(me.vertices)*3); me.vertices.foreach_get('co',v); v=v.reshape(-1,3)@W[:3,:3].T+W[:3,3]
    f=np.array([list(q.vertices) if len(q.vertices)==4 else list(q.vertices)+[q.vertices[0]] for q in me.polygons]); u=np.empty(len(me.loops)*2); me.uv_layers[0].data.foreach_get('uv',u); u=u.reshape(-1,2); uf=np.array([(list(q.loop_indices)+[q.loop_indices[0]])[:4] for q in me.polygons])
    return np.c_[v[:,0],v[:,2],-v[:,1]]*100,f,u[uf]
v,f,u=take(m); out.update(v=v,f=f,u=u)
for k in ('sclera.R','sclera.L','iris.R','iris.L'):
    a,b_,c=take(bpy.data.objects[f'{N}.{k}']); out[k+'_v']=a; print('EYE',k,a.mean(0).round(3),(np.ptp(a,axis=0)/2).round(3))
np.savez_compressed('data/base.npz',**out); print('HEAD',v.shape,f.shape,v.min(0).round(1),v.max(0).round(1))

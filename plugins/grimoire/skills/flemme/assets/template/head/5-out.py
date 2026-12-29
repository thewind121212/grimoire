# everything the page needs -> public/head.bin + dau.json
from c import *; import json
Z=np.load('../data/map.npz');v0,f,u=Z['v'],Z['f'],Z['u'];v=sculpt(v0);n=nor(v,f)
# points are split where the skin map is cut
key=np.round(u.reshape(-1,2)*1e6).astype('i8');q,first,inv=np.unique(np.c_[f.reshape(-1),key],axis=0,return_index=True,return_inverse=True);inv=inv.reshape(-1);src=f.reshape(-1)[first];uv=u.reshape(-1,2)[first];t=tri(inv.reshape(-1,4)).astype('u4')
# how open each point is to the sky: seen from 180 directions
tv=tri(f);see=np.zeros(len(v));tot=np.zeros(len(v));S=420;G=np.pi*(3-5**.5);D=180
for i in range(D):
    y=1-2*(i+.5)/D;r=(1-y*y)**.5;d=np.array([r*np.cos(G*i),y,r*np.sin(G*i)]);a=N1(np.cross(d,[0,1,0] if abs(y)<.9 else [1,0,0]));b=np.cross(d,a);c=(n@d);p=np.stack([(v@a),(v@b),v@d],1);lo=p[:,:2].min(0);k=(S-4)/np.ptp(p[:,:2],axis=0).max();p[:,:2]=(p[:,:2]-lo)*k+2;o,_=raster(p[tv],S,S,1);w=np.maximum(c,0)*(1+.6*y);h=o[p[:,1].astype(int).clip(0,S-1),p[:,0].astype(int).clip(0,S-1),0];see+=w*(h<p[:,2]+.12);tot+=w
ao=see/np.maximum(tot,1e-6);e=np.concatenate([np.c_[f[:,k],f[:,(k+1)%4]] for k in range(4)]);import scipy.sparse as sp;A=sp.coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),(len(v),)*2).tocsr();g=np.asarray(A.sum(1)).ravel()
for _ in range(3): ao=.5*ao+.5*(A@ao)/g
np.save('../data/ao.npy',ao)
B=[];J={'look':{'iris':who('eyes','iris',[1,1,1]),'top':WHO.get('top',[207,192,166]),'rest':WHO.get('rest',{}),'name':WHO.get('name','')},'n':len(src),'t':len(t),'parts':{}};at=0
def put(k,a): 
    global at;a=np.ascontiguousarray(a);J['parts'][k]=[at,a.size,a.dtype.str[1:]];b=a.tobytes();b+=b'\0'*(-len(b)%4);B.append(b);at+=len(b)
put('p',v[src].astype('f4'));put('nm',n[src].astype('f4'));put('uv',uv.astype('f4'));put('i',t);put('ao',np.clip(ao[src],0,1).astype('f4'));put('src',src.astype('u4'))
J['eye']={k:Z['eye'+k][::12].round(3).tolist() for k in 'LR'}
if os.path.exists('../data/shapes.npz'):
    S_=np.load('../data/shapes.npz');J['shapes']=[str(k) for k in S_['names']]
    for i,k in enumerate(J['shapes']):
        d=sculpt(v0+S_[f's{i}'])-v;w=np.where(np.abs(d[src]).max(1)>4e-4)[0];put('sI'+str(i),w.astype('u4'));put('sD'+str(i),d[src][w].astype('f4'));nn=(nor(v+d,f)-n)[src][w];put('sN'+str(i),nn.astype('f4'))
open('../public/head.bin','wb').write(b''.join(B));json.dump(J,open('../public/head.json','w'));ey=[(np.linalg.norm(v-np.array([s*3.587,31.004,11.585]),axis=1)).min() for s in(1,-1)];print('points',len(src),'triangles',len(t),'MB',round(at/1e6,1),'ao',ao.min().round(2),np.median(ao).round(2))

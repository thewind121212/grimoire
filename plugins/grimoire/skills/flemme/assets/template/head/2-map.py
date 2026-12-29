# the skin map: the face gets most of the room; then the edges of the eye openings and of the mouth -> data/map.npz
from c import *; from skimage import measure; import scipy.sparse as sp; from scipy.sparse.csgraph import connected_components
Z=np.load('../data/base.npz');v,f,u=Z['v'].astype('f8'),Z['f'],Z['u'].astype('f8');n=nor(v,f)
# islands of the skin map
key=np.round(u.reshape(-1,2)*1e5).astype('i8');_,uid=np.unique(np.c_[f.reshape(-1),key],axis=0,return_inverse=True);uid=uid.reshape(-1,4);k=uid.max()+1
_,lab=connected_components(sp.coo_matrix((np.ones(len(f)*4),(uid.reshape(-1),np.roll(uid,1,1).reshape(-1))),(k,k)),directed=False);il=lab[uid[:,0]];ids,cnt=np.unique(il,return_counts=True);big=ids[cnt.argmax()];face=il==big
nose=np.argmax(v[:,2]*(np.abs(v[:,0])<.5));c0=u[(f==nose)][0];print('islands',len(ids),'nose at',c0,'main',u[face].reshape(-1,2).min(0),u[face].reshape(-1,2).max(0))
def warp(p):
    # a magnifying glass over the face
    q=p-[c0[0],c0[1]+.025];r=np.hypot(q[...,0],q[...,1]);R=.62;a=.085;g=lambda x:np.arcsinh(x/a);s=np.where(r>1e-9,g(r)/g(R)/np.maximum(r,1e-9),1/a/g(R));return q*s[...,None]
w=u.copy();m=warp(u[face]);lo,hi=m.reshape(-1,2).min(0),m.reshape(-1,2).max(0);print('after the glass',lo,hi);sc=min(.992/(hi[0]-lo[0]),.80/(hi[1]-lo[1]));w[face]=(m-[(lo[0]+hi[0])/2,hi[1]])*sc+[.5,.996]
rest=u[~face];lo2,hi2=rest.reshape(-1,2).min(0),rest.reshape(-1,2).max(0);bottom=w[face][...,1].min();print('main map reaches down to',bottom)
# the small islands side by side in a strip below
x=.004;H=bottom-.012;il2=[i for i in ids if i!=big];box={i:(u[il==i].reshape(-1,2).min(0),u[il==i].reshape(-1,2).max(0)) for i in il2};wid=sum((b[1]-b[0])[0]+.012 for b in box.values());k2=min(H/max((b[1]-b[0])[1] for b in box.values()),.99/wid)
for i in il2: a,b=box[i];w[il==i]=(u[il==i]-a)*k2+[x,.004];x+=((b-a)[0]+.012)*k2
assert w.min()>=0 and w.max()<=1
P=v[f];e1=np.linalg.norm(P[:,1]-P[:,0],axis=1);e2=np.linalg.norm(w[:,1]-w[:,0],axis=1);front=(P[:,:,2].mean(1)>11)&(np.abs(P[:,:,0].mean(1))<6)&(P[:,:,1].mean(1)>20)&(P[:,:,1].mean(1)<34)&(n[f].mean(1)[:,2]>.5);print('texels per cm at 4096: face %.0f, nose %.0f'%(np.median(e2[front]/e1[front])*4096,np.median((e2/e1)[(np.abs(P-v[nose]).max((1,2))<1)])*4096))
# the eye opening as one sees it from the front: contour between skin and eyeball
out={};S=1400
for s,X in(('L',1),('R',-1)):
    E=np.array([X*3.587,31.004,11.585]);r=1.335;x0,y0,W=E[0]-2.2,E[1]+1.7,4.4;t=tri(f);t=t[(np.abs(v[t]-E).max((1,2))<4)];Q=np.concatenate([(v[t][:,:,[0]]-x0)/W*S,(y0-v[t][:,:,[1]])/W*S,v[t][:,:,[2]]],2);o,a=raster(Q,S,S,1)
    yy,xx=np.mgrid[0:S,0:S];wx=xx/S*W+x0-E[0];wy=y0-yy/S*W-E[1];d=r*r-wx**2-wy**2;ball=np.where(d>0,E[2]+np.sqrt(np.maximum(d,0)),-9);op=ball>np.where(a,o[...,0],-9);lb=measure.label(op);op=lb==np.argmax(np.bincount(lb.ravel())[1:])+1
    C=max(measure.find_contours(op.astype(float),.5),key=len);p=np.c_[C[:,1]/S*W+x0,y0-C[:,0]/S*W];z=np.array([o[int(q[0])-0,int(q[1]),0] for q in C]);inn,ou=(p[:,0]*X).argmin(),(p[:,0]*X).argmax();print(s,'opening',p.min(0).round(2),p.max(0).round(2),'inner corner',p[inn].round(2),'outer',p[ou].round(2));out['eye'+s]=p
np.savez_compressed('../data/map.npz',v=v,f=f,u=w,n=n,main=face,**out)

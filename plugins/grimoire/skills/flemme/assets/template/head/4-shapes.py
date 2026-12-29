# the shapes of the face: how every point moves for a blink, a smile ... -> data/shapes.npz   (then run 4-xuat.py)
from c import *
Z=np.load('../data/map.npz');v,f,n=Z['v'],Z['f'],Z['n'];x,y,z=v.T;X=np.abs(x);E=np.array([3.587,31.004,11.585]);R=1.335;S={};g3=lambda c,s:np.exp(-(((v-np.array(c))/np.array(s))**2).sum(1))
def put(k,d,both=True):
    "d is made for his left (x>0); the right one is its mirror"
    if not both: S[k]=d;return
    m=ss(-.35,.35,x)[:,None];S[k+'L']=d*m
    from scipy.spatial import cKDTree
    global MI
    if 'MI' not in globals(): MI=cKDTree(v).query(v*[-1,1,1])[1]
    S[k+'R']=(d*m)[MI]*[-1,1,1]
import scipy.sparse as sp;e=np.concatenate([np.c_[f[:,k],f[:,(k+1)%4]] for k in range(4)]);AD=sp.coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),(len(v),)*2).tocsr();AD=sp.diags(1/np.asarray(AD.sum(1)).ravel())@AD
# --- lids turn about the eyeball
p=Z['eyeL'];i0,i1=p[:,0].argmin(),p[:,0].argmax();a,b=sorted((i0,i1));A=p[a:b+1];B=np.r_[p[b:],p[:a+1]];U,L=(A,B) if A[:,1].mean()>B[:,1].mean() else (B,A)
gx=np.linspace(1.9,5.5,160)
def curve(c):   # a smooth line through the lid edge, carried on to the corners
    q=c[(c[:,0]>2.5)&(c[:,0]<4.84)];k=np.polyfit(q[:,0]-3.6,q[:,1],3);xx=np.clip(gx,2.45,4.88);return np.polyval(k,xx-3.6)
yu,yl=curve(U),curve(L);from scipy.ndimage import gaussian_filter1d as gf;mid=(yu+yl)/2;w_=ss(1.98,2.75,gx)*ss(5.42,4.55,gx);gp=np.maximum(yu-yl,0)*w_;c0=np.interp(gx,[2.02,2.7,4.7,5.3],[30.56,np.interp(2.7,gx,mid),np.interp(4.7,gx,mid),30.90]);yl=yl*w_+c0*(1-w_);yu=yl+gf(gp,3)+.004;yl=gf(yl,3)
el=lambda yy,xx:np.arctan2(yy-E[1],np.sqrt(np.maximum((R+.05)**2-(xx-E[0])**2-(yy-E[1])**2,.42)));tu,tl=el(yu,gx),el(yl,gx);tx=np.interp(x,gx,tu),np.interp(x,gx,tl)
th=np.arctan2(y-E[1],z-E[2]);rr=np.hypot(y-E[1],z-E[2]);near=ss(3.4,2.3,np.linalg.norm(v-E,axis=1))*(z>9.2)*ss(1.4,2.2,x)*ss(6.3,5.2,x)
def lid(w,low=.10,squint=0.):
    gap=np.maximum(tx[0]-tx[1],0);meet=tx[1]+gap*(low);t=(th-tx[0])/(.90-tx[0]);upper=th>(tx[0]+tx[1])/2;fo=np.where(upper,1-ss(.12,1.,t),0)*near;turn=-(tx[0]-meet+.035*(gap>.02))*w*fo
    tb=(tx[1]-th)/(tx[1]+1.05);fl=np.where(~upper,1-ss(.05,1.,tb),0)*near;turn=turn+gap*(low*w+squint)*fl;c,s=np.cos(turn),np.sin(turn);Y=(y-E[1]);Q=(z-E[2]);d=np.zeros_like(v);d[:,1]=Y*c+Q*s-Y;d[:,2]=Q*c-Y*s-Q
    
    soft=near*(z>10.2)*ss(R+.10,R+.24,np.linalg.norm(v-E,axis=1))*np.where(upper,ss(.10,.35,t),0);soft=soft[:,None]
    for _ in range(30): d=d*(1-soft)+soft*(.4*d+.6*(AD@d))
    k=np.hypot(np.hypot(y+d[:,1]-E[1],z+d[:,2]-E[2]),x-E[0]);lift=np.arccos(np.clip((z+d[:,2]-E[2])/np.maximum(k,1e-6),-1,1))/.56;clear=R+.05+.165*np.maximum(1-lift**2,0)**2;out=np.maximum(clear-k,0)*ss(.0,.22,np.abs(turn))*ss(1.36,1.12,np.abs(x-E[0]))*(rr>R*.55)*(z+d[:,2]>E[2]+.2);d[:,1]+=out*(y+d[:,1]-E[1])/k;d[:,2]+=out*(z+d[:,2]-E[2])/k;return d
put('lidA',lid(.5));put('lidC',lid(.78));put('lidB',lid(1.));put('wide',lid(-.22,0.))                       # half shut, shut, wide open
sq=lid(.10,0,.24);sq+=g3((3.9,28.9,12.2),(2.0,1.2,2.5))[:,None]*[.0,.16,.07];put('squint',sq) # narrowed by a smile
# --- brows
put('browOut',g3((5.1,33.1,11.5),(1.9,1.35,3))[:,None]*[.02,.50,.02]+g3((4.6,35.4,11),(2.4,1.6,4))[:,None]*[0,.20,0]);put('browIn',g3((1.7,32.8,13.4),(1.35,1.3,3))[:,None]*[-.02,.46,.02]+g3((1.7,35,13),(2,1.6,4))[:,None]*[0,.18,0])
put('frown',g3((1.8,32.6,13.2),(1.4,1.05,2.5))[:,None]*[-.24,-.30,.09]+g3((4.2,32.8,12),(1.5,1.,3))[:,None]*[-.10,-.17,.0]-g3((.62,32.9,13.8),(.16,.8,1.5))[:,None]*[0,0,.05])
# --- mouth; lines and fields are made in three dimensions so that the inside follows
front=ss(6,10,z)[:,None]
smile=g3((2.9,22.95,12.6),(1.25,1.15,2.6))[:,None]*[.42,.42,-.24]+g3((1.6,23,13.8),(1.2,1.0,2.4))[:,None]*[.14,.07,-.14]+g3((4.5,26.9,11.3),(1.7,1.5,2.6))[:,None]*[.06,.34,.20]+g3((4.6,23.6,10.5),(1.4,1.8,3))[:,None]*[.20,.14,.02]
fold=np.interp(y,[21.8,23,24.5,26,27],[3.9,3.75,3.15,2.45,2.0]);smile-=(np.exp(-((x-fold)/.26)**2)*ss(21.8,23,y)*ss(27.1,25.6,y))[:,None]*[0,0,.085];smile[:,1]+=.16*g3((3.0,23.0,12.5),(.9,.9,2.2));put('smile',smile*1.28*front)
MUI=(g3((1.7,26.6,13.2),(.9,.9,1.6))[:,None]*[.03,.17,.0]+g3((1.2,24.1,14),(1.1,.7,1.8))[:,None]*[0,.16,.03])*front
put('sad',(g3((2.9,22.9,12.5),(1.1,1.1,2.5))[:,None]*[.05,-.32,-.05]+g3((0,20.6,14),(1.6,.8,2))[:,None]*[0,.10,.05])*front)
yl_=np.interp(X,[0,.5,1.2,2.4,2.9],[22.98,23.02,23.03,22.9,22.88]);h=.03+ss(2.3,5.5,X)*3.2+ss(12.6,8.5,z)*.5;low=None
# upper or lower lip: whichever is nearer by the way along the skin; the lips only touch, they are joined at the corners and far back in the mouth
from scipy.sparse.csgraph import dijkstra
ed=np.unique(np.sort(e,1),axis=0);wl=np.linalg.norm(v[ed[:,0]]-v[ed[:,1]],axis=1);GR=sp.coo_matrix((np.r_[wl,wl],(np.r_[ed[:,0],ed[:,1]],np.r_[ed[:,1],ed[:,0]])),(len(v),)*2).tocsr()
def seed(yy): c=np.where((np.abs(y-yy)<.12)&(X<1.6)&(z>13)&(n[:,2]>.2))[0]; return c
dU=dijkstra(GR,indices=seed(23.75),min_only=True);dL=dijkstra(GR,indices=seed(22.15),min_only=True);low=ss(-1.5,1.5,dU-dL);print('lip points up/down in the middle',((X<1.5)&(np.abs(y-23)<.3)&(z>12.5)&(low<.1)).sum(),((X<1.5)&(np.abs(y-23)<.3)&(z>12.5)&(low>.9)).sum())
ham=low*ss(1.5,6.5,z+.25*(27-y))*ss(9.6,8.2,X)*ss(14.5,18.2,y+.30*(z-6))*(y<29.5);pv=np.array([0,27.6,2.2]);a=np.radians(9.);Y,Q=y-pv[1],z-pv[2];c,s=np.cos(a),np.sin(a);jaw=np.stack([0*x,Y*c-Q*s-Y,Q*c+Y*s-Q],1)*ham[:,None];jaw+=(g3((2.8,22.9,12.4),(.8,.9,2))+g3((-2.8,22.9,12.4),(.8,.9,2)))[:,None]*[0,0,-.06]-(np.sign(x)*g3((0,22.9,12.6),(3.3,1.0,2.4))*ss(1.2,2.6,X))[:,None]*[.16,0,0];put('jaw',jaw,False);put('sneer',MUI*(1-low)[:,None])
pu=-(np.sign(x)*g3((0,22.95,13.6),(3.2,1.4,2.6))*ss(0,2.6,X))[:,None]*[.62,0,0]+g3((0,22.95,14),(1.9,1.25,2.4))[:,None]*[0,0,.42];put('pucker',pu*front,False)
dy=(yl_-y);pr=(g3((0,22.95,13.8),(2.9,.95,2.2))*(low*2-1)*np.clip(np.abs(dy)/.25,0.35,1))[:,None]*[0,.12,0]+g3((0,22.95,14.2),(2.7,.75,1.6))[:,None]*[0,0,-.13];put('press',pr*front,False)
# inside of the lips and the mouth may not come out through the skin: soften all fields a little along the net
import scipy.sparse as sp;e=np.concatenate([np.c_[f[:,k],f[:,(k+1)%4]] for k in range(4)]);A=sp.coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),(len(v),)*2).tocsr();A=sp.diags(1/np.asarray(A.sum(1)).ravel())@A;out={}
for i,(k,d) in enumerate(S.items()):
    if k=='jaw' or not k.startswith('lid'):
        for _ in range(2): d=.5*d+.5*(A@d)
    out[f's{i}']=d.astype('f4');out[f'n{i}']=(nor(v+d,f)-n).astype('f4');print(k,'moves',(np.abs(d).max(1)>4e-4).sum(),'most',np.linalg.norm(d,axis=1).max().round(2))
np.savez_compressed('../data/shapes.npz',names=np.array(list(S)),**out)

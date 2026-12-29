# shared by all steps: the C helpers, the character sheet, and the sculpting of the base head
import ctypes,os,json,numpy as np
os.chdir(os.path.dirname(os.path.abspath(__file__)))
L=ctypes.CDLL('../data/to.so');WHO=json.load(open('../person.json'))
def who(part,key,default): return WHO.get(part,{}).get(key,default)
_p=lambda a:a.ctypes.data_as(ctypes.c_void_p)
def tri(f): return np.r_[f[:,[0,1,2]],f[:,[0,2,3]]]
def raster(T,W,H,deep=0):
    "T: triangles x 3 x (x, y, attributes...)"
    T=np.ascontiguousarray(T,'f4');k=T.shape[2]-2;o=np.zeros((H,W,k),'f4');a=np.zeros((H,W),'u1');L.to(_p(T),len(T),k,_p(o),_p(a),W,H,deep);return o,a>0
def perlin(P,f,seed=1): P=np.ascontiguousarray(P,'f4');o=np.zeros(P.shape[:-1],'f4');L.perlin(_p(P),ctypes.c_long(o.size),ctypes.c_float(f),seed,_p(o));return o
def cells(P,f,seed=1): P=np.ascontiguousarray(P,'f4');o=np.zeros(P.shape,'f4');L.cells(_p(P),ctypes.c_long(o.size//3),ctypes.c_float(f),seed,_p(o));return o
def fbm(P,f,n=4,seed=1): return sum(perlin(P,f*2**i,seed+i)*.5**i for i in range(n))
N1=lambda a:a/np.maximum(np.linalg.norm(a,axis=-1,keepdims=True),1e-9)
def ss(a,b,x): t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def nor(v,f): n=np.zeros_like(v);fn=np.cross(v[f[:,2]]-v[f[:,0]],v[f[:,3]]-v[f[:,1]]);[np.add.at(n,f[:,k],fn) for k in range(4)];return N1(n)
def hairline(c):
    "how far above the hairline: over the forehead, temples, sideburns, around the ears, down the neck"
    x,y,z=np.moveaxis(c,-1,0);a=np.degrees(np.arctan2(np.abs(x),z-1.));return y+float(who('hair','roundLine',0))*1.6*np.exp(-((a-43)/11)**2)-np.interp(a,[0,12,24,34,43,48,53,57,61,65,69,74,96,101,106,114,124,140,160,180],[37.6,37.5,37.4,37.1,36.2,34.6,33.0,30.6,28.4,27.9,29.6,32.7,32.7,31.0,28.4,25.8,24.4,22.8,21.9,21.6])+.28*perlin(c,1.1,7)+.16*perlin(c,3.5,8)

def sculpt(P):
    """base head -> this person's head, for any points in space (skin, hair, collar). Every step paints and finds its places on the BASE head;
    only what is sent to the page goes through here. So a new face never needs new places for lips, brows or hairline.
    Nothing moves within 2 mm of the eyeball: lids and lashes are fitted to it. Bigger eyes = a smaller face around them."""
    P=np.asarray(P,'f8');x,y,z=np.moveaxis(P,-1,0);X=np.abs(x);sg=np.sign(x);D=np.zeros_like(P);k=lambda n:float(WHO.get('sculpt',{}).get(n,0));g=lambda c,s:np.exp(-((x-c[0])/s[0])**2-((y-c[1])/s[1])**2-((z-c[2])/s[2])**2);gs=lambda c,s:np.exp(-((X-c[0])/s[0])**2-((y-c[1])/s[1])**2-((z-c[2])/s[2])**2);side=np.tanh(x/.8)
    headw=ss(11.5,16.5,y+.45*(z-6))                                                   # 0 on the neck and shoulders, 1 on the head
    low=ss(30.5,20.,y)*ss(-4,4,z)*headw;D[...,0]-=x*low*.13*k('jawNarrow')
    corner=gs((6.4,21.6,3.6),(2.2,2.8,3.4))*headw;D[...,0]-=side*corner*.55*k('jawSoft');D[...,1]+=corner*.35*k('jawSoft')
    chin=ss(26,18.5,y)*ss(3,10,z)*headw;D[...,0]-=x*chin*.17*k('chinNarrow');D[...,2]+=g((0,19.6,13.6),(2.6,1.9,2.6))*.7*k('chinForward');up=ss(23.4,18.8,y)*ss(-1,8,z)*headw;D[...,1]+=up*1.1*k('chinShort')
    D[...,1]+=ss(29,19,y)*ss(-2,6,z)*headw*1.0*k('faceShort')
    neck=(1-headw)*ss(22,19,y)*ss(10.5,14.5,y);neck=neck*ss(11,7.5,X);D[...,0]-=x*neck*.15*k('neckSlim');D[...,2]-=(z-.5)*neck*.12*k('neckSlim')
    n=g((0,26.7,14.6),(2.8,1.7,2.8));D[...,0]-=x*n*.30*k('noseNarrow');tip=g((0,26.6,15.6),(1.9,1.7,1.9));D[...,1]+=tip*.42*k('noseShort');D[...,2]-=tip*(.25*k('noseShort')+.62*k('noseSmall'));bridge=g((0,30.2,14.6),(1.1,2.3,2.0));D[...,2]-=bridge*.60*k('bridgeLow')
    m=g((0,22.95,14.0),(2.7,1.15,2.2));dy=y-22.98;D[...,1]+=np.clip(dy,-1.3,1.3)*m*.42*k('lipFull');D[...,2]+=m*.20*k('lipFull')*ss(.02,.5,np.abs(dy));D[...,0]-=x*g((0,22.95,13.2),(4.2,1.3,3.2))*.14*k('lipNarrow')
    D[...,2]-=gs((2.6,32.9,13.0),(2.9,1.1,2.4))*.42*k('browFlat');D[...,2]+=g((0,36.4,11.5),(4.6,2.5,4.5))*.38*k('foreheadRound')
    c=gs((4.7,27.2,10.6),(2.1,2.2,3.0));D[...,0]+=side*c*.26*k('cheekFull');D[...,2]+=c*.38*k('cheekFull');b=gs((5.9,29.3,9.0),(1.8,1.3,3.0));D[...,0]+=side*b*.35*k('cheekBone');D[...,2]+=b*.22*k('cheekBone')
    D[...,0]+=side*gs((7.6,33.5,6.0),(1.7,2.4,3.4))*.30*k('templeFull')
    E=np.sqrt((X-3.587)**2+(y-31.004)**2+(z-11.585)**2);D*=ss(1.48,2.5,E)[...,None];return P+D

def scalp_zone(c):
    "0..1: where hair of the head grows (base head). Paint and hair use the same one, or shaved patches show"
    x,y,z=np.moveaxis(np.asarray(c),-1,0);X=np.abs(x);e=hairline(c);w=ss(-.15,.8,e)*~((X>8.0)&(y<32.3)&(z<5)&(z>-1.2))
    if who('hair','style','short') in ('bun','tail'): w=w*(1-ss(1.2,2.4,z)*ss(5.6,6.4,X)*ss(32.7,31.9,y))   # combed back it would cross the ear
    return w

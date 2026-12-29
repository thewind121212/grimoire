# colour, fine relief and gloss of the skin -> public/{colour,normal,gloss}.webp     python 3-paint.py [size] [strip] [of how many]
import sys,time; from c import *; sk=lambda k,d:float(who('skin',k,d)); from PIL import Image; import scipy.ndimage as nd
S=int(sys.argv[1]) if len(sys.argv)>1 else 4096; Z=np.load('../data/map.npz');v,f,u,n=Z['v'],Z['f'],Z['u'],Z['n'];K=S/4096;t0=time.time()
T=np.concatenate([u[:,[0,1,2]],u[:,[0,2,3]]]);t=tri(f);o,al=raster(np.concatenate([T[:,:,[0]]*S,(1-T[:,:,[1]])*S,v[t],n[t]],2),S,S);part=int(sys.argv[2]) if len(sys.argv)>2 else -1;NS=int(sys.argv[3]) if len(sys.argv)>3 else 4;PAD=48;r0,r1=(0,S) if part<0 else (part*S//NS,(part+1)*S//NS);q0,q1=max(0,r0-PAD),min(S,r1+PAD);o,al=o[q0:q1].copy(),al[q0:q1].copy();   # big sizes are painted in four strips
P=o[...,:3];N=N1(o[...,3:]);x,y,z=P[...,0],P[...,1],P[...,2];X=np.abs(x);main=np.zeros(al.shape,bool);main[:max(0,int(S*(1-.196))-q0)]=1;main&=al
C=lambda r,g,b:(lambda c:np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4))(np.array([r,g,b])/255.);g2=lambda dx,dy,sx,sy:np.exp(-(dx/sx)**2-(dy/sy)**2)
wx=perlin(P,.9,31)*.35;wy=perlin(P,.9,32)*.35                       # nothing on a face has a straight border
Xw,yw=X+wx,y+wy; front=ss(4,9,z)*main
# --- places
lipx=np.array([0,.25,.5,1,1.5,2,2.4,2.8,3.05]);up=np.interp(X,lipx,[23.80,23.90,23.98,23.86,23.66,23.42,23.2,22.93,22.8]);dn=np.interp(X,lipx,[21.93,21.92,21.93,22.0,22.13,22.33,22.53,22.80,22.86]);edge=perlin(P,4,5)*.035
lip=ss(-.045,.045,up+edge-y)*ss(-.05,.05,y-dn-edge)*(z>11.2)*main*ss(3.02,2.8,X)
inside=(~main&al)&(y>18)&(y<33)&(z>2)&(X<5.6)                                  # mouth cavity and eye sockets
E=np.array([3.587,31.004]);p=Z['eyeL'];ang=np.arctan2(y-E[1],X-E[0]);pa=np.arctan2(p[:,1]-E[1],p[:,0]-E[0]);pr=np.hypot(p[:,0]-E[0],p[:,1]-E[1]);s_=np.argsort(pa);rd=np.interp(ang,pa[s_],pr[s_],period=2*np.pi);de=np.hypot(X-E[0],y-E[1])-rd;de=np.where((z>9)&main,de,9.) # distance outside the eye opening
margin=ss(.17,.02,de);lids=ss(1.15,.25,de);crease=np.exp(-((de-(.36))/.05)**2)*(y>E[1]+.1)
carun=g2(X-2.12,y-30.62,.26,.2)*ss(12.6,12.0,z)*(de<.6)
nose=np.clip(g2(X,y-27.1,1.9,1.5)*ss(13,14.6,z)+.6*g2(X-1.55,y-26.6,.7,.8),0,1);wing=g2(X-1.95,y-26.4,.35,.75)*front
cheek=g2(Xw-4.6,yw-27.9,2.5,2.0)*front;ear=ss(8.0,8.8,X)*ss(23.4,24.6,y)*ss(34,32.6,y)*ss(4.6,3.2,z)*ss(-3.5,-2,z)
chin=g2(Xw,yw-19.6,1.8,1.3)*front;brow=g2(X-3.6,y-32.9,2.6,.55)*front;under=g2(X-3.5,y-29.55,1.5,.55)*front*ss(.12,.5,de);sock=g2(X-2.3,y-31.6,1.0,1.0)*front*(1-lids*.3)
beard=np.clip(1.05*g2(X-.9,y-24.75,1.7,.62)+1.1*ss(22.6,21.2,yw)*ss(15.3,17.6,yw+.25*Xw)*ss(7.6,5.4,Xw)*front+.55*ss(5.2,6.4,Xw)*ss(28.4,25,yw)*ss(8.4,7,X)*ss(2.5,4.5,z),0,1)*(1-lip)*main
neck=ss(17.6,15.5,y-.35*z+4)*al
# --- colour
m0,m1,m2,m3,m4=[fbm(P,k,3,s) for k,s in((.35,1),(.9,11),(2.2,21),(6,41),(16,51))]
col=np.ones(al.shape+(3,),'f4')*C(*who('skin','tone',[208,166,150]));mul=lambda w,c:np.multiply(col,1-w[...,None]*(1-np.array(c,'f4')),out=col)
mul(np.clip(.95*cheek*(.8+.8*m1)+0.62*nose*(.85+.5*m2)+.75*wing+1.15*ear+.45*chin,0,1.4)*sk('blush',1),(1.0,.80,.79))       # blood
mul(ss(33.4,35.5,y)*front*.7,(1.0,1.0,.93));mul(np.clip(beard,0,1)*.75*sk('beard',1),(.86,.90,.96));mul(np.clip(sock+.8*under,0,1)*sk('underEye',1),(.90,.82,.83));mul(lids*.55,(.93,.80,.80));mul(margin*.8,(.98,.72,.70));mul(np.exp(-((de-.10)/.10)**2)*ss(E[1]-.25,E[1]+.15,y)*float(who('eyes','liner',0)),(.16,.11,.10));mul(neck*.6,(.97,.95,.92))
mott=.55*m1+.5*m2+.35*m3;col*=np.stack([1+.045*mott,1-.095*mott-.03*m4,1-.12*mott-.03*m4],2);col*=(1+.03*m0)[...,None]
hm=scalp_zone(P)*ss(-.2,1.6,hairline(P))*main*(X<8.6);hd=cells(P,7.5,121);mul(hm*(.80+.20*ss(.32,.18,hd[...,0])),(.15,.13,.13))
# small brown spots and a few moles, blood near the surface
c1=cells(P,1.7,61);sp=ss(.105,.045,c1[...,0]*(1+.7*m4))*(c1[...,2]>.62)*front;mul(sp*.40*sk('spots',1)*(.5+c1[...,2]),(.72,.58,.50));c2=cells(P,.33,67);mole=ss(.024,.014,c2[...,0]*(1+.3*m4))*(c2[...,2]>.6)*main;mul(mole*(1-lip)*.9*(c2[...,2]>1-.4*sk('spots',1)),(.36,.24,.20));c3=cells(P,1.1,71);mul(ss(.12,.03,c3[...,0])*(c3[...,2]>.75)*front*.5,(1.02,.78,.78))
# lips: rose, darker to the inside, with fine lines
ln=perlin(np.stack([x*9+m3*.6,y*1.3,z*1.2],2),1.,81);ln2=perlin(np.stack([x*22+m3,y*2.4,z*2],2),1.,83);seam=np.exp(-((y-np.interp(X,[0,.5,1.2,2.4,2.9],[22.98,23.02,23.03,22.9,22.88]))/.16)**2)
lc=C(*who('lips','tone',[190,126,117]))*(1+.10*m2+.08*m3)[...,None]*(1-.16*np.clip(-ln,0,1)-.08*np.clip(-ln2,0,1))[...,None]*(1-.35*seam)[...,None]**np.array([.8,1.2,1.1]);lc*=np.where(y>23,.90,1.03)[...,None]
wl=np.clip(lip*float(who('lips','strength',.84)),0,1);col=col*(1-wl[...,None])+lc*wl[...,None]
w=np.clip(carun,0,1)[...,None];col=col*(1-w*.8)+C(206,120,112)*w*.8;wi=(inside*ss(12.0,13.2,z)*(y<26)*(X<3.2))[...,None];mc=C(70,24,24)*(1-wi)+C(182,112,105)*wi;w=inside[...,None];col=np.where(w,mc,col)
# --- relief in centimetres
pore_w=np.clip(nose*1.25+.85*g2(X-3.1,y-28.0,1.7,1.7)*front+.45*ss(32.6,34,y)*g2(X,y-35.5,5,3.2)*front+.5*chin+.18*front,0,1.25)*(1-lip)*(1-lids)*(1-margin)*sk('pores',1)
q=P+np.stack([m3,m4,m3-m4],2)*.02;pa_=cells(q,11.5,91);pb=cells(q,8.2,95);por=np.exp(-(pa_[...,0]/.21)**2)*(.35+.9*pa_[...,2]);por2=np.exp(-(pb[...,0]/.20)**2)*(pb[...,2]>.45)*pb[...,2];cl=cells(q,17,99);fine=-np.exp(-((cl[...,1]-cl[...,0])/.13)**2)
H=-pore_w*(.0052*por+.0060*por2)*(1-.3*beard)+.0011*fine*(1-lip*.7)*ss(.02,.2,de)+.0016*m4*(1-lip)+.0030*m3*(1-lip)
wr=lambda a:np.exp(-(a/.16)**2)                                      # thin folds follow the zero lines of a stretched noise
LN=sk('lines',1);H-=LN*.0060*under*wr(perlin(np.stack([x*.5,y*3.6+.35*(X-3.5)**2,z*.5],2),1.,101))+LN*.0045*lids*(y>E[1])*wr(perlin(np.stack([x*.7,de*7,z*.0],2),1.,103))
H-=LN*.0050*g2(X-6.0,y-31.0,.9,1.1)*front*wr(perlin(np.stack([(X-5)*.6,(y-31)*3.4/(1+np.maximum(X-5,0)*.8),0*x],2),1.,105))
H-=LN*.0040*ss(33.6,34.6,y)*ss(39.5,37,y)*g2(X,0,5,1)*front*np.exp(-(perlin(np.stack([x*.22,y*.85,z*0],2),1.,107)/.05)**2)
H+=lip*(.5+.5*LN)*(.0075*ln+.0040*ln2-.0060*wr(ln)*1.)+mole*.012*(c2[...,2]>1-.4*sk('spots',1));H-=LN*neck*.0035*wr(perlin(np.stack([x*.3,y*1.5,z*.3],2),1.,109));H=np.where(al,H,0)
Pu=np.gradient(P,axis=1);Pv=-np.gradient(P,axis=0);a=(Pu*Pu).sum(2);b=(Pu*Pv).sum(2);d=(Pv*Pv).sum(2);det=np.maximum(a*d-b*b,1e-14);M=np.sqrt(np.maximum(d,a)/det);hu=np.gradient(H,axis=1);hv=-np.gradient(H,axis=0);ok=nd.binary_erosion(al,iterations=2)&(M<2500)
nm=np.stack([np.where(ok,-hu*M,0),np.where(ok,-hv*M,0),np.ones(al.shape)],2);nm[...,:2]=np.clip(nm[...,:2],-1.2,1.2);nm=N1(nm)
col*=(1-.30*np.clip(pore_w*(por*.6+por2*.8),0,1))[...,None]**np.array([.7,1.,1.05]);col=np.clip(col,0,1)
# --- gloss: oily in the middle of the face, wet at the lid edge
oil=np.clip(nose+.7*g2(X,y-35.3,3.6,2.4)*front+.35*chin+.4*g2(X-3.6,y-28.9,1.5,1.0)*front,0,1);ro=.56-.13*oil+.05*m2+.06*m4+.06*pore_w*(por+por2);ro=ro*(1-lip)+(.43-.12*sk('gloss',0)+.06*ln)*lip;ro=ro*(1-margin*.6)+.24*margin*.6;ro=np.where(carun>.35,.2,ro);ro=np.where(inside,.28,ro)
thin=np.clip(1.0*ear+.55*wing+.35*nose+.5*lids+.6*lip,0,1)            # light shines through here
enc=lambda c:np.where(c<=.0031308,c*12.92,1.055*np.maximum(c,1e-6)**(1/2.4)-.055)
u8=lambda a:(np.clip(a[r0-q0:r1-q0],0,1)*255+.5).astype('u1');out=dict(colour=u8(enc(col)),normal=u8(nm*.5+.5),gloss=u8(np.stack([thin,ro,np.clip(1-lip-margin,0,1)],2)),al=al[r0-q0:r1-q0])
W='../data/strip';np.savez(f'{W}{part}.npz',**out);print('part',part,round(time.time()-t0),'s')

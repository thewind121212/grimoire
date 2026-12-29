# every hair is a thread of points -> public/hair.bin      kinds: 0 lash, 1 brow, 2 head, 3 beard stubble, 4 down on the skin
from c import *; import json,sys
from scipy.spatial import cKDTree
rng=np.random.default_rng(5);Z=np.load('../data/map.npz');v,f,n=Z['v'],Z['f'],Z['n'];main=Z['main'];t=tri(f);tm=np.r_[main,main];area=np.linalg.norm(np.cross(v[t[:,1]]-v[t[:,0]],v[t[:,2]]-v[t[:,0]]),axis=1)/2
KD=cKDTree(v)
def roots(dens,N):
    "N roots spread over the skin, as often as dens(place, normal) says"
    c=v[t].mean(1);w=area*dens(c,N1(n[t].mean(1)))*tm;i=rng.choice(len(t),N,p=w/w.sum());a,b=rng.random((2,N));s=a+b>1;a[s],b[s]=1-a[s],1-b[s];W=np.stack([1-a-b,a,b],1);return (v[t[i]]*W[...,None]).sum(1),N1((n[t[i]]*W[...,None]).sum(1)),t[i][np.arange(N),W.argmax(1)]
def out_of_head(p,least):
    "push points out of the head: least = distance to the skin that must remain"
    d,i=KD.query(p.reshape(-1,3),k=3,workers=6);h=((p.reshape(-1,1,3)-v[i])*n[i]).sum(2).mean(1);nn=N1(n[i].sum(1));push=np.maximum(np.broadcast_to(least,p.shape[:-1]).reshape(-1)-h,0)*(d[:,0]<2.5);return p+(nn*push[:,None]).reshape(p.shape)
K=[];g2=lambda a,b,s,q:np.exp(-(a/s)**2-(b/q)**2)
def add(P,w,kind,root,shade): K.append((P.astype('f4'),np.asarray(w,'f4'),kind,root,np.asarray(shade,'f4')));print('kind',kind,'threads',len(P),'points each',P.shape[1])
E=np.array([3.587,31.004,11.585]);RAD=1.335
def lashes():
    p=Z['eyeL'][:-1];c=p-E[:2];i0,i1=p[:,0].argmin(),p[:,0].argmax();a,b=sorted((i0,i1));A=p[a:b+1];B=np.r_[p[b:],p[:a+1]];up,lo=(A,B) if A[:,1].mean()>B[:,1].mean() else (B,A)
    fr=v[(v[:,2]>11)&(np.abs(v[:,0]-E[0])<3)&(np.abs(v[:,1]-E[1])<2)];ids=np.where((v[:,2]>11)&(np.abs(v[:,0]-E[0])<3)&(np.abs(v[:,1]-E[1])<2)&(n[:,2]>.0))[0]
    for upper,line,N,L0 in((1,up,210,.86),(0,lo,95,.42)):
        line=line[np.argsort(line[:,0])];s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(line,axis=0),axis=1))];q=np.sort((np.arange(N)+rng.random(N)*.9)/N);q=.02+.965*q;clump=np.round(q*N/3.2)/(N/3.2);x=np.interp(q*s[-1],s,line[:,0]);y=np.interp(q*s[-1],s,line[:,1]);xc=np.interp(np.clip(clump,0,1)*s[-1],s,line[:,0])
        r=RAD+.05+rng.random(N)*.045;y=y+(1 if upper else -1)*(.012+rng.random(N)*.035);z=np.sqrt(np.maximum(r*r-(x-E[0])**2-(y-E[1])**2,.02))+E[2];R0=np.stack([x,y,z],1);u=(x-E[0])/1.3
        ln=L0*float(who('eyes','lash',1))*(.62+.38*np.sin(np.pi*np.clip(q*.92+.10,0,1)))*(.72+.5*rng.random(N))*(1+.18*np.clip(u,0,1))
        side=u*.62+(xc-x)*2.2+rng.normal(0,.09,N);el0=(-.28 if upper else -.40)+rng.normal(0,.07,N);el1=(1.02 if upper else -1.0)+rng.normal(0,.10,N)+(xc-x)*0
        P=[R0];M=10
        for k in range(M):
            w=(k+.5)/M;e=el0+(el1-el0)*w**.85;d=N1(np.stack([np.sin(side*(1+.25*w))*np.cos(e),np.sin(e),np.cos(side*(1+.25*w))*np.cos(e)],1));P.append(P[-1]+d*(ln/M)[:,None])
        P=np.stack(P,1);root=ids[cKDTree(v[ids]).query(R0)[1]]
        for sg in(1,-1):
            Q=P.copy();Q[...,0]*=sg;Q+=rng.normal(0,.004,(N,1,3));rt=root if sg>0 else KD.query(v[root]*[-1,1,1])[1];add(Q,(.0062 if upper else .0044)*(.8+.4*rng.random(N)),0 if upper else 5,rt,rng.random(N))
def brows():
    # the middle line of the brow, its half height and the way the hairs lie
    xs=np.array([1.25,1.8,2.6,3.5,4.4,5.2,5.9,6.35]);yc=np.array([32.32,32.52,32.78,33.02,33.16,33.05,32.70,32.36]);hh=np.array([.22,.36,.42,.40,.33,.24,.14,.06]);dn=np.array([.45,.85,1.,1.,1.,.95,.8,.4]);yc=yc+who('brows','lift',0)+who('brows','arch',0)*np.array([0,.1,.4,.8,1.,.8,.3,0]);hh=hh*who('brows','thick',1);an=np.radians([78,62,40,22,6,-12,-27,-34])
    def dens(c,nn): X=np.abs(c[:,0]);e=(c[:,1]-np.interp(X,xs,yc))/np.interp(X,xs,hh);return (X>1.15)*(X<6.45)*(c[:,2]>8)*np.interp(X,xs,dn)*np.exp(-np.abs(e)**2.6)*np.where(e>0,.9,1.)
    N=int(who('brows','count',1700));R0,nn,root=roots(dens,N);X=np.abs(R0[:,0]);sg=np.sign(R0[:,0]);e=(R0[:,1]-np.interp(X,xs,yc))/np.interp(X,xs,hh);a=np.interp(X,xs,an)-.42*np.clip(e,-1,1)*np.interp(X,[1.2,2.4,4],[.2,1,1])+rng.normal(0,.13,N);d=np.stack([sg*np.cos(a),np.sin(a),0*a],1);d=N1(d-nn*(d*nn).sum(1,keepdims=True))
    ln=np.interp(X,[1.2,1.8,3.5,5.5,6.4],[.42,.62,.80,.66,.40])*float(who('brows','long',1))*(.65+.6*rng.random(N));P=[R0-nn*.01];M=7;lift=.42+.2*rng.random(N);bend=-.35*sg+rng.normal(0,.25,N);o=np.cross(nn,d)
    for k in range(M): w=(k+.5)/M;P.append(P[-1]+N1(d+nn*(lift*(1-1.25*w))[:,None]+o*(bend*w*.5)[:,None])*(ln/M)[:,None])
    add(out_of_head(np.stack(P,1),np.linspace(0,.035,M+1)[None]),.0046*(.7+.5*rng.random(N)),1,root,rng.random(N))
def beard():
    def dens(c,nn):
        X=np.abs(c[:,0]);y=c[:,1];z=c[:,2];m=1.0*g2(X-.95,y-24.75,1.5,.42)*(y>24.05)+.9*ss(21.5,20.4,y)*ss(16.6,18.2,y+.2*X)*g2(X,0,3.3,1)+.33*ss(22.6,21,y)*ss(16.4,18.4,y+.25*X)*ss(7.6,5.6,X)*ss(3,6,z)+.35*ss(6.0,6.9,X)*ss(29.5,27,y)*ss(8.3,7.4,X)*ss(1.4,2.6,z)*ss(6.4,5,z);return np.clip(m,0,1)*(z>1)
    N=int(9000*who('skin','beard',1));
    if N<50: return
    R0,nn,root=roots(dens,N);a=rng.normal(0,.5,N);d=np.stack([np.sin(a)*.5+R0[:,0]*.05,-np.cos(a),0*a],1);d=N1(d-nn*(d*nn).sum(1,keepdims=True));ln=.055+.075*rng.random(N);P=np.stack([R0+(nn*.55+d*.8)*(ln*k/2)[:,None] for k in range(3)],1);add(P,.0042*(.7+.5*rng.random(N)),3,root,rng.random(N))
def down():
    def dens(c,nn): X=np.abs(c[:,0]);y=c[:,1];return (c[:,2]>3)*(y>17)*(y<37)*(.35+g2(X-6,y-26,2.5,5))*((X-3.59)**2/2.6+(y-31)**2/1.0>1)*(1-(np.abs(y-23)<1.1)*(X<3))
    N=16000;R0,nn,root=roots(dens,N);X=R0[:,0];d=np.stack([np.sign(X)*.7+rng.normal(0,.3,N),-.7+rng.normal(0,.3,N)+(R0[:,1]>34)*1.2,0*X-.2],1);d=N1(d-nn*(d*nn).sum(1,keepdims=True));ln=.10+.16*rng.random(N);P=np.stack([R0+d*(ln*k/3)[:,None]+nn*(ln*(.45*k/3-.3*(k/3)**2))[:,None] for k in range(4)],1);add(P,.0016*np.ones(N),4,root,rng.random(N))
def scalp_place(c,nn): e=hairline(c);return scalp_zone(c)*(nn[:,1]>-.75)*(1+.6*np.exp(-(e/1.2)**2))
def lying(p,least,top=.9):
    "keep threads outside the head but let them lie on it: also says how far each point is from the skin and which way is out"
    d,i=KD.query(p,k=3,workers=6);h=((p[:,None]-v[i])*n[i]).sum(2).mean(1);nn=N1(n[i].sum(1));near=d[:,0]<3.5;p=p+nn*(np.maximum(least-h,0)*near)[:,None];return p,np.where(near,np.maximum(h,least),9.),nn
def cut(P,upto,M):
    "keep each thread up to its own point 'upto' (a number of steps, with fractions) and spread M+1 points over it"
    N,K=P.shape[:2];t=np.linspace(0,1,M+1)[None]*np.clip(upto,1.5,K-1.001)[:,None];i=t.astype(int);f=(t-i)[...,None];r=np.arange(N)[:,None];return P[r,i]*(1-f)+P[r,i+1]*f
def locks(P,size,strength,only=None):
    "ends of neighbouring hairs come together"
    N,M=P.shape[0],P.shape[1]-1;key=np.floor(cells(P[:,0],size,23)[...,2]*99999).astype(int);o=np.argsort(key);uq,st=np.unique(key[o],return_index=True);cnt=np.diff(np.r_[st,N]);mean=np.add.reduceat(P[o],st)/cnt[:,None,None];mm=np.empty_like(P);mm[o]=np.repeat(mean,cnt,axis=0);near=np.exp(-np.linalg.norm(mm[:,0]-P[:,0],axis=1)/.9);w=(np.linspace(0,1,M+1)[None]**1.3*(strength*near*(.6+.6*rng.random(N)))[:,None]);w=w if only is None else w*only[:,None];return P*(1-w[...,None])+mm*w[...,None]
def loose():
    """bob, long: parted, lies over the skull, falls outside the ears, cut at the height 'endsAt' (cm, base head: 22 jaw, 18 bob, 6 long)"""
    N=int(who('hair','count',110000));R0,nn,root=roots(scalp_place,N);part=float(who('hair','part',-1.2));end=float(who('hair','endsAt',18));wave=float(who('hair','wave',.25));q=R0[:,0]-part-.25*perlin(R0,.9,61);sg=np.where(q>0,1.,-1.)
    cid=cells(R0,1.1,17)[...,2];lift=.06+.95*rng.random(N)**1.3*ss(30,37,R0[:,1])+.35*rng.random(N);p=R0-nn*.02;P=[p];STEP=.55;K=int((44-end)/STEP*1.05)+14;d=N1(nn*.8+np.stack([sg*.9,0*q,-.15+0*q],1));ph=cid*6.28;done=np.full(N,float(K-1));stop=end+rng.normal(0,.35,N)-1.0*(rng.random(N)<.12)*rng.random(N)*4+(cid-.5)*.5
    for k in range(K):
        x,y,z=p.T;over=ss(35.5,39.5,y+.15*np.abs(x));face=ss(-1,4.5,z)*ss(37.5,34,y)*ss(10.2,8.2,np.abs(x))*ss(16,21,y)
        want=np.stack([sg*(1.15*over+1.7*face),-1.0+0*x+.55*over,-(.16*over+1.25*face)],1)+np.stack([np.sin(ph+y*.42)*wave*.35,0*x,np.cos(ph*1.7+y*.42)*wave*.35],1)*(1-over)[:,None]
        bend=ss(end+4,end,y)*float(who('hair','inward',.5));want-=np.stack([sg,0*x,.3*np.sign(z)],1)*bend[:,None]*.8
        d=N1(d*.55+N1(want)*.6+rng.normal(0,.025,(N,3)));p2,h,o=lying(p+d*STEP,lift);hug=ss(26.5,31,y)*(h<9);p2=p2-o*(np.maximum(h-lift,0)*.8*hug)[:,None];far=(h<9)[:,None];d=N1(np.where(far,d-o*np.minimum((d*o).sum(1,keepdims=True),0)*.9,d));p=p2;P.append(p);new=(p[:,1]<stop)&(done>K-1.5);done[new]=k+1
    P=cut(np.stack(P,1),done,26);P[:,1:-1]=.25*P[:,:-2]+.5*P[:,1:-1]+.25*P[:,2:];P=locks(P,1.5,.55);fly=rng.random(N)<float(who('hair','wisps',.02));P[fly]+=(np.linspace(0,1,27)[None]**2)[...,None]*rng.normal(0,.5,(fly.sum(),1,3));P=out_of_head(P,np.linspace(0,.9,27)[None]*lift[:,None]*.8);print('threads that never reach their end',(done>K-1.5).sum());add(P,.0082*(.65+.7*rng.random(N)),2,root,rng.random(N))
def gathered():
    """bun, tail: combed back over the skull to one point, held there, then a coil or a hanging tail"""
    N=int(who('hair','count',110000));R0,nn,root=roots(scalp_place,N);style=who('hair','style','bun');TIE=np.array(who('hair','tie',[0,26.0,-6.3]),float);part=float(who('hair','part',-1.2));q=R0[:,0]-part-.2*perlin(R0,.9,61);sg=np.tanh(q/.5);wisp=(rng.random(N)<float(who('hair','wisps',.02)))&(R0[:,2]>3)&(hairline(R0)<1.4)
    cid=cells(R0,1.5,17)[...,2];lift=.05+(.55*rng.random(N)+.55*ss(.25,.75,rng.random(N)))*ss(30,38,R0[:,1])+.22*rng.random(N)+.16*(cid-.5);lift=np.maximum(lift,.04);fr0=ss(0,5,R0[:,2]);p=R0-nn*.02;P=[p];STEP=.55;K=62;d=N1(nn*.18+np.stack([sg*.6*fr0,0*q+.3*fr0,-.5*fr0],1)+N1(TIE-R0)*(1-fr0)[:,None]);held=np.full(N,float(K));ph=rng.random(N)*6.28;rr=np.sqrt(rng.random(N))
    for k in range(K):
        x,y,z=p.T;to=TIE-p;dist=np.linalg.norm(to,axis=1);front=ss(1.5,7,z);early=np.exp(-k/7.)
        want=N1(to)+np.stack([sg*.95*front*early+np.sign(x)*.30*front,-.10*front+.10*early,-.55*front],1);ear=ss(-1,1.2,z)*ss(33.3,32.3,y)*ss(6.3,7.3,np.abs(x));want=N1(want)*(1-ear[:,None])+np.stack([0*x,1.+0*x,-.35+0*x],1)*ear[:,None];d=N1(d*.62+N1(want)*.5+rng.normal(0,.012,(N,3)));p2,h,o=lying(p+d*np.minimum(STEP,np.maximum(dist-.5,.0))[:,None],lift*np.minimum(1,.25+dist/7));d=N1(d-o*((d*o).sum(1,keepdims=True)*(h<2)[:,None])*.7);p=p2;P.append(p);new=(dist<1.05)&(held>K-.5);held[new]=k+1
    print('threads that never reach the tie',(held>K-.5).sum());A=cut(np.stack(P,1),held,17);w=np.linspace(0,1,18)[None,:,None]**6;A=A*(1-w)+(TIE+np.stack([np.cos(ph)*rr*.55,np.sin(ph)*rr*.55,0*ph],1))[:,None]*w
    if style=='bun':
        # a coil lying against the back of the head; each strand keeps its place in the rope and turns with it
        R=float(who('hair','bun',2.7));C=TIE+[0,.2,-.75];M=20;t=np.linspace(0,1,M+1)[1:];st=np.floor(rng.random(N)*3)/3*6.283;tm=st[:,None]+t[None]*6.283*1.15;ang=ph[:,None]+t[None]*4.4+st[:,None];rad=(R*(.62+.10*np.sin(st)))[:,None];mr=(rr*R*.46)[:,None]*ss(0,.12,t)[None]*(1-.25*ss(.85,1,t))[None];a=rad*ss(0,.10,t)[None]+mr*np.cos(ang);B=np.stack([C[0]+np.cos(tm)*a*1.12,C[1]+np.sin(tm)*a,C[2]-.55*ss(0,.1,t)[None]+mr*np.sin(ang)*.95-(1-(a/(R*1.3))**2).clip(0)*.35],2);B+=rng.normal(0,.02,B.shape)
    else:
        M=24;t=np.linspace(0,1,M+1)[1:];Lt=float(who('hair','tail',24))*(.80+.28*rng.random(N)-.25*(rng.random(N)<.15)*rng.random(N));s=t[None]*Lt[:,None];fat=(.55+1.45*ss(0,.28,t)-.95*ss(.55,1,t))[None]*rr[:,None];wv=float(who('hair','wave',.25));out=1.9*(1-np.exp(-s/2.2));B=np.stack([TIE[0]+np.cos(ph)[:,None]*fat+wv*.7*np.sin(s*.45+cid[:,None]*2),TIE[1]-np.maximum(s-1.3*(1-np.exp(-s/1.6)),0)+np.sin(ph)[:,None]*fat*.35,TIE[2]-out+np.sin(ph)[:,None]*fat*.75+wv*.4*np.cos(s*.4)],2)
        sh=B.shape;b,h,o=lying(B.reshape(-1,3),(.25+.9*rr[:,None]*np.ones(M)).reshape(-1));B=b.reshape(sh)
    P=np.concatenate([A,B],1);P[:,1:-1]=.25*P[:,:-2]+.5*P[:,1:-1]+.25*P[:,2:];P[:,1:18]=out_of_head(P[:,1:18],lift[:,None]*.6*np.ones(17)[None])
    # the band that holds it, and a few short hairs left free at the temples
    keep=~wisp;add(P[keep],.0080*(.65+.7*rng.random(keep.sum())),2,root[keep],rng.random(keep.sum()))
    W=np.where(wisp)[0]
    if len(W):
        p=R0[W];d=N1(nn[W]*.7+np.stack([np.sign(p[:,0])*.7,0*p[:,0],0*p[:,0]+.1],1));Q=[p];Lw=(4+6*rng.random(len(W)))/18;c=cells(R0[W],.8,9)[...,2]*6.28
        for k in range(18): d=N1(d*.75+np.stack([np.sign(p[:,0])*.10*(k<5)+.16*np.sin(k*.4+c),-.75+0*c,.05*np.cos(k*.45+c)-.12],1)*.45);p=p+d*Lw[:,None];Q.append(p)
        Q=out_of_head(np.stack(Q,1),np.linspace(0,.35,19)[None]*np.ones((len(W),1)));add(Q,.0050*(.6+.6*rng.random(len(W))),2,root[W],rng.random(len(W)))
def scalp():
    # hairline: height over the forehead, back to the temples, in front of and around the ears, down the neck
    N=int(who('hair','count',120000));R0,nn,root=roots(scalp_place,N);x,y,z=R0.T;X=np.abs(x);top=ss(35.6,38.6,y+.35*np.maximum(z,0)-.25*np.maximum(-z,0));e=hairline(R0)
    part=float(who('hair','part',-3.3))+.55*perlin(R0,.8,61)+.35*perlin(R0,2.6,63)+rng.normal(0,.22,N)*ss(4,-1,z);q=x-part
    L=.42+ss(25,35.5,y)*1.5;L=L*(1-top)+top*(3.0+2.4*ss(37,41,y)+4.0*ss(2,8,z)-.6*ss(-1,-7,z));L*=.78+.36*rng.random(N);L*=ss(-.3,1.3,e)*.75+.25;short=rng.random(N)<.10;L[short]*=.55
    cp=R0+0.;cid=cells(R0,.95,17)[...,2];cid2=cells(R0,2.1,19)[...,2]                        # locks: neighbours share their way
    th=(cid-.5)*.75+(cid2-.5)*.45+rng.normal(0,.10,N)
    # at the front parted and combed to the sides and a little back; behind, everything turns out of a whorl
    ftz=ss(-2.5,3.5,z);wh=np.stack([x+1.2,z+3.4],1);wh/=np.linalg.norm(wh,axis=1,keepdims=True)+1e-6;wh=wh+.55*np.stack([-wh[:,1],wh[:,0]],1)
    sx=np.tanh(q/.55);sweep=np.stack([sx*ftz+wh[:,0]*(1-ftz),0*x,(-.18-.10*np.abs(sx))*ftz+wh[:,1]*(1-ftz)],1);back=np.stack([.10*np.sign(x),-1.+0*x,-.45+0*x],1);d=N1(sweep)*top[:,None]+back*(1-top)[:,None];c_,s_=np.cos(th),np.sin(th);d=np.stack([d[:,0]*c_+d[:,2]*s_,d[:,1],-d[:,0]*s_+d[:,2]*c_],1);d=N1(d-nn*(d*nn).sum(1,keepdims=True))
    M=15;front=np.exp(-((z-8.2)/3.0)**2)*top;rise=(.62*top+.16)+1.25*front*ss(-6.5,-1,x);p=R0-nn*.03;P=[p];dirr=N1(nn*rise[:,None]+d*.75);cu=(cid-.5)*1.1+rng.normal(0,.35,N);curl=np.cross(nn,d)
    fr=0*x
    for k in range(M):
        w=k/M;grav=np.array([0,-1.,0]);dirr=N1(dirr+(d*.30*(1-.5*fr)[:,None]+grav*(.09+.34*w)*(.35+.65*top)[:,None]+curl*(cu*.11)[:,None]+np.stack([0*x,0*x,.16*fr],1)+rng.normal(0,.028,(N,3)))*(15/M));p=p+dirr*(L/M)[:,None];P.append(p)
    P=np.stack(P,1);hgt=np.linspace(0,1,M+1)[None]**.7*(.05+(.95*top+1.25*front*ss(-7,-2,x))*rng.random(N)**.7+.16*rng.random(N))[:,None]
    for _ in range(2): P=out_of_head(P,hgt)
    P[:,1:-1]=.25*P[:,:-2]+.5*P[:,1:-1]+.25*P[:,2:]
    # ends of a lock come together
    key=np.floor(cells(R0,1.7,23)[...,2]*9999).astype(int);o=np.argsort(key);uq,st=np.unique(key[o],return_index=True);mean=np.add.reduceat(P[o],st)/np.diff(np.r_[st,N])[:,None,None];mm=np.empty_like(P);mm[o]=np.repeat(mean,np.diff(np.r_[st,N]),axis=0);near=np.exp(-np.linalg.norm(mm[:,0]-R0,axis=1)/.9);w=(np.linspace(0,1,M+1)[None]**1.5*(.55*top*near*(.6+.6*rng.random(N)))[:,None])[...,None];P=P*(1-w)+mm*w;P=out_of_head(P,hgt*.8)
    # single hairs that go their own way
    fly=rng.random(N)<.035;P[fly]+=(np.linspace(0,1,M+1)[None]**2)[...,None]*rng.normal(0,.55,(fly.sum(),1,3))*L[fly][:,None,None]/6;P=out_of_head(P,hgt*.5)
    add(P,(.0082*top+.0070*(1-top))*(.65+.7*rng.random(N)),2,root,rng.random(N))
lashes();brows();beard();down();{'short':scalp,'bob':loose,'long':loose,'bun':gathered,'tail':gathered}[who('hair','style','short')]()
B=[];J=[];at=0
for P,w,kind,root,sh in K:
    if kind==2: w=w*(.42+.58*ss(-.2,2.2,hairline(P[:,0])))      # finer hair along the hairline, no hard edge
    P=sculpt(P);N,M=P.shape[:2];off=P-P[:,:1];q=np.abs(off).max();head=np.concatenate([P[:,0],w[:,None]],1).astype('f4');pts=np.round(off/q*32767).astype('i2');b=[head.tobytes(),pts.tobytes(),root.astype('u4').tobytes(),(sh*255).astype('u1').tobytes()];b=[x+b'\0'*(-len(x)%4) for x in b];J.append({'kind':int(kind),**({'look':{'root':who('hair','root',[.0075,.0055,.0046]),'tip':who('hair','tip',[.019,.0128,.0095])}} if kind==2 else {}),'n':N,'m':M,'q':float(q),'at':[at+sum(len(x) for x in b[:i]) for i in range(4)]});B+=b;at+=sum(map(len,b))
open('../public/hair.bin','wb').write(b''.join(B));json.dump(J,open('../public/hair.json','w'));print('MB',round(at/1e6,1))

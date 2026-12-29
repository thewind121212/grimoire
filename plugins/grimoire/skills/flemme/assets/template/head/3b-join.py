# join the strips; colour runs over the borders of the layout -> public/*.webp      python 3b-ghep.py [number of strips]
from c import *; import sys,scipy.ndimage as nd,concurrent.futures as cf; from PIL import Image
W='../data/strip';Q=[np.load(f'{W}{i}.npz') for i in (range(int(sys.argv[1])) if sys.argv[1:] else [-1])];al=np.concatenate([q['al'] for q in Q]);i=nd.distance_transform_edt(~al[::2,::2],return_distances=False,return_indices=True);S=al.shape[0]
def one(k,q):
    a=np.concatenate([p[k] for p in Q]);g=a[np.minimum(i[0]*2,S-1),np.minimum(i[1]*2,S-1)].repeat(2,0).repeat(2,1);a=np.where(al[...,None],a,g);Image.fromarray(a).save(f'../public/{k}.webp',quality=q,method=4)
with cf.ThreadPoolExecutor(3) as ex: list(ex.map(lambda a:one(*a),[('colour',92),('normal',94),('gloss',88)]))
print('joined',S)

"""The far view of this place: land, roads, what stands where. Write this file anew for every scene; the example is a valley with a village and a wood on the slope behind it. far.py makes the picture of it.
Every thing named in THINGS is a finished object of ende in things/<id>. Nothing is drawn here."""
import math
from land import *
EYE = (0., 1.58, 0.)              # metres: where most people stand when they look out
SUN = (.62, .46, .30)             # direction to the sun; from the side and a little behind the viewer the distance has light and shade, against it only shade
THINGS = ['far-house', 'far-tree', 'far-bush']   # folders in things/; a set (createObject returns set: true) gives several different ones
SKY = None                        # a CC0 sky picture (.hdr) with clouds, for instance photos-real/sky.hdr; None: a clear sky
MIST = dict(far=5200., low=22., base=-26.)       # metres at which most of the colour is gone; thicker near the ground below base + low
AIR, AIR_SUN = (.27, .36, .49), (.66, .56, .44)  # colour of the air, and towards the sun
# bare surfaces of the land: name, photo (photos-real/<it>, CC0) or None, metres one photo covers, colour that is multiplied in
SURFACES = [('grass', None, 4.3, (.10, .16, .045)), ('wood floor', None, 4.7, (.045, .06, .028)), ('earth', None, 3.7, (.21, .11, .06)), ('road', None, 3., (.13, .125, .12))]
ROADS = Roads([([(-190, 200), (-120, 180), (-40, 150), (40, 158), (110, 130), (200, 150)], 2.2), ([(-40, 150), (-20, 200), (-46, 260)], 1.6)])
far = lambda x, z: np.hypot(x - EYE[0], z - EYE[2])
def height(x, z):  # the place itself stands near 0; in front the land falls into the valley, then climbs
    r = far(x, z); front = S((z / (r + 1e-6) + .3) / .8); h = -.3 - 24 * S((r - 14) / 80) * front + 10 * S((r - 14) / 80) * (1 - front) + 1.2 * (fbm(x / 13, z / 13) - .5) * S((r - 14) / 12)
    h = h + S((r - 230) / 380) * (20 + 90 * fbm(x / 240 + 3, z / 240, 4)); return h + S((r - 900) / 1400) * (40 + 560 * ridge(x / 1700 + 5, z / 1700 + 2) ** 2.4)
def wood(x, z): r = far(x, z); return S((r - 235 + 120 * (fbm(x / 95 + 2, z / 95 + 6, 4) - .5)) / 45) * (1 - S((fbm(x / 150 + 9, z / 150, 3) - .52) / .04) * .9)  # 0..1: how thick the trees stand
def plan(L):
    R = L.R
    for x, z, t in ROADS.beside(19, (8, 13), R):
        if ROADS(x, z) > 5: L.stand('far-house', x, z, t)
    print('##', len(L.pads), 'houses')
    for r0, r1, step, size in [(40, 300, 6.5, (.65, 1.05)), (300, 800, 7.5, (.8, 1.2)), (800, 1800, 13., (1.1, 1.5))]: x, z = L.ring(r0, r1, step); L.scatter('far-tree', x, z, wood(x, z) * (L.inside(x, z) > 4) * (ROADS(x, z) > 3), size)
    x, z = L.ring(60, 320, 8.); d, q = L.inside(x, z), ROADS(x, z); L.scatter('far-tree', x, z, (d > 3) * (q > 2) * S((fbm(x / 34 + 5, z / 34, 3) - .5) / .08) * .7, (.45, .8))
    x, z = L.ring(45, 320, 3.2); d, q = L.inside(x, z), ROADS(x, z); L.scatter('far-bush', x, z, (d > .6) * (q > .5) * (.10 + .5 * (d < 2.5) + .3 * (q < 2.4)), (.5, 1.2))
def cover(L, X, Z):  # how much of each surface after the first lies where, 0..1
    d, q, n = L.inside(X, Z), ROADS(X, Z), fbm(X / 3.1, Z / 3.1, 3); earth = np.maximum(S(.6 - d / .8 + (n - .5) * 1.4), .8 * S(1 - q / 1.1 + (n - .5))); return [np.maximum(wood(X, Z), .95 * S((far(X, Z) - 700) / 500)), earth, S(.5 - q / .3)]

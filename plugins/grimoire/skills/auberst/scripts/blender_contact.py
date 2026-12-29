"""World-space support checks for evaluated Blender objects, in scene units."""
from mathutils import Vector

def support_gaps(points, support, reach):
    """Vertical offsets above a particular support. A negative offset is penetration."""
    if reach <= 0:
        raise ValueError('Choose a positive local search distance')
    inverse=support.matrix_world.inverted()
    down=inverse.to_3x3() @ Vector((0,0,-1))
    for point in points:
        p=Vector(point)
        origin=inverse @ (p+Vector((0,0,reach)))
        hit,q,_,_=support.ray_cast(origin,down.normalized(),distance=2*reach*down.length)
        if not hit:
            raise ValueError('No support near '+str(tuple(p)))
        yield p.z-(support.matrix_world@q).z

def visible_target(scene, depsgraph, origin, target, expected):
    """Check the first geometric hit before interpreting a reflection crop."""
    direction=Vector(target)-Vector(origin)
    if not direction.length:
        raise ValueError('Coincident camera and target')
    hit,_,_,_,obj,_=scene.ray_cast(depsgraph,Vector(origin),direction.normalized())
    return hit and obj.name==expected.name

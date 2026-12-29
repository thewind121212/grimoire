"""Adapt Flemme skin channels to a dedicated Blender Principled material."""
import bpy
from pathlib import Path

def skin_maps(obj, normal, gloss, grain, repeats=78, hand=False):
    tree=obj.active_material.node_tree
    bs=next(n for n in tree.nodes if n.type=='BSDF_PRINCIPLED')
    if any(bs.inputs[k].is_linked for k in ('Normal','Roughness')):
        raise ValueError('Keep authored nodes. Start from the colour-only copy.')
    new=tree.nodes.new
    link=tree.links.new
    def texture(file):
        n=new('ShaderNodeTexImage')
        n.image=bpy.data.images.load(str(Path(file).resolve()),check_existing=True)
        n.image.colorspace_settings.name='Non-Color'
        return n
    def math(op,a,b):
        n=new('ShaderNodeMath')
        n.operation=op
        for socket,value in zip(n.inputs,(a,b)):
            if isinstance(value,(int,float)):
                socket.default_value=value
            else:
                link(value,socket)
        return n.outputs[0]
    channels=new('ShaderNodeSeparateColor')
    link(texture(gloss).outputs[0],channels.inputs[0])
    link(channels.outputs[1],bs.inputs['Roughness'])
    mask=math('SUBTRACT',1,channels.outputs[0]) if hand else channels.outputs[2]
    pore=texture(grain)
    uv=new('ShaderNodeVectorMath')
    uv.operation='SCALE'
    uv.inputs['Scale'].default_value=repeats
    link(new('ShaderNodeTexCoord').outputs['UV'],uv.inputs[0])
    link(uv.outputs[0],pore.inputs[0])
    detail=new('ShaderNodeVectorMath')
    detail.operation='SUBTRACT'
    detail.inputs[1].default_value=(.5,.5,0)
    link(pore.outputs[0],detail.inputs[0])
    scale=new('ShaderNodeVectorMath')
    scale.operation='MULTIPLY'
    scale.inputs[1].default_value=(.2,.2,0)
    link(detail.outputs[0],scale.inputs[0])
    add=new('ShaderNodeMixRGB')
    add.blend_type='ADD'
    link(mask,add.inputs[0])
    link(texture(normal).outputs[0],add.inputs[1])
    link(scale.outputs[0],add.inputs[2])
    tangent=new('ShaderNodeNormalMap')
    link(add.outputs[0],tangent.inputs['Color'])
    link(tangent.outputs[0],bs.inputs['Normal'])
    bs.inputs['Specular IOR Level'].default_value=.37

def knit(obj, yarn=None, pitch=.0036, depth=.00028):
    """Single Principled sweater in metres. Optional red-channel knit pattern."""
    tree=obj.active_material.node_tree
    bs=next(n for n in tree.nodes if n.type=='BSDF_PRINCIPLED')
    if bs.inputs['Normal'].is_linked or bs.inputs['Base Color'].is_linked:
        raise ValueError('Keep authored fabric nodes')
    new,link=tree.nodes.new,tree.links.new
    bs.inputs['Sheen Weight'].default_value=.16
    bs.inputs['Roughness'].default_value=.95
    if yarn:
        if not obj.data.uv_layers.active:
            raise ValueError('Knit texture requires UVs')
        image=new('ShaderNodeTexImage')
        image.image=bpy.data.images.load(str(Path(yarn).resolve()),check_existing=True)
        sep=new('ShaderNodeSeparateColor')
        link(image.outputs[0],sep.inputs[0])
        height=sep.outputs[0]
        tint=new('ShaderNodeMapRange')
        for port,v in zip(range(1,5),[(.62-.50)/1.82,(1.32-.50)/1.82,.62,1.32]):
            tint.inputs[port].default_value=v
        link(height,tint.inputs[0])
        mix=new('ShaderNodeMixRGB')
        mix.blend_type='MULTIPLY'
        mix.inputs[0].default_value=1
        mix.inputs[1].default_value=bs.inputs['Base Color'].default_value
        link(tint.outputs[0],mix.inputs[2])
        link(mix.outputs[0],bs.inputs['Base Color'])
    else:
        # Approximate loop spacing for an unwrapped procedural sweater.
        noise=new('ShaderNodeTexNoise')
        noise.inputs['Scale'].default_value=1/pitch
        noise.inputs['Detail'].default_value=2
        link(new('ShaderNodeTexCoord').outputs['Object'],noise.inputs[0])
        height=noise.outputs[0]
    bump=new('ShaderNodeBump')
    bump.inputs['Distance'].default_value=depth
    bump.inputs['Strength'].default_value=.4
    link(height,bump.inputs['Height'])
    link(bump.outputs[0],bs.inputs['Normal'])

def cavity(obj, values, weight=.42):
    """Approximate indirect-only vertex occlusion for a colour-textured head."""
    import numpy as np
    if len(values)!=len(obj.data.vertices) or not np.isfinite(values).all():
        raise ValueError('Occlusion must match original vertex order and count')
    tree=obj.active_material.node_tree
    new,link=tree.nodes.new,tree.links.new
    bs=next(n for n in tree.nodes if n.type=='BSDF_PRINCIPLED')
    color=bs.inputs['Base Color']
    source=color.links[0].from_socket
    attr=obj.data.attributes.new('skin_occlusion','FLOAT','POINT')
    v=np.clip(np.asarray(values)+.05,0,1)
    attr.data.foreach_set('value',np.asarray(v*v*(3-2*v),dtype='f4'))
    node=new('ShaderNodeAttribute')
    node.attribute_name=attr.name
    mix=new('ShaderNodeMixRGB')
    mix.blend_type='MULTIPLY'
    mix.inputs[0].default_value=weight
    link(source,mix.inputs[1])
    link(node.outputs['Fac'],mix.inputs[2])
    link(mix.outputs[0],color)

def eye_surface(eye, target, iris=.44, pupil=.19):
    """Static preview of an eye on a smooth sphere. Target in world coordinates."""
    from mathutils import Vector
    direction=Vector(target)-eye.matrix_world.translation
    if direction.length<1e-6 or not 0<pupil<iris<.9:
        raise ValueError('Check fixation point and eye proportions')
    tree=eye.active_material.node_tree
    new,link=tree.nodes.new,tree.links.new
    bs=next(n for n in tree.nodes if n.type=='BSDF_PRINCIPLED')
    if bs.inputs['Base Color'].is_linked:
        raise ValueError('Keep existing optical shader')
    dot=new('ShaderNodeVectorMath')
    dot.operation='DOT_PRODUCT'
    dot.inputs[1].default_value=direction.normalized()
    link(new('ShaderNodeNewGeometry').outputs['Normal'],dot.inputs[0])
    node=new('ShaderNodeValToRGB')
    ramp=node.color_ramp
    ramp.interpolation='EASE'
    ramp.elements[0].color=(.55,.48,.44,1)
    ramp.elements[1].color=(.003,.002,.001,1)
    for radius,col in [(iris+.015,(.55,.48,.44)),(iris,(.018,.008,.004)),
                       (iris-.065,(.074,.033,.014)),(pupil+.018,(.112,.054,.021)),
                       (pupil,(.003,.002,.001))]:
        ramp.elements.new((1-radius**2)**.5).color=(*col,1)
    link(dot.outputs['Value'],node.inputs[0])
    link(node.outputs[0],bs.inputs['Base Color'])
    bs.inputs['Roughness'].default_value=.23
    bs.inputs['Coat Weight'].default_value=.52
    bs.inputs['Coat Roughness'].default_value=.08

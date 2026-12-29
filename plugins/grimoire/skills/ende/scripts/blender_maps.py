"""Read-only check for textured Principled materials in an opened Blender file."""
from pathlib import Path
import bpy

def upstream(socket, seen=None):
    seen = set() if seen is None else seen
    for link in socket.links:
        node = link.from_node
        if node in seen or link.is_muted:
            continue
        seen.add(node)
        yield node
        for source in node.inputs:
            yield from upstream(source, seen)

def check_maps(obj, expected, packed=False):
    """expected maps a shader input to a list of (source file, colour space)."""
    errors = []
    mat = obj.active_material
    if not mat or not mat.node_tree:
        return [obj.name + ' missing material']
    output = mat.node_tree.get_output_node('ALL')
    if not output:
        return [obj.name + ' missing active output']
    shaders = [n for n in upstream(output.inputs['Surface']) if n.type=='BSDF_PRINCIPLED']
    if len(shaders)!=1:
        return [obj.name + ' inspect custom shader manually']
    if not obj.data.uv_layers.active:
        errors.append(obj.name+' missing UV')
    for channel, maps in expected.items():
        images = [n.image for n in upstream(shaders[0].inputs[channel])
                  if n.type=='TEX_IMAGE' and n.image and not n.mute]
        for file, space in maps:
            matched = [i for i in images if Path(i.filepath).name==Path(file).name]
            if not any(i.colorspace_settings.name==space and
                       (i.packed_file or (not packed and Path(bpy.path.abspath(i.filepath)).is_file()))
                       for i in matched):
                errors.append(f'{obj.name} {channel} needs {file} ({space})')
    return errors

def check_green_roughness(obj):
    """For direct packed RGB -> Separate Color -> Principled roughness only."""
    tree=obj.active_material.node_tree
    output=tree.get_output_node('ALL')
    bs=next(n for n in upstream(output.inputs['Surface']) if n.type=='BSDF_PRINCIPLED')
    links=bs.inputs['Roughness'].links
    if links:
        link=links[0]
        sep=link.from_node
        if (not link.is_muted and sep.type=='SEPARATE_COLOR' and not sep.mute
                and sep.mode=='RGB' and link.from_socket==sep.outputs[1]):
            return []
    return [obj.name+' expected green-channel roughness']

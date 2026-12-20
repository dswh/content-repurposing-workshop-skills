"""Animate four identical Sculta tokens. Use --preview for three stills."""
import argparse
import itertools
import math
from pathlib import Path
import subprocess
import tempfile

import bpy
from mathutils import Vector

ROOT = Path(__file__).resolve().parent
FPS = 24
END = 96
START_MOVE = 17
END_MOVE = 68
WIDTH, HEIGHT = 760, 520

def material(name, colour, metal=0, roughness=.34):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    shader = mat.node_tree.nodes['Principled BSDF']
    rgb = [(int(colour[i:i + 2], 16) / 255) ** 2.2 for i in (0, 2, 4)]
    shader.inputs['Base Color'].default_value = (*rgb, 1)
    shader.inputs['Metallic'].default_value = metal
    shader.inputs['Roughness'].default_value = roughness
    return mat

def aim(obj, target=(0, 0, .1)):
    obj.rotation_euler = (Vector(target) - obj.location).to_track_quat('-Z', 'Y').to_euler()

def light(name, at, power, width, colour):
    bpy.ops.object.light_add(type='AREA', location=at)
    obj = bpy.context.object
    obj.name = name
    obj.data.energy = power
    obj.data.shape = 'DISK'
    obj.data.size = width
    obj.data.color = colour
    aim(obj)

def studio():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.world = bpy.data.worlds.new('Soft daylight')
    scene.world.use_nodes = True
    sky = scene.world.node_tree.nodes['Background']
    sky.inputs[0].default_value = (.87, .91, 1, 1)
    sky.inputs[1].default_value = .48
    scene.view_settings.view_transform = 'AgX'
    scene.view_settings.look = 'AgX - Medium High Contrast'
    scene.render.engine = 'CYCLES'
    scene.cycles.samples = 9
    scene.cycles.use_denoising = True
    scene.cycles.max_bounces = 4
    scene.cycles.diffuse_bounces = 2
    scene.render.resolution_x = WIDTH
    scene.render.resolution_y = HEIGHT
    scene.render.resolution_percentage = 100
    scene.render.fps = FPS
    scene.render.image_settings.file_format = 'PNG'
    scene.render.use_persistent_data = True
    scene.frame_start, scene.frame_end = 1, END
    bpy.ops.mesh.primitive_plane_add(size=50, location=(0, 0, -.002))
    bpy.context.object.data.materials.append(material('Ivory', 'FAEACF', roughness=.75))
    light('Window', (-5.5, 3, 7.8), 1120, 3.8, (1, .94, .84))
    light('Silk bounce', (2, -4, 5.8), 290, 5.3, (.85, .94, 1))
    light('Rim', (4.5, 4, 4.5), 325, 3.1, (1, .95, .9))
    bpy.ops.object.camera_add(location=(0, -7, 10.8))
    camera = bpy.context.object
    camera.data.type = 'ORTHO'
    aim(camera)
    scene.camera = camera
    return scene

def load_tokens(scene):
    colours = [material('Tangerine', 'EF530F', .15, .29),
               material('Deep teal', '015353', .20, .28)]
    trim = material('Pale brass', 'FFD989', .62, .28)
    face = material('Raised gold', 'FFE5AE', .42, .26)
    bpy.ops.import_scene.gltf(filepath=str(ROOT / 'token.glb'))
    parts = list(bpy.context.selected_objects)
    assert {obj.name for obj in parts} == {'coin', 'lip', 'band', 'ticks', 'rupee'}
    groups = []
    for i in range(4):
        group = bpy.data.objects.new('Deposit' if i == 0 else f'Balance {i}', None)
        scene.collection.objects.link(group)
        groups.append(group)
        for template in parts:
            obj = template.copy()
            obj.data = template.data.copy()
            scene.collection.objects.link(obj)
            obj.parent = group
            obj.data.materials.clear()
            colour = colours[int(i > 0)] if template.name == 'coin' else trim
            if template.name == 'rupee':
                colour = face
                bevel = obj.modifiers.new('Rounded lettering', 'BEVEL')
                bevel.width = .009
                bevel.segments = 3
                obj.modifiers.new('Flat faces', 'WEIGHTED_NORMAL')
            obj.data.materials.append(colour)
    for template in parts:
        bpy.data.objects.remove(template, do_unlink=True)
    return groups

def ease(t):
    t = min(1, max(0, t))
    return t * t * (3 - 2 * t)

def set_pose(scene, groups, frame):
    t = (frame - START_MOVE) / (END_MOVE - START_MOVE)
    a = ease(t / .87)
    b = ease((t - .11) / .89)
    bend = math.sin(math.pi * b)
    # The outermost teal token sweeps around the other two.
    poses = [
        (-1.11 - 1.31 * a - .12 * math.sin(math.pi * a), -1.15 + 1.15 * a, -9 + 9 * a + 14 * math.sin(math.pi * a)),
        (-1.11 + 1.59 * b,  1.15, 5 - 5 * b - 13 * bend),
        (1.11 - .63 * b, -1.15, -4 + 4 * b + 9 * bend),
        (1.11 + 1.30 * b + .44 * bend, 1.15 - 1.15 * b, 10 - 10 * b - 13 * bend)
    ]
    for p, q in itertools.combinations(poses, 2):
        assert math.dist(p[:2], q[:2]) > 2.006, ('Touching tokens', frame)
    for group, (x, y, angle) in zip(groups, poses):
        group.location = (x, y, 0)
        group.rotation_euler.z = math.radians(angle)
        for prop in ('location', 'rotation_euler'):
            group.keyframe_insert(data_path=prop, frame=frame)
    scene.camera.data.ortho_scale = 6.92 + 1.12 * ease(t / .86)
    scene.camera.data.keyframe_insert(data_path='ortho_scale', frame=frame)

def render(scene, frame, path):
    scene.frame_set(frame)
    scene.render.filepath = str(path)
    bpy.ops.render.render(write_still=True)

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--preview', action='store_true')
    args = parser.parse_args()
    scene = studio()
    tokens = load_tokens(scene)
    for frame in range(1, END + 1):
        set_pose(scene, tokens, frame)
    if args.preview:
        for frame in (1, 40, END):
            render(scene, frame, ROOT / 'preview' / f'{frame:03}.png')
        return
    with tempfile.TemporaryDirectory() as folder:
        for f in range(1, END + 1):
            image = Path(folder) / f'{f:03}.png'
            if f == 1 or START_MOVE < f <= END_MOVE:
                render(scene, f, image)
                last_image = image
            else:
                image.write_bytes(last_image.read_bytes())
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-framerate', str(FPS),
                        '-start_number', '1', '-i', str(Path(folder) / '%03d.png'),
                        '-c:v', 'libx264', '-crf', '15', '-pix_fmt', 'yuv420p',
                        '-movflags', '+faststart', str(ROOT / 'insert.mp4')], check=True)

if __name__ == '__main__':
    main()

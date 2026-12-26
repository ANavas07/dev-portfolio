# Exports the Blender model for the hero: public/ariel.glb (3D) and public/ariel.webp (still image
# shown while the 3D loads). Run it again whenever the model changes, from the project root:
#   blender -b blender/belnder_ariel.blend -P scripts/export-model.py
# It never saves the .blend.
import os
import bpy
from mathutils import Vector

PUBLIC = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "public")
FRAMES = range(1, 122)  # frame 121 equals frame 1, so the loop has no jump

# The room is left out: only the character and the desk are shown
ROOM = {"Floor", "Wall_Back", "Wall_Side", "Window_Frame", "Window_View", "UtkaSoft_Panel", "UtkaSoft_Text"}

scene = bpy.data.scenes["Programmer"]
bpy.context.window.scene = scene
for name in ROOM:
    bpy.data.objects[name].hide_render = True

# ── Camera: the web page reads it from the .glb and orbits around TARGET ──
TARGET = Vector((0.02, -0.4, 0.82))
camera = scene.camera
camera.location = (1.35, -3.1, 1.95)
camera.rotation_euler = (TARGET - camera.location).to_track_quat("-Z", "Y").to_euler()
camera.data.lens = 57
camera["target_distance"] = (TARGET - camera.location).length

# ── Still image ──
render = scene.render
render.resolution_x = render.resolution_y = 720
render.resolution_percentage = 100
render.film_transparent = True
render.image_settings.media_type = "IMAGE"
render.image_settings.file_format = "WEBP"
render.image_settings.color_mode = "RGBA"
render.image_settings.quality = 85
render.filepath = os.path.join(PUBLIC, "ariel.webp")
scene.frame_set(1)
bpy.ops.render.render(write_still=True, scene=scene.name)

# ── Meshes: bake modifiers (outline, subdivision), keep the armature and the shape keys ──
meshes = [o for o in scene.objects if o.type == "MESH" and o.name not in ROOM]

# Detail nobody sees at this size: it cuts the file to less than half
for name, modifier in (("Head", "Subdiv"), ("Hair", "Thickness"), ("Beard", "Thickness")):
    bpy.data.objects[name].modifiers[modifier].show_viewport = False


def baked_mesh(obj):
    depsgraph = bpy.context.evaluated_depsgraph_get()
    return bpy.data.meshes.new_from_object(
        obj.evaluated_get(depsgraph), preserve_all_data_layers=True, depsgraph=depsgraph
    )


for obj in meshes:
    keys = obj.data.shape_keys
    names = [k.name for k in keys.key_blocks[1:]] if keys else []

    # Face expressions are driven by the rig: read their value on every frame
    values = {name: [] for name in names}
    for frame in FRAMES if names else []:
        scene.frame_set(frame)
        blocks = obj.evaluated_get(bpy.context.evaluated_depsgraph_get()).data.shape_keys.key_blocks
        for name in names:
            values[name].append(blocks[name].value)
    scene.frame_set(1)

    if names:
        keys.animation_data_clear()
        for name in names:
            keys.key_blocks[name].value = 0
    for modifier in obj.modifiers:
        if modifier.type == "ARMATURE":
            modifier.show_viewport = False

    mesh = baked_mesh(obj)
    shapes = {}
    for name in names:
        keys.key_blocks[name].value = 1
        shapes[name] = [v.co.copy() for v in baked_mesh(obj).vertices]
        keys.key_blocks[name].value = 0

    for modifier in list(obj.modifiers):
        if modifier.type != "ARMATURE":
            obj.modifiers.remove(modifier)
        else:
            modifier.show_viewport = True
    obj.data = mesh

    if names:
        obj.shape_key_add(name="Basis")
        for name in names:
            key = obj.shape_key_add(name=name, from_mix=False)
            for point, co in zip(key.data, shapes[name]):
                point.co = co
            for frame, value in zip(FRAMES, values[name]):
                key.value = value
                key.keyframe_insert("value", frame=frame)

# ── Materials: glTF cannot carry the toon node group, so keep only colour or texture.
#    The page rebuilds the toon look; "unlit" marks what glows or is the outline. ──
for material in {slot.material for o in meshes for slot in o.material_slots if slot.material}:
    nodes, links = material.node_tree.nodes, material.node_tree.links
    image = next((n for n in nodes if n.type == "TEX_IMAGE"), None)
    group = next((n for n in nodes if n.type == "GROUP"), None)
    emission = next((n for n in nodes if n.type == "EMISSION"), None)
    color = tuple((group or emission).inputs["Color"].default_value)
    material["unlit"] = group is None

    output = next(n for n in nodes if n.type == "OUTPUT_MATERIAL")
    shader = nodes.new("ShaderNodeBsdfPrincipled")
    shader.inputs["Base Color"].default_value = color
    if image:
        links.new(image.outputs["Color"], shader.inputs["Base Color"])
    links.new(shader.outputs[0], output.inputs["Surface"])

# ── Export ──
for other in [s for s in bpy.data.scenes if s != scene]:
    bpy.data.scenes.remove(other)
for obj in bpy.context.view_layer.objects:
    obj.select_set(obj in meshes or obj in (camera, bpy.data.objects["RIG_Programmer"]))
scene.frame_start, scene.frame_end = FRAMES[0], FRAMES[-1]
bpy.ops.export_scene.gltf(
    filepath=os.path.join(PUBLIC, "ariel.glb"),
    use_selection=True,
    export_cameras=True,
    export_extras=True,
    export_image_format="WEBP",
    export_animation_mode="SCENE",
    export_anim_scene_split_object=False,
    export_morph_normal=False,
    export_tangents=False,
    export_meshopt_compression_enable=True,
)

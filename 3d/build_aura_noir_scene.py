"""
Maison Aurelia — Aura Noir Photorealistic 3D Studio Scene Builder & Animator
Builds `3d/aura_noir_studio.blend`, exports `public/models/aura_noir.glb`, and renders keyframes/4K sequences.
"""

import math
import os
from pathlib import Path
import bpy
from mathutils import Euler, Vector

TOTAL_FRAMES = 72


def clear_scene():
    for obj in list(bpy.data.objects):
        bpy.data.objects.remove(obj, do_unlink=True)
    for col in list(bpy.data.collections):
        if col != bpy.context.scene.collection:
            bpy.data.collections.remove(col)
    for block_group in (bpy.data.meshes, bpy.data.materials, bpy.data.lights, bpy.data.cameras, bpy.data.curves):
        for b in list(block_group):
            if b.users == 0:
                block_group.remove(b)


def setup_render(res_x: int, res_y: int, samples: int, use_gpu: bool = True):
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.samples = samples
    scene.cycles.use_adaptive_sampling = True
    scene.cycles.adaptive_threshold = 0.03
    scene.cycles.use_denoising = True
    if hasattr(scene.cycles, "denoiser"):
        try:
            scene.cycles.denoiser = "OPTIX"
        except Exception:
            scene.cycles.denoiser = "OPENIMAGEDENOISE"
    scene.cycles.max_bounces = 6
    scene.cycles.diffuse_bounces = 2
    scene.cycles.glossy_bounces = 4
    scene.cycles.transmission_bounces = 6
    scene.cycles.volume_bounces = 0
    if hasattr(scene.cycles, "volume_step_rate"):
        scene.cycles.volume_step_rate = 3.5
    if hasattr(scene.cycles, "volume_max_steps"):
        scene.cycles.volume_max_steps = 40
    scene.cycles.transparent_max_bounces = 6
    scene.cycles.sample_clamp_indirect = 5.0

    scene.render.resolution_x = res_x
    scene.render.resolution_y = res_y
    scene.render.resolution_percentage = 100
    try:
        scene.render.image_settings.file_format = "WEBP"
        scene.render.image_settings.quality = 88
    except Exception:
        scene.render.image_settings.file_format = "PNG"
    scene.render.image_settings.color_mode = "RGB"

    if hasattr(scene.render, "use_persistent_data"):
        scene.render.use_persistent_data = True

    vt_items = [i.identifier for i in scene.view_settings.bl_rna.properties["view_transform"].enum_items]
    scene.view_settings.view_transform = "AgX" if "AgX" in vt_items else "Filmic"
    scene.view_settings.look = "AgX - Medium High Contrast" if scene.view_settings.view_transform == "AgX" else "Medium High Contrast"
    scene.view_settings.exposure = 0.05

    scene.cycles.device = "CPU"
    if use_gpu:
        prefs = bpy.context.preferences.addons.get("cycles")
        if prefs:
            cprefs = prefs.preferences
            for backend in ("OPTIX", "CUDA"):
                try:
                    cprefs.compute_device_type = backend
                    cprefs.get_devices()
                    gpu_devs = [d for d in cprefs.devices if d.type == backend]
                    if gpu_devs:
                        for d in cprefs.devices:
                            d.use = (d.type == backend)
                        scene.cycles.device = "GPU"
                        print(f"[Cycles] Enabled {backend} on {[d.name for d in gpu_devs]}")
                        break
                except Exception as exc:
                    print(f"[Cycles] {backend} probe failed: {exc}")
            if scene.cycles.device != "GPU":
                cprefs.compute_device_type = "NONE"


def make_glass_material():
    mat = bpy.data.materials.new("CrystalGlass")
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.inputs["Base Color"].default_value = (0.985, 0.975, 0.96, 1.0)
    bsdf.inputs["Roughness"].default_value = 0.012
    bsdf.inputs["IOR"].default_value = 1.52
    if "Transmission Weight" in bsdf.inputs:
        bsdf.inputs["Transmission Weight"].default_value = 1.0
    if "Specular IOR Level" in bsdf.inputs:
        bsdf.inputs["Specular IOR Level"].default_value = 0.7
    if "Coat Weight" in bsdf.inputs:
        bsdf.inputs["Coat Weight"].default_value = 0.45
        bsdf.inputs["Coat Roughness"].default_value = 0.01
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])
    return mat


def make_amber_parfum_material():
    mat = bpy.data.materials.new("AmberParfum")
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.inputs["Base Color"].default_value = (0.76, 0.24, 0.035, 1.0)
    bsdf.inputs["Roughness"].default_value = 0.01
    bsdf.inputs["IOR"].default_value = 1.36
    if "Transmission Weight" in bsdf.inputs:
        bsdf.inputs["Transmission Weight"].default_value = 1.0

    vol = nt.nodes.new("ShaderNodeVolumeAbsorption")
    vol.inputs["Color"].default_value = (0.48, 0.11, 0.012, 1.0)
    vol.inputs["Density"].default_value = 46.0

    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])
    nt.links.new(vol.outputs["Volume"], out.inputs["Volume"])
    return mat


def make_brushed_gold_material():
    mat = bpy.data.materials.new("ChampagneBrass")
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.inputs["Base Color"].default_value = (0.91, 0.74, 0.40, 1.0)
    bsdf.inputs["Metallic"].default_value = 1.0
    bsdf.inputs["Roughness"].default_value = 0.14
    if "Anisotropic" in bsdf.inputs:
        bsdf.inputs["Anisotropic"].default_value = 0.42
    if "Coat Weight" in bsdf.inputs:
        bsdf.inputs["Coat Weight"].default_value = 0.25
        bsdf.inputs["Coat Roughness"].default_value = 0.05
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])
    return mat


def make_splash_liquid_material():
    mat = bpy.data.materials.new("GoldenSplash")
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.inputs["Base Color"].default_value = (0.99, 0.89, 0.64, 1.0)
    bsdf.inputs["Roughness"].default_value = 0.015
    bsdf.inputs["IOR"].default_value = 1.34
    if "Transmission Weight" in bsdf.inputs:
        bsdf.inputs["Transmission Weight"].default_value = 1.0
    if "Specular IOR Level" in bsdf.inputs:
        bsdf.inputs["Specular IOR Level"].default_value = 0.85

    vol = nt.nodes.new("ShaderNodeVolumeAbsorption")
    vol.inputs["Color"].default_value = (0.95, 0.68, 0.24, 1.0)
    vol.inputs["Density"].default_value = 4.5

    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])
    nt.links.new(vol.outputs["Volume"], out.inputs["Volume"])
    return mat


def make_black_silk_material():
    mat = bpy.data.materials.new("BlackObsidianSilk")
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.inputs["Base Color"].default_value = (0.0005, 0.0005, 0.0008, 1.0)
    bsdf.inputs["Metallic"].default_value = 0.0
    bsdf.inputs["Roughness"].default_value = 0.86
    if "Specular IOR Level" in bsdf.inputs:
        bsdf.inputs["Specular IOR Level"].default_value = 0.015
    if "Sheen Weight" in bsdf.inputs:
        bsdf.inputs["Sheen Weight"].default_value = 0.06
        bsdf.inputs["Sheen Roughness"].default_value = 0.72
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])
    return mat


def make_dip_tube_material():
    mat = bpy.data.materials.new("DipTube")
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.inputs["Base Color"].default_value = (0.95, 0.86, 0.72, 1.0)
    bsdf.inputs["Roughness"].default_value = 0.30
    bsdf.inputs["IOR"].default_value = 1.44
    if "Transmission Weight" in bsdf.inputs:
        bsdf.inputs["Transmission Weight"].default_value = 0.82
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])
    return mat


def set_smooth_with_bevel(obj, bevel_width=0.0018, segments=3):
    for p in obj.data.polygons:
        p.use_smooth = True
    bev = obj.modifiers.new(name="Bevel", type="BEVEL")
    bev.width = bevel_width
    bev.segments = segments
    bev.limit_method = "ANGLE"
    bev.angle_limit = math.radians(24)


def build_flacon_assembly():
    """
    Exact connected crystal decanter rig (`1.0` scale applied cleanly on full dimensions):
    - Body: 88mm x 60mm x 110mm (`z = 0.000 .. 0.110`) with chamfered prism corners + thick solid glass base
    - Amber liquid core: `z = 0.018 .. 0.100` (leaves rich 18mm refracting crystal floor)
    - Dip tube: `z = 0.102 .. 0.022` cleanly inside liquid
    - Gold collar + shoulder ring flush at `z = 0.110 .. 0.128`
    - Heavy faceted gold octagon cap flush at `z = 0.128 .. 0.156`
    """
    rig = bpy.data.objects.new("AuraNoirFlacon", None)
    bpy.context.scene.collection.objects.link(rig)

    glass_mat = make_glass_material()
    amber_mat = make_amber_parfum_material()
    gold_mat = make_brushed_gold_material()
    tube_mat = make_dip_tube_material()

    # 1. Outer Crystal Flacon Body (exact 88 x 60 x 110 mm, seated z=0..0.110)
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0, 0, 0.055))
    body = bpy.context.active_object
    body.name = "FlaconCrystalBody"
    body.scale = (0.088, 0.060, 0.110)
    bpy.ops.object.transform_apply(scale=True)
    for e in body.data.edges:
        v0 = body.data.vertices[e.vertices[0]].co
        v1 = body.data.vertices[e.vertices[1]].co
        if abs(v0.z - v1.z) > 0.08:
            e.select = True
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.bevel(offset=0.0075, segments=1, affect="EDGES")
    bpy.ops.object.mode_set(mode="OBJECT")
    set_smooth_with_bevel(body, bevel_width=0.0018, segments=3)
    body.data.materials.append(glass_mat)
    body.parent = rig

    # 2. Inner Perfume Liquid Core (z = 0.018 .. 0.100 -> 82mm tall)
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0, 0, 0.059))
    liq = bpy.context.active_object
    liq.name = "AmberParfumCore"
    liq.scale = (0.077, 0.049, 0.082)
    bpy.ops.object.transform_apply(scale=True)
    for e in liq.data.edges:
        v0 = liq.data.vertices[e.vertices[0]].co
        v1 = liq.data.vertices[e.vertices[1]].co
        if abs(v0.z - v1.z) > 0.06:
            e.select = True
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.bevel(offset=0.0055, segments=1, affect="EDGES")
    bpy.ops.object.mode_set(mode="OBJECT")
    set_smooth_with_bevel(liq, bevel_width=0.0014, segments=2)
    liq.data.materials.append(amber_mat)
    liq.parent = rig

    # 3. Curved Atomizer Dip Tube tucked cleanly inside chamber
    curve_data = bpy.data.curves.new("DipTubeCurve", type="CURVE")
    curve_data.dimensions = "3D"
    curve_data.bevel_depth = 0.0011
    curve_data.bevel_resolution = 4
    spline = curve_data.splines.new("BEZIER")
    pts = [
        Vector((0.0, 0.0, 0.106)),
        Vector((-0.003, 0.0, 0.062)),
        Vector((-0.018, 0.002, 0.022)),
    ]
    spline.bezier_points.add(len(pts) - 1)
    for i, co in enumerate(pts):
        bp = spline.bezier_points[i]
        bp.co = co
        bp.handle_left_type = "AUTO"
        bp.handle_right_type = "AUTO"
    tube = bpy.data.objects.new("AtomizerTube", curve_data)
    bpy.context.scene.collection.objects.link(tube)
    tube.data.materials.append(tube_mat)
    tube.parent = rig

    # 4. Stepped Gold Shoulder Ring & Atomizer Collar (flush at z = 0.110..0.128)
    bpy.ops.mesh.primitive_cylinder_add(vertices=56, radius=0.0195, depth=0.005, location=(0, 0, 0.112))
    ring = bpy.context.active_object
    ring.name = "BrassShoulderRing"
    set_smooth_with_bevel(ring, bevel_width=0.0009, segments=2)
    ring.data.materials.append(gold_mat)
    ring.parent = rig

    bpy.ops.mesh.primitive_cylinder_add(vertices=56, radius=0.0165, depth=0.016, location=(0, 0, 0.120))
    neck = bpy.context.active_object
    neck.name = "BrassCollar"
    set_smooth_with_bevel(neck, bevel_width=0.0010, segments=2)
    neck.data.materials.append(gold_mat)
    neck.parent = rig

    # 5. Faceted Champagne Gold Crown Cap (52 x 42 x 26 mm, flush at z = 0.128..0.154)
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0, 0, 0.141))
    cap = bpy.context.active_object
    cap.name = "OctagonalGoldCap"
    cap.scale = (0.052, 0.042, 0.026)
    bpy.ops.object.transform_apply(scale=True)
    for e in cap.data.edges:
        v0 = cap.data.vertices[e.vertices[0]].co
        v1 = cap.data.vertices[e.vertices[1]].co
        if abs(v0.z - v1.z) > 0.018:
            e.select = True
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.bevel(offset=0.0095, segments=1, affect="EDGES")
    bpy.ops.object.mode_set(mode="OBJECT")
    set_smooth_with_bevel(cap, bevel_width=0.0016, segments=3)
    cap.data.materials.append(gold_mat)
    cap.parent = rig

    rig.location = (0.0, 0.0, -0.068)
    return rig


def create_ribbon_bevel_profile():
    """Creates a flattened crescent-ribbon cross-section so liquid curves look like sheets, never round pipes."""
    prof = bpy.data.curves.new("SplashRibbonProfile", type="CURVE")
    prof.dimensions = "2D"
    sp = prof.splines.new("BEZIER")
    pts = [
        (-0.028, 0.000),
        (0.000, 0.0045),
        (0.028, 0.000),
        (0.000, -0.0032),
    ]
    sp.bezier_points.add(len(pts) - 1)
    for i, (x, y) in enumerate(pts):
        bp = sp.bezier_points[i]
        bp.co = Vector((x, y, 0.0))
        bp.handle_left_type = "AUTO"
        bp.handle_right_type = "AUTO"
    sp.use_cyclic_u = True
    obj = bpy.data.objects.new("SplashRibbonProfile", prof)
    bpy.context.scene.collection.objects.link(obj)
    return obj


def build_liquid_ribbon(name: str, points, radii, tilts, profile_obj, mat):
    curve = bpy.data.curves.new(name + "_curve", type="CURVE")
    curve.dimensions = "3D"
    curve.bevel_mode = "OBJECT"
    curve.bevel_object = profile_obj
    curve.use_fill_caps = True
    curve.resolution_u = 28
    spline = curve.splines.new("BEZIER")
    spline.bezier_points.add(len(points) - 1)
    for i, (co, rad, tilt) in enumerate(zip(points, radii, tilts)):
        bp = spline.bezier_points[i]
        bp.co = Vector(co)
        bp.radius = rad
        bp.tilt = math.radians(tilt)
        bp.handle_left_type = "AUTO"
        bp.handle_right_type = "AUTO"
    obj = bpy.data.objects.new(name, curve)
    bpy.context.scene.collection.objects.link(obj)
    obj.data.materials.append(mat)
    return obj


def build_silk_ribbon(mat):
    """Wide, billowing dark obsidian silk cloth draping behind the upper-left bottle shoulder."""
    bm = bpy.data.meshes.new("SilkRibbonMesh")
    obj = bpy.data.objects.new("BlackSilkRibbon", bm)
    bpy.context.scene.collection.objects.link(obj)

    cols, rows = 56, 18
    verts = []
    faces = []
    for i in range(cols):
        u = i / (cols - 1)
        x = -0.34 + u * 0.42
        z_center = 0.165 - u * 0.145 + 0.024 * math.sin(u * math.pi * 1.9)
        width = 0.145 * (1.0 - 0.42 * u)
        twist = 0.45 + u * 0.85
        for j in range(rows):
            v = (j / (rows - 1)) - 0.5
            fold = 0.024 * math.sin(v * math.pi * 4.5 + u * 7.5) + 0.009 * math.cos(u * 12.0 + v * 6.0)
            y = 0.075 + v * width * math.sin(twist) + fold
            z = z_center + v * width * math.cos(twist) + 0.012 * math.cos(v * 7.0)
            verts.append((x, y, z))

    for i in range(cols - 1):
        for j in range(rows - 1):
            a = i * rows + j
            b = (i + 1) * rows + j
            c = (i + 1) * rows + (j + 1)
            d = i * rows + (j + 1)
            faces.append((a, b, c, d))

    bm.from_pydata(verts, [], faces)
    bm.update()
    for p in bm.polygons:
        p.use_smooth = True
    solid = obj.modifiers.new("Solidify", "SOLIDIFY")
    solid.thickness = 0.0012
    sub = obj.modifiers.new("Subsurf", "SUBSURF")
    sub.levels = 2
    sub.render_levels = 2
    obj.data.materials.append(mat)
    return obj


def build_water_ripple_floor():
    """Reflective dark liquid basin centered beneath the hovering tilted flacon."""
    bpy.ops.mesh.primitive_plane_add(size=4.2, location=(0.030, 0.0, -0.098))
    floor = bpy.context.active_object
    floor.name = "ObsidianWaterBasin"

    mat = bpy.data.materials.new("RippledObsidianWater")
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()

    out = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.inputs["Base Color"].default_value = (0.002, 0.0018, 0.003, 1.0)
    bsdf.inputs["Roughness"].default_value = 0.085
    bsdf.inputs["IOR"].default_value = 1.333
    if "Specular IOR Level" in bsdf.inputs:
        bsdf.inputs["Specular IOR Level"].default_value = 0.42

    texcoord = nt.nodes.new("ShaderNodeTexCoord")
    wave = nt.nodes.new("ShaderNodeTexWave")
    wave.wave_type = "RINGS"
    wave.rings_direction = "Z"
    wave.wave_profile = "SIN"
    wave.inputs["Scale"].default_value = 13.0
    wave.inputs["Distortion"].default_value = 0.16
    wave.inputs["Detail"].default_value = 1.0
    wave.inputs["Phase Offset"].default_value = 0.0

    vec_math = nt.nodes.new("ShaderNodeVectorMath")
    vec_math.operation = "LENGTH"
    map_range = nt.nodes.new("ShaderNodeMapRange")
    map_range.inputs["From Min"].default_value = 0.012
    map_range.inputs["From Max"].default_value = 0.25
    map_range.inputs["To Min"].default_value = 1.0
    map_range.inputs["To Max"].default_value = 0.0
    map_range.interpolation_type = "SMOOTHSTEP"

    amp_mult = nt.nodes.new("ShaderNodeMath")
    amp_mult.operation = "MULTIPLY"
    amp_mult.inputs[1].default_value = 0.0

    mask_mult = nt.nodes.new("ShaderNodeMath")
    mask_mult.operation = "MULTIPLY"

    bump = nt.nodes.new("ShaderNodeBump")
    bump.inputs["Distance"].default_value = 0.0045

    nt.links.new(texcoord.outputs["Object"], wave.inputs["Vector"])
    nt.links.new(texcoord.outputs["Object"], vec_math.inputs[0])
    nt.links.new(vec_math.outputs["Value"], map_range.inputs["Value"])
    nt.links.new(map_range.outputs["Result"], mask_mult.inputs[0])
    nt.links.new(amp_mult.outputs["Value"], mask_mult.inputs[1])
    nt.links.new(mask_mult.outputs["Value"], bump.inputs["Strength"])
    nt.links.new(wave.outputs["Fac"], bump.inputs["Height"])
    nt.links.new(bump.outputs["Normal"], bsdf.inputs["Normal"])
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])

    floor.data.materials.append(mat)
    return floor, wave.inputs["Phase Offset"], amp_mult.inputs[1]


def build_smoke_wisps():
    """Delicate translucent swirling golden-bronze wisps behind the bottle (zero glowing yellow blob)."""
    mat = bpy.data.materials.new("AmberSmokeVolume")
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    pvol = nt.nodes.new("ShaderNodeVolumePrincipled")
    pvol.inputs["Color"].default_value = (0.86, 0.68, 0.38, 1.0)
    pvol.inputs["Density"].default_value = 0.0
    pvol.inputs["Anisotropy"].default_value = 0.62
    pvol.inputs["Emission Strength"].default_value = 0.0

    tex = nt.nodes.new("ShaderNodeTexCoord")
    noise = nt.nodes.new("ShaderNodeTexNoise")
    noise.inputs["Scale"].default_value = 9.0
    noise.inputs["Detail"].default_value = 6.0
    noise.inputs["Roughness"].default_value = 0.62

    ramp = nt.nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].position = 0.62
    ramp.color_ramp.elements[0].color = (0, 0, 0, 1)
    ramp.color_ramp.elements[1].position = 0.86
    ramp.color_ramp.elements[1].color = (1, 1, 1, 1)

    grad = nt.nodes.new("ShaderNodeTexGradient")
    grad.gradient_type = "QUADRATIC_SPHERE"
    mapping = nt.nodes.new("ShaderNodeMapping")
    mapping.inputs["Scale"].default_value = (1.4, 2.0, 1.8)

    mult1 = nt.nodes.new("ShaderNodeMath")
    mult1.operation = "MULTIPLY"
    mult_amp = nt.nodes.new("ShaderNodeMath")
    mult_amp.operation = "MULTIPLY"
    mult_amp.inputs[1].default_value = 0.0

    nt.links.new(tex.outputs["Generated"], noise.inputs["Vector"])
    nt.links.new(noise.outputs["Fac"], ramp.inputs["Fac"])
    nt.links.new(tex.outputs["Object"], mapping.inputs["Vector"])
    nt.links.new(mapping.outputs["Vector"], grad.inputs["Vector"])
    nt.links.new(ramp.outputs["Color"], mult1.inputs[0])
    nt.links.new(grad.outputs["Fac"], mult1.inputs[1])
    nt.links.new(mult1.outputs["Value"], mult_amp.inputs[0])
    nt.links.new(mult_amp.outputs["Value"], pvol.inputs["Density"])
    nt.links.new(pvol.outputs["Volume"], out.inputs["Volume"])

    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3, radius=0.145, location=(0.02, 0.055, 0.010))
    smoke_dom = bpy.context.active_object
    smoke_dom.name = "AmberSmokeCloud"
    smoke_dom.scale = (1.35, 0.45, 0.85)
    smoke_dom.data.materials.append(mat)
    return smoke_dom, mult_amp.inputs[1]


def build_bokeh_backdrop():
    """Deep plum-espresso dusk background with ultra-subtle far out-of-focus warm bokeh."""
    world = bpy.data.worlds.new("AureliaNoirDusk")
    bpy.context.scene.world = world
    world.use_nodes = True
    nt = world.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputWorld")
    bg = nt.nodes.new("ShaderNodeBackground")
    bg.inputs["Color"].default_value = (0.007, 0.005, 0.010, 1.0)
    bg.inputs["Strength"].default_value = 1.0
    nt.links.new(bg.outputs["Background"], out.inputs["Surface"])

    bokeh_mat = bpy.data.materials.new("WarmBokehGlow")
    bokeh_mat.use_nodes = True
    bnt = bokeh_mat.node_tree
    bnt.nodes.clear()
    bout = bnt.nodes.new("ShaderNodeOutputMaterial")
    em = bnt.nodes.new("ShaderNodeEmission")
    em.inputs["Color"].default_value = (0.88, 0.58, 0.24, 1.0)
    em.inputs["Strength"].default_value = 0.18
    bnt.links.new(em.outputs["Emission"], bout.inputs["Surface"])

    bokeh_coords = [
        (-0.56, 2.3, 0.02, 0.065),
        (0.58, 2.4, -0.02, 0.070),
        (-0.32, 2.6, 0.26, 0.042),
        (0.36, 2.6, 0.24, 0.038),
    ]
    for i, (bx, by, bz, br) in enumerate(bokeh_coords):
        bpy.ops.mesh.primitive_uv_sphere_add(segments=16, ring_count=10, radius=br, location=(bx, by, bz))
        orb = bpy.context.active_object
        orb.name = f"BokehOrb_{i}"
        orb.data.materials.append(bokeh_mat)
        orb.visible_glossy = False  # never reflect sharp orbs in floor


def build_lighting_rig():
    """Precision studio lighting with glossy-floor isolation (zero bright square mirror artifact)."""
    objs = {}

    def add_area(name, loc, rot_deg, energy, size, color, size_y=None, glossy=True):
        ld = bpy.data.lights.new(name=name, type="AREA")
        ld.energy = energy
        ld.color = color
        ld.shape = "RECTANGLE" if size_y else "DISK"
        ld.size = size
        if size_y:
            ld.size_y = size_y
        obj = bpy.data.objects.new(name, ld)
        bpy.context.scene.collection.objects.link(obj)
        obj.location = loc
        obj.rotation_euler = Euler([math.radians(a) for a in rot_deg], "XYZ")
        obj.visible_glossy = glossy
        return obj, ld

    _, rim_r = add_area("RimRight", (0.26, 0.12, 0.16), (66, 0, 120), 19.0, 0.14, (1.0, 0.87, 0.64), 0.30, glossy=True)
    _, rim_l = add_area("RimLeft", (-0.28, 0.10, 0.14), (68, 0, -118), 11.0, 0.16, (0.98, 0.83, 0.66), 0.28, glossy=True)
    # Backlight inside amber liquid (visible_glossy=False prevents blinding reflection square on the water floor!)
    _, core_back = add_area("AmberBackCore", (0.0, 0.22, 0.01), (90, 0, 180), 6.2, 0.12, (1.0, 0.48, 0.12), 0.14, glossy=False)
    _, key_fill = add_area("FrontKeyFill", (-0.22, -0.44, 0.16), (74, 0, -24), 4.5, 0.24, (1.0, 0.88, 0.76), glossy=False)

    # Cap diamond glint pin-light for the signature starburst flare on the brass cap bevel
    _, cap_glint = add_area("CapDiamondGlint", (0.12, -0.22, 0.22), (48, 0, 28), 0.0, 0.025, (1.0, 0.90, 0.65), glossy=True)

    # Diagonal Volumetric Sunbeam Spot (Chapter 02 hero ray)
    sun_ld = bpy.data.lights.new("SunbeamSpot", type="SPOT")
    sun_ld.energy = 0.0
    sun_ld.color = (1.0, 0.82, 0.48)
    sun_ld.spot_size = math.radians(20)
    sun_ld.spot_blend = 0.72
    sun_ld.shadow_soft_size = 0.02
    sun_obj = bpy.data.objects.new("SunbeamSpot", sun_ld)
    bpy.context.scene.collection.objects.link(sun_obj)
    sun_obj.location = (-0.30, -0.15, 0.30)
    sun_obj.rotation_euler = Euler((math.radians(52), 0, math.radians(-52)), "XYZ")

    # Subtle ambient ripple-catcher ring light behind the basin (fades in smoothly when ripples trigger!)
    _, ripple_rim = add_area("RippleRimLight", (0.03, 0.34, 0.05), (82, 0, 180), 0.0, 0.55, (0.78, 0.55, 0.30), 0.14, glossy=True)

    # Soft Feathered Volumetric Light-Shaft Domain (Quadratic Sphere fade eliminates sharp cone edges!)
    beam_mat = bpy.data.materials.new("VolumetricSunbeamShafts")
    beam_mat.use_nodes = True
    nt = beam_mat.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    pvol = nt.nodes.new("ShaderNodeVolumePrincipled")
    pvol.inputs["Color"].default_value = (1.0, 0.84, 0.50, 1.0)
    pvol.inputs["Density"].default_value = 0.0
    pvol.inputs["Anisotropy"].default_value = 0.75
    pvol.inputs["Emission Strength"].default_value = 0.0

    tex = nt.nodes.new("ShaderNodeTexCoord")
    grad = nt.nodes.new("ShaderNodeTexGradient")
    grad.gradient_type = "QUADRATIC_SPHERE"
    mapping = nt.nodes.new("ShaderNodeMapping")
    mapping.inputs["Scale"].default_value = (1.8, 1.8, 1.1)
    mult = nt.nodes.new("ShaderNodeMath")
    mult.operation = "MULTIPLY"
    mult.inputs[1].default_value = 0.0

    nt.links.new(tex.outputs["Object"], mapping.inputs["Vector"])
    nt.links.new(mapping.outputs["Vector"], grad.inputs["Vector"])
    nt.links.new(grad.outputs["Fac"], mult.inputs[0])
    nt.links.new(mult.outputs["Value"], pvol.inputs["Density"])
    nt.links.new(pvol.outputs["Volume"], out.inputs["Volume"])

    bpy.ops.mesh.primitive_cube_add(size=0.85, location=(-0.08, -0.05, 0.14))
    beam_box = bpy.context.active_object
    beam_box.name = "SunbeamScatterDomain"
    beam_box.data.materials.append(beam_mat)

    objs["sun_ld"] = sun_ld
    objs["cap_glint"] = cap_glint
    objs["ripple_rim"] = ripple_rim
    objs["beam_density"] = mult.inputs[1]
    objs["rim_r"] = rim_r
    objs["core_back"] = core_back
    return objs


def setup_compositor_glare():
    try:
        scene = bpy.context.scene
        scene.use_nodes = True
        nt = getattr(scene, "compositing_node_group", None) or getattr(scene, "node_tree", None)
        if nt is None:
            return
        nt.nodes.clear()

        rl = nt.nodes.new("CompositorNodeRLayers")
        glare_streaks = nt.nodes.new("CompositorNodeGlare")
        glare_streaks.glare_type = "STREAKS"
        glare_streaks.quality = "HIGH"
        if hasattr(glare_streaks, "streaks"):
            glare_streaks.streaks = 4
        if hasattr(glare_streaks, "angle_offset"):
            glare_streaks.angle_offset = math.radians(18)
        if hasattr(glare_streaks, "threshold"):
            glare_streaks.threshold = 1.25
        if hasattr(glare_streaks, "mix"):
            glare_streaks.mix = 0.0
        if hasattr(glare_streaks, "fade"):
            glare_streaks.fade = 0.88

        comp = nt.nodes.new("CompositorNodeComposite")
        nt.links.new(rl.outputs["Image"], glare_streaks.inputs["Image"])
        nt.links.new(glare_streaks.outputs["Image"], comp.inputs["Image"])
    except Exception as exc:
        print(f"[Compositor] Skipped glare setup: {exc}")


def animate_full_choreography(rig, silk, splash_a, splash_b, droplets, drop_impact, ripple_phase, ripple_amp, smoke_amp, lights, cam):
    scene = bpy.context.scene
    scene.frame_start = 1
    scene.frame_end = TOTAL_FRAMES

    def kf_obj(obj, frame, loc=None, rot_deg=None, scale=None):
        if loc is not None:
            obj.location = Vector(loc)
            obj.keyframe_insert(data_path="location", frame=frame)
        if rot_deg is not None:
            obj.rotation_euler = Euler([math.radians(a) for a in rot_deg], "XYZ")
            obj.keyframe_insert(data_path="rotation_euler", frame=frame)
        if scale is not None:
            obj.scale = Vector(scale)
            obj.keyframe_insert(data_path="scale", frame=frame)

    # Scale keyframes smoothly across TOTAL_FRAMES (1..72)
    kf_obj(cam, 1, loc=(0.0, -0.60, 0.016), rot_deg=(88.6, 0, 0))
    kf_obj(cam, 21, loc=(-0.032, -0.58, 0.016), rot_deg=(88.8, 0, 0))
    kf_obj(cam, 39, loc=(-0.012, -0.61, 0.015), rot_deg=(88.8, 0, 0))
    kf_obj(cam, TOTAL_FRAMES, loc=(-0.022, -0.63, 0.014), rot_deg=(88.8, 0, 0))

    kf_obj(rig, 1, loc=(0.0, 0.0, -0.068), rot_deg=(0.0, 0.0, 0.0))
    kf_obj(rig, 17, loc=(-0.025, 0.0, -0.064), rot_deg=(2.0, -6.5, 8.0))
    kf_obj(rig, 28, loc=(-0.042, 0.0, -0.058), rot_deg=(3.5, -10.5, 11.0))
    kf_obj(rig, 45, loc=(0.028, 0.0, -0.056), rot_deg=(3.8, 9.2, -8.0))
    kf_obj(rig, TOTAL_FRAMES, loc=(0.032, 0.0, -0.060), rot_deg=(3.5, 8.5, -7.0))

    kf_obj(silk, 1, loc=(0.0, 0.0, 0.0), scale=(1.0, 1.0, 1.0))
    kf_obj(silk, 14, loc=(-0.04, 0.02, 0.02), scale=(0.95, 0.95, 0.95))
    kf_obj(silk, 26, loc=(-0.44, 0.16, 0.22), scale=(0.12, 0.12, 0.12))
    kf_obj(silk, TOTAL_FRAMES, loc=(-0.70, 0.35, 0.35), scale=(0.001, 0.001, 0.001))

    kf_obj(splash_a, 1, loc=(0.0, 0.0, 0.0), rot_deg=(0, 0, 0), scale=(1.0, 1.0, 1.0))
    kf_obj(splash_a, 21, loc=(-0.05, 0.01, 0.01), rot_deg=(8, -14, 24), scale=(1.06, 1.06, 1.06))
    kf_obj(splash_a, 39, loc=(-0.22, 0.04, -0.02), rot_deg=(18, -24, 48), scale=(0.75, 0.75, 0.75))
    kf_obj(splash_a, 55, loc=(-0.50, 0.12, -0.10), rot_deg=(30, -35, 70), scale=(0.001, 0.001, 0.001))

    kf_obj(splash_b, 1, loc=(0.0, 0.0, 0.0), rot_deg=(0, 0, 0), scale=(1.0, 1.0, 1.0))
    kf_obj(splash_b, 21, loc=(0.04, 0.0, 0.02), rot_deg=(-10, 14, -20), scale=(1.04, 1.04, 1.04))
    kf_obj(splash_b, 40, loc=(-0.18, 0.04, -0.02), rot_deg=(-16, 26, -42), scale=(0.68, 0.68, 0.68))
    kf_obj(splash_b, 54, loc=(-0.48, 0.12, -0.10), rot_deg=(-25, 35, -75), scale=(0.001, 0.001, 0.001))

    for idx, (dobj, base_loc) in enumerate(droplets):
        bx, by, bz = base_loc
        phase = idx * 0.45
        kf_obj(dobj, 1, loc=(bx, by, bz), scale=(1.0, 1.0, 1.0))
        kf_obj(dobj, 26, loc=(bx * 1.12 - 0.02, by, bz + 0.02 * math.sin(phase)), scale=(1.0, 1.0, 1.0))
        kf_obj(dobj, 46, loc=(bx * 0.85 + 0.02, by, bz + 0.015 * math.cos(phase)), scale=(0.82, 0.82, 0.82))
        kf_obj(dobj, TOTAL_FRAMES, loc=(bx * 0.72 + 0.02, by, bz - 0.01), scale=(0.65 if idx % 2 == 0 else 0.001, 0.65 if idx % 2 == 0 else 0.001, 0.65 if idx % 2 == 0 else 0.001))

    kf_obj(drop_impact, 1, loc=(0.024, -0.01, -0.056), scale=(0.001, 0.001, 0.001))
    kf_obj(drop_impact, 34, loc=(0.024, -0.01, -0.056), scale=(0.85, 0.85, 1.05))
    kf_obj(drop_impact, 46, loc=(0.024, -0.01, -0.095), scale=(1.0, 1.0, 1.35))
    kf_obj(drop_impact, 51, loc=(0.024, -0.01, -0.105), scale=(0.001, 0.001, 0.001))

    for f, amp, ph, rim_e in [
        (1, 0.0, 0.0, 0.0),
        (32, 0.02, 0.0, 0.0),
        (44, 0.35, 2.2, 1.6),
        (58, 0.48, 5.2, 1.9),
        (TOTAL_FRAMES, 0.42, 7.6, 1.8),
    ]:
        ripple_amp.default_value = amp
        ripple_amp.keyframe_insert("default_value", frame=f)
        ripple_phase.default_value = ph
        ripple_phase.keyframe_insert("default_value", frame=f)
        lights["ripple_rim"].energy = rim_e
        lights["ripple_rim"].keyframe_insert("energy", frame=f)

    for f, spot_e, glint_e, beam_d, smk_d in [
        (1, 0.0, 0.0, 0.0, 0.0),
        (16, 32.0, 12.0, 0.014, 0.0),
        (28, 95.0, 42.0, 0.032, 0.08),
        (41, 38.0, 14.0, 0.016, 0.28),
        (58, 22.0, 6.0, 0.010, 0.34),
        (TOTAL_FRAMES, 18.0, 4.0, 0.008, 0.26),
    ]:
        lights["sun_ld"].energy = spot_e
        lights["sun_ld"].keyframe_insert("energy", frame=f)
        lights["cap_glint"].energy = glint_e
        lights["cap_glint"].keyframe_insert("energy", frame=f)
        lights["beam_density"].default_value = beam_d
        lights["beam_density"].keyframe_insert("default_value", frame=f)
        smoke_amp.default_value = smk_d
        smoke_amp.keyframe_insert("default_value", frame=f)


def build_scene():
    clear_scene()
    build_bokeh_backdrop()
    rig = build_flacon_assembly()

    splash_mat = make_splash_liquid_material()
    silk_mat = make_black_silk_material()
    silk = build_silk_ribbon(silk_mat)
    ribbon_profile = create_ribbon_bevel_profile()

    splash_a = build_liquid_ribbon(
        "LiquidSplashPrimary",
        points=[
            (-0.140, 0.015, 0.015),
            (-0.100, -0.032, -0.035),
            (-0.015, -0.050, -0.052),
            (0.068, -0.010, 0.025),
            (0.145, 0.045, 0.132),
        ],
        radii=[0.04, 0.92, 0.85, 1.10, 0.08],
        tilts=[15, -25, 12, 38, 52],
        profile_obj=ribbon_profile,
        mat=splash_mat,
    )
    splash_b = build_liquid_ribbon(
        "LiquidSplashSecondary",
        points=[
            (-0.095, -0.018, -0.032),
            (-0.010, -0.042, -0.068),
            (0.075, -0.028, -0.034),
            (0.115, 0.018, 0.028),
        ],
        radii=[0.04, 0.65, 0.78, 0.06],
        tilts=[-10, 18, -28, 12],
        profile_obj=ribbon_profile,
        mat=splash_mat,
    )

    droplets = []
    rng_positions = [
        (-0.155, -0.01, 0.048, 0.0046),
        (-0.130, -0.02, 0.010, 0.0034),
        (-0.105, -0.03, -0.048, 0.0032),
        (0.082, -0.02, 0.055, 0.0040),
        (0.115, 0.01, 0.015, 0.0048),
        (0.138, 0.02, -0.024, 0.0036),
        (0.042, -0.01, 0.118, 0.0032),
        (-0.040, 0.01, 0.122, 0.0030),
        (0.092, 0.02, 0.092, 0.0040),
        (-0.082, 0.02, 0.088, 0.0030),
        (0.160, 0.03, 0.070, 0.0034),
        (-0.162, 0.02, -0.030, 0.0032),
    ]
    for i, (dx, dy, dz, dr) in enumerate(rng_positions):
        bpy.ops.mesh.primitive_uv_sphere_add(segments=18, ring_count=12, radius=dr, location=(dx, dy, dz))
        dobj = bpy.context.active_object
        dobj.name = f"LiquidDroplet_{i}"
        for p in dobj.data.polygons:
            p.use_smooth = True
        dobj.data.materials.append(splash_mat)
        droplets.append((dobj, (dx, dy, dz)))

    bpy.ops.mesh.primitive_uv_sphere_add(segments=20, ring_count=14, radius=0.0055, location=(0.024, -0.01, -0.056))
    drop_impact = bpy.context.active_object
    drop_impact.name = "HeroRippleDrop"
    for p in drop_impact.data.polygons:
        p.use_smooth = True
    drop_impact.data.materials.append(splash_mat)

    _, ripple_phase, ripple_amp = build_water_ripple_floor()
    _, smoke_amp = build_smoke_wisps()
    lights = build_lighting_rig()

    cam_data = bpy.data.cameras.new("HeroCamera")
    cam_data.lens = 50.0
    cam_data.sensor_width = 36.0
    cam_data.dof.use_dof = True
    cam_data.dof.focus_object = rig
    cam_data.dof.aperture_fstop = 2.8
    cam = bpy.data.objects.new("HeroCamera", cam_data)
    bpy.context.scene.collection.objects.link(cam)
    bpy.context.scene.camera = cam

    setup_compositor_glare()
    animate_full_choreography(
        rig, silk, splash_a, splash_b, droplets, drop_impact, ripple_phase, ripple_amp, smoke_amp, lights, cam
    )
    return bpy.context.scene


def main():
    mode = os.environ.get("AURA_MODE", "draft")
    out_dir = Path(os.environ.get("AURA_OUT_DIR", str(Path.cwd() / "public" / "frames")))
    blend_path = Path(os.environ.get("AURA_BLEND_PATH", str(Path.cwd() / "3d" / "aura_noir_studio.blend")))
    glb_path = Path(os.environ.get("AURA_GLB_PATH", str(Path.cwd() / "public" / "models" / "aura_noir.glb")))

    build_scene()

    if mode == "draft":
        setup_render(res_x=960, res_y=486, samples=16, use_gpu=True)
    elif mode == "single_4k":
        setup_render(res_x=3840, res_y=1944, samples=14, use_gpu=True)
    else:
        setup_render(res_x=3840, res_y=1944, samples=14, use_gpu=True)

    blend_path.parent.mkdir(parents=True, exist_ok=True)
    bpy.ops.wm.save_as_mainfile(filepath=str(blend_path))
    print(f"Saved .blend -> {blend_path}")

    if os.environ.get("AURA_EXPORT_GLB", "0") == "1":
        glb_path.parent.mkdir(parents=True, exist_ok=True)
        bpy.ops.export_scene.gltf(filepath=str(glb_path), export_format="GLB", use_selection=False, export_animations=True)
        print(f"Exported .glb -> {glb_path}")

    out_dir.mkdir(parents=True, exist_ok=True)
    scene = bpy.context.scene
    ext = "webp" if scene.render.image_settings.file_format == "WEBP" else "png"
    if mode == "draft":
        for f in (1, 37, 92):
            scene.frame_set(f)
            scene.render.filepath = str(out_dir / f"draft_{f:04d}.{ext}")
            bpy.ops.render.render(write_still=True)
    elif mode == "single_4k":
        for f in (1, 37):
            scene.frame_set(f)
            scene.render.filepath = str(out_dir / f"test_4k_{f:04d}.{ext}")
            bpy.ops.render.render(write_still=True)
    elif mode == "render_all":
        for old in out_dir.glob("frame_*.webp"):
            old.unlink()
        for f in range(1, TOTAL_FRAMES + 1):
            scene.frame_set(f)
            scene.render.filepath = str(out_dir / f"frame_{f:04d}.{ext}")
            bpy.ops.render.render(write_still=True)
            print(f"[4K Progress] Rendered frame {f}/{TOTAL_FRAMES}")


main()

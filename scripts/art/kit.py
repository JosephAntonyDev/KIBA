"""Piezas comunes de las ilustraciones de KIBA: materiales, relieves, telas y cámara."""
import math
import random
import re

import bpy
import numpy as np
from mathutils import Matrix, Vector, noise

C = dict(
    night="#151b33", indigo="#1f2847", line="#36426f", blue="#2f55b8", kaki="#ff6428",
    rust="#c94312", hemp="#f3e9d6", sand="#cdbb97", ink="#14101f", red="#a81f34",
    wine="#6f1023", pine="#1d6b57", deepPine="#0f4a3b", mustard="#f0b429", ochre="#bf8510",
    plum="#6b2f5c", deepPlum="#3a1633", ice="#a8d4df", deepIce="#5f9db0", coral="#f3a08c",
    sea="#1b8f97", deepSea="#0f666d", moss="#93a63c", gold="#e8a530", bone="#eadfc8",
    pink="#f2a3ad", wood="#4a2a1c", stone="#5a5f73",
)


def lin(color):
    color = C.get(color, color).lstrip("#")
    def one(v):
        v /= 255
        return v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4
    return tuple(one(int(color[i : i + 2], 16)) for i in (0, 2, 4)) + (1.0,)


def begin(width, height, samples=72, exposure=0.0, look="AgX - Medium High Contrast"):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.preferences.addon_enable(module="cycles")
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    prefs = bpy.context.preferences.addons["cycles"].preferences
    for kind in ("OPTIX", "CUDA", "HIP", "ONEAPI", "METAL"):
        try:
            prefs.compute_device_type = kind
            prefs.get_devices()
        except TypeError:
            continue
        found = [d for d in prefs.devices if d.type == kind]
        if found:
            for d in prefs.devices:
                d.use = d.type == kind
            scene.cycles.device = "GPU"
            break
    scene.cycles.samples = samples
    scene.cycles.use_denoising = True
    scene.cycles.max_bounces = 7
    scene.cycles.sample_clamp_indirect = 6
    scene.render.resolution_x, scene.render.resolution_y = width, height
    scene.render.image_settings.file_format = "PNG"
    scene.view_settings.exposure = exposure
    try:
        scene.view_settings.look = look
    except TypeError:
        pass
    return scene


def shoot(path):
    scene = bpy.context.scene
    scene.render.filepath = path
    bpy.ops.render.render(write_still=True)


def node(tree, kind, **values):
    n = tree.nodes.new(kind)
    for key, value in values.items():
        setattr(n, key, value)
    return n


_mats = {}


def reset_mats():
    _mats.clear()


def mat(color="hemp", rough=0.5, metal=0.0, coat=0.0, sheen=0.0, emit=0.0, glass=0.0, bump=0.0, grain=12.0, vary=0.0, image=None, sss=0.0):
    key = (color, rough, metal, coat, sheen, emit, glass, bump, grain, vary, image, sss)
    if key in _mats:
        return _mats[key]
    m = bpy.data.materials.new(str(color))
    m.use_nodes = True
    tree = m.node_tree
    b = next(n for n in tree.nodes if n.type == "BSDF_PRINCIPLED")
    rgba = lin(color)
    b.inputs["Base Color"].default_value = rgba
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    b.inputs["Coat Weight"].default_value = coat
    b.inputs["Coat Roughness"].default_value = 0.12
    b.inputs["Sheen Weight"].default_value = sheen
    b.inputs["Transmission Weight"].default_value = glass
    b.inputs["Subsurface Weight"].default_value = sss
    b.inputs["Subsurface Radius"].default_value = (0.4, 0.2, 0.1)
    if emit:
        b.inputs["Emission Color"].default_value = rgba
        b.inputs["Emission Strength"].default_value = emit
    if image:
        t = node(tree, "ShaderNodeTexImage")
        t.image = bpy.data.images.load(image, check_existing=True)
        tree.links.new(t.outputs["Color"], b.inputs["Base Color"])
        tree.links.new(t.outputs["Alpha"], b.inputs["Alpha"])
    if bump or vary:
        coords = node(tree, "ShaderNodeTexCoord")
        spots = node(tree, "ShaderNodeTexNoise")
        spots.inputs["Scale"].default_value = grain
        spots.inputs["Detail"].default_value = 5
        tree.links.new(coords.outputs["Object"], spots.inputs["Vector"])
        if bump:
            n = node(tree, "ShaderNodeBump")
            n.inputs["Strength"].default_value = bump
            n.inputs["Distance"].default_value = 0.05
            tree.links.new(spots.outputs["Fac"], n.inputs["Height"])
            tree.links.new(n.outputs["Normal"], b.inputs["Normal"])
        if vary and not image:
            ramp = node(tree, "ShaderNodeValToRGB")
            dark = tuple(v * (1 - vary) for v in rgba[:3]) + (1,)
            ramp.color_ramp.elements[0].color, ramp.color_ramp.elements[0].position = dark, 0.35
            ramp.color_ramp.elements[1].color, ramp.color_ramp.elements[1].position = rgba, 0.65
            tree.links.new(spots.outputs["Fac"], ramp.inputs["Fac"])
            tree.links.new(ramp.outputs["Color"], b.inputs["Base Color"])
    _mats[key] = m
    return m


def add(data, material=None, at=(0, 0, 0), turn=(0, 0, 0), scale=1.0, name="pieza"):
    obj = bpy.data.objects.new(name, data)
    bpy.context.collection.objects.link(obj)
    obj.location = at
    obj.rotation_euler = turn
    obj.scale = (scale,) * 3 if isinstance(scale, (int, float)) else scale
    if material and not data.materials:
        data.materials.append(material)
    return obj


def mesh(verts, faces, smooth=True, uv=None):
    m = bpy.data.meshes.new("malla")
    m.from_pydata([tuple(v) for v in verts], [], faces)
    m.update()
    if smooth:
        m.shade_smooth()
    if uv:
        layer = m.uv_layers.new()
        for loop in m.loops:
            layer.data[loop.index].uv = uv[loop.vertex_index]
    return m


def surface(fn, nu, nv, close_u=False):
    """Malla de una función (u, v) → (x, y, z) con coordenadas de textura."""
    verts, uv, faces = [], [], []
    cols = nu if close_u else nu + 1
    for j in range(nv + 1):
        for i in range(cols):
            u, v = i / nu, j / nv
            verts.append(fn(u, v))
            uv.append((u, v))
    for j in range(nv):
        for i in range(nu):
            a, b = j * cols + i, j * cols + (i + 1) % cols
            faces.append((a, b, b + cols, a + cols))
    return mesh(verts, faces, uv=uv)


def solidify(obj, thickness, bevel=0.0):
    s = obj.modifiers.new("grosor", "SOLIDIFY")
    s.thickness, s.offset = thickness, 0
    if bevel:
        b = obj.modifiers.new("canto", "BEVEL")
        b.width, b.segments, b.limit_method = bevel, 3, "ANGLE"
    return obj


def box(size, material, at=(0, 0, 0), turn=(0, 0, 0), bevel=0.02):
    x, y, z = (s / 2 for s in size)
    v = [(a, b, c) for a in (-x, x) for b in (-y, y) for c in (-z, z)]
    f = [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]
    obj = add(mesh(v, f, smooth=False), material, at, turn)
    if bevel:
        b = obj.modifiers.new("canto", "BEVEL")
        b.width, b.segments = bevel, 2
    return obj


def lathe(profile, steps=48):
    """Gira un perfil [(radio, z), …] sobre el eje Z."""
    n = len(profile) - 1
    def fn(u, v):
        k = min(int(v * n), n - 1)
        t = v * n - k
        r = profile[k][0] * (1 - t) + profile[k + 1][0] * t
        z = profile[k][1] * (1 - t) + profile[k + 1][1] * t
        return r * math.cos(u * math.tau), r * math.sin(u * math.tau), z
    return surface(fn, steps, n, close_u=True)


def sphere(radius=1.0, steps=32):
    n = steps // 2
    return lathe([(max(1e-4, radius * math.sin(math.pi * i / n)), -radius * math.cos(math.pi * i / n)) for i in range(n + 1)], steps)


def tube(points, radius, material, closed=False, taper=None):
    curve = bpy.data.curves.new("cordón", "CURVE")
    curve.dimensions = "3D"
    curve.bevel_depth = radius
    curve.bevel_resolution = 4
    s = curve.splines.new("POLY")
    s.points.add(len(points) - 1)
    for i, (p, target) in enumerate(zip(points, s.points)):
        target.co = (*p, 1)
        if taper:
            target.radius = taper(i / max(1, len(points) - 1))
    s.use_cyclic_u = closed
    s.use_smooth = True
    return add(curve, material)


# --- Trazos: los mismos de un SVG (M L H V C Q Z, absolutos o relativos) ---

def parse(d, steps=14):
    """Convierte el trazo en polígonos."""
    tokens = re.findall(r"[a-zA-Z]|-?\d*\.?\d+(?:e-?\d+)?", d)
    out, points, i, cmd, x, y, sx, sy = [], [], 0, "", 0.0, 0.0, 0.0, 0.0
    def num():
        nonlocal i
        i += 1
        return float(tokens[i - 1])
    while i < len(tokens):
        if tokens[i].isalpha():
            cmd = tokens[i]
            i += 1
        rel, k = cmd.islower(), cmd.upper()
        ox, oy = (x, y) if rel else (0, 0)
        if k == "M":
            if points:
                out.append(points)
            x, y = ox + num(), oy + num()
            sx, sy, points = x, y, [(x, y)]
            cmd = "l" if rel else "L"
        elif k == "L":
            x, y = ox + num(), oy + num()
            points.append((x, y))
        elif k == "H":
            x = ox + num()
            points.append((x, y))
        elif k == "V":
            y = oy + num()
            points.append((x, y))
        elif k in "CQ":
            count = 3 if k == "C" else 2
            p = [(x, y)] + [(ox + num(), oy + num()) for _ in range(count)]
            if k == "Q":
                a, b, c = p
                p = [a, tuple(a[j] + (b[j] - a[j]) * 2 / 3 for j in (0, 1)), tuple(c[j] + (b[j] - c[j]) * 2 / 3 for j in (0, 1)), c]
            for s in range(1, steps + 1):
                t = s / steps
                w = ((1 - t) ** 3, 3 * t * (1 - t) ** 2, 3 * t * t * (1 - t), t**3)
                points.append(tuple(sum(w[n] * p[n][j] for n in range(4)) for j in (0, 1)))
            x, y = p[3]
        elif k == "Z":
            x, y = sx, sy
    if points:
        out.append(points)
    return out


def slab(polygons, depth, bevel):
    """Placa plana con el canto redondeado. El eje Y del dibujo apunta hacia abajo."""
    curve = bpy.data.curves.new("placa", "CURVE")
    curve.dimensions, curve.fill_mode = "2D", "BOTH"
    curve.extrude, curve.bevel_depth, curve.bevel_resolution = depth / 2, bevel, 3
    curve.offset = -bevel
    for polygon in polygons:
        clean = [p for n, p in enumerate(polygon) if n == 0 or math.dist(p, polygon[n - 1]) > 1e-3]
        if len(clean) > 2 and math.dist(clean[0], clean[-1]) < 1e-3:
            clean.pop()
        if len(clean) < 3:
            continue
        s = curve.splines.new("POLY")
        s.points.add(len(clean) - 1)
        for p, target in zip(clean, s.points):
            target.co = (p[0], -p[1], 0, 1)
        s.use_cyclic_u = True
    return curve


def bake(obj):
    """Aplica modificadores y devuelve una malla suelta."""
    graph = bpy.context.evaluated_depsgraph_get()
    graph.update()
    data = bpy.data.meshes.new_from_object(obj.evaluated_get(graph))
    bpy.data.objects.remove(obj)
    return data


def bend(data, form, lift=0.0):
    """Sube cada vértice según la forma, que es una función de x e y."""
    n = len(data.vertices)
    co = np.empty(n * 3)
    data.vertices.foreach_get("co", co)
    co = co.reshape(-1, 3)
    co[:, 2] += form(co[:, 0], co[:, 1]) + lift
    data.vertices.foreach_set("co", co.ravel())
    data.update()
    data.shade_smooth()
    return data


def relief(d, material, form, lift, depth=2.4, bevel=0.7, voxel=0.5, parent=None):
    """Placa tallada que sigue la curvatura de la máscara."""
    material = material if not isinstance(material, str) else mat(material)
    obj = add(slab(parse(d) if isinstance(d, str) else d, depth, bevel))
    data = bake(obj)
    obj = add(data)
    r = obj.modifiers.new("malla pareja", "REMESH")
    r.mode, r.voxel_size = "VOXEL", voxel
    data = bend(bake(obj), form, lift)
    data.materials.clear()
    obj = add(data, material)
    obj.parent = parent
    return obj


def inlay(polygons, material, form, lift, radius=0.45, closed=True, parent=None):
    """Filete que recorre un contorno sobre la superficie."""
    for polygon in polygons:
        dense = []
        ring = polygon + ([polygon[0]] if closed else [])
        for a, b in zip(ring, ring[1:]):
            n = max(1, int(math.dist(a, b) / 1.2))
            dense += [(a[0] + (b[0] - a[0]) * k / n, -(a[1] + (b[1] - a[1]) * k / n), 0) for k in range(n)]
        if not closed:
            dense.append((ring[-1][0], -ring[-1][1], 0))
        if len(dense) < 2:
            continue
        data = bend(bake(tube(dense, radius, None, closed)), form, lift)
        data.materials.clear()
        add(data, material).parent = parent


def empty(at=(0, 0, 0), turn=(0, 0, 0), scale=1.0):
    return add_empty(at, turn, scale)


def add_empty(at, turn, scale):
    obj = bpy.data.objects.new("grupo", None)
    bpy.context.collection.objects.link(obj)
    obj.location, obj.rotation_euler, obj.scale = at, turn, (scale,) * 3
    return obj


# --- Luz y cámara ---

def aim(obj, target):
    obj.rotation_euler = (Vector(target) - obj.location).to_track_quat("-Z", "Y").to_euler()


def area(at, target, power, size, color="hemp"):
    light = bpy.data.lights.new("luz", "AREA")
    light.energy, light.size, light.color = power, size, lin(color)[:3]
    obj = add_light(light, at)
    aim(obj, target)
    return obj


def add_light(light, at):
    obj = bpy.data.objects.new("luz", light)
    bpy.context.collection.objects.link(obj)
    obj.location = at
    return obj


def point(at, power, size=0.1, color="kaki"):
    light = bpy.data.lights.new("luz", "POINT")
    light.energy, light.shadow_soft_size, light.color = power, size, lin(color)[:3]
    return add_light(light, at)


def sun(turn, power, angle=0.05, color="hemp"):
    light = bpy.data.lights.new("sol", "SUN")
    light.energy, light.angle, light.color = power, angle, lin(color)[:3]
    obj = add_light(light, (0, 0, 0))
    obj.rotation_euler = turn
    return obj


def world(color, strength=1.0, top=None, fog=0.0):
    w = bpy.data.worlds.new("cielo")
    bpy.context.scene.world = w
    w.use_nodes = True
    tree = w.node_tree
    bg = next(n for n in tree.nodes if n.type == "BACKGROUND")
    bg.inputs["Color"].default_value = lin(color)
    bg.inputs["Strength"].default_value = strength
    if top:
        coords = node(tree, "ShaderNodeTexCoord")
        split = node(tree, "ShaderNodeSeparateXYZ")
        ramp = node(tree, "ShaderNodeValToRGB")
        ramp.color_ramp.elements[0].position, ramp.color_ramp.elements[0].color = 0.0, lin(color)
        ramp.color_ramp.elements[1].position, ramp.color_ramp.elements[1].color = 0.45, lin(top)
        tree.links.new(coords.outputs["Generated"], split.inputs[0])
        tree.links.new(split.outputs["Z"], ramp.inputs[0])
        tree.links.new(ramp.outputs[0], bg.inputs["Color"])


def haze(size, at, density, color="hemp", glow=0.0):
    """Bruma en una caja."""
    m = bpy.data.materials.new("bruma")
    m.use_nodes = True
    tree = m.node_tree
    tree.nodes.clear()
    out = node(tree, "ShaderNodeOutputMaterial")
    v = node(tree, "ShaderNodeVolumePrincipled")
    v.inputs["Color"].default_value = lin(color)
    v.inputs["Density"].default_value = density
    v.inputs["Emission Strength"].default_value = glow
    v.inputs["Emission Color"].default_value = lin(color)
    tree.links.new(v.outputs[0], out.inputs["Volume"])
    return box(size, m, at, bevel=0)


def camera(at, target, lens=50, focus=None, fstop=2.8, shift=(0, 0), ortho=None):
    cam = bpy.data.cameras.new("cámara")
    cam.lens = lens
    cam.shift_x, cam.shift_y = shift
    cam.clip_end = 2000
    if ortho:
        cam.type, cam.ortho_scale = "ORTHO", ortho
    if focus is not None:
        cam.dof.use_dof = True
        cam.dof.focus_distance = focus if isinstance(focus, (int, float)) else (Vector(focus) - Vector(at)).length
        cam.dof.aperture_fstop = fstop
    obj = bpy.data.objects.new("cámara", cam)
    bpy.context.collection.objects.link(obj)
    obj.location = at
    aim(obj, target)
    bpy.context.scene.camera = obj
    return obj


def disc(radius, material, at, turn=(math.pi / 2, 0, 0)):
    n = 96
    return add(mesh([(radius * math.cos(math.tau * i / n), radius * math.sin(math.tau * i / n), 0) for i in range(n)], [tuple(range(n))], smooth=False), material, at, turn)


def ridge(width, depth, base, height, seed, material, y, step=0.6, sharp=1.6):
    """Cordillera recortada contra el cielo."""
    def top(x):
        k = noise.fractal(Vector((x * 0.022 + seed * 7.3, seed, 0)), 0.85, 2.1, 6)
        return base + height * max(0.05, 0.5 + 0.62 * k) ** sharp
    n = int(width / step)
    def fn(u, v):
        x = (u - 0.5) * width
        return x, y - (1 - v) * depth, (top(x) if v > 0.5 else base - height)
    return add(surface(fn, n, 1), material)


# Colmillo de la marca: un filo recto y otro curvo.
FANG = "M0 0H10C9 3.5 7 7.5 3.8 10C3.4 6.5 2 2.5 0 0Z"


def scatter(rnd, count, make):
    return [make(rnd, i) for i in range(count)]


__all__ = [name for name in dir() if not name.startswith("__")]

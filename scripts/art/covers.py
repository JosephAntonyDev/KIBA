"""Portadas de KIBA: doce escenas del mundo de los clanes, modeladas por código."""
import math
import random
import sys

sys.path.insert(0, __file__.rsplit("covers.py", 1)[0])
from kit import *  # noqa: E402,F403
import masks  # noqa: E402

TAU = math.tau
out = "."


# --- Objetos que se repiten entre escenas ---

def standard(x, y, tall=4.4, wide=1.25, cloth=0, seed=0, z=0.0, turn=0.0, wind=1.0):
    """Estandarte con su asta y la tela al viento."""
    rnd = random.Random(seed)
    phase = rnd.uniform(0, 9)
    group = empty((x, y, z), (0, 0, turn))
    wood = mat("wood", 0.6, bump=0.2)
    tube([(0, 0, 0), (0, 0, tall + 1.1)], 0.045, wood).parent = group
    tube([(-0.08, 0, tall + 0.85), (wide + 0.12, 0, tall + 0.85)], 0.03, wood).parent = group
    add(sphere(0.085, 16), mat("gold", 0.25, 1), (0, 0, tall + 1.15)).parent = group
    def fn(u, v):
        d = v**0.9
        w = u**1.1
        sway = (0.2 * math.sin(u * 4.2 + v * 5.6 + phase) + 0.09 * math.sin(v * 13 + u * 7 + phase * 2)) * (0.18 + w * 0.8) * wind
        return u * wide * (1 - 0.05 * d), sway, tall + 0.82 - v * tall
    data = surface(fn, 22, 64)
    for loop in data.uv_layers[0].data:
        loop.uv.y = 1 - loop.uv.y
    data.uv_layers[0].data.update()
    add(data, mat("hemp", 0.86, sheen=0.35, image=f"{out}/tela-{cloth}.png")).parent = group
    return group


def torii(at, size=1.0, color="red", turn=0.0):
    group = empty(at, (0, 0, turn), size)
    paint, dark = mat(color, 0.38, coat=0.4, bump=0.08, grain=3), mat("ink", 0.45)
    for side in (-1, 1):
        add(lathe([(0.0, 0), (0.36, 0), (0.33, 0.5), (0.27, 6.2), (0, 6.2)], 28), paint, (side * 2.6, 0, 0), (0, side * -0.045, 0)).parent = group
        add(lathe([(0, -0.6), (0.46, -0.6), (0.46, 0.55), (0, 0.55)], 28), dark, (side * 2.6, 0, 0)).parent = group
    box((7.0, 0.34, 0.5), paint, (0, 0, 4.75), bevel=0.05).parent = group
    box((0.5, 0.3, 0.95), dark, (0, 0, 5.45), bevel=0.04).parent = group
    for z, h, w, y, m in ((6.2, 0.45, 8.0, 0.5, paint), (6.62, 0.3, 8.9, 0.75, dark)):
        def fn(u, v, w=w, y=y):
            a = v * TAU
            x = (u - 0.5) * w
            rise = 0.55 * abs(u - 0.5) ** 2.6 * 6
            sy = max(-1, min(1, 1.5 * math.cos(a))) * y / 2
            sz = max(-1, min(1, 1.5 * math.sin(a))) * h / 2
            return x, sy, sz + rise
        add(surface(fn, 40, 16), m, (0, 0, z)).parent = group
    return group


def lantern(at, size=1.0, color="kaki", power=5.0):
    group = empty(at, scale=size)
    ribs = 13
    profile = []
    for i in range(ribs * 4 + 1):
        t = i / (ribs * 4)
        a = math.pi * (0.16 + 0.68 * t)
        profile.append((0.62 * math.sin(a) * (1 - 0.045 * (math.cos(t * ribs * TAU) > 0.2)), -0.95 * math.cos(a)))
    add(lathe(profile, 40), mat(color, 0.7, emit=power)).parent = group
    for z in (-0.88, 0.88):
        add(lathe([(0, z - 0.07), (0.32, z - 0.07), (0.32, z + 0.07), (0, z + 0.07)], 28), mat("ink", 0.4)).parent = group
    tube([(0, 0, 0.9), (0, 0, 3.4)], 0.014, mat("ink", 0.6)).parent = group
    for k in range(6):
        a = TAU * k / 6
        tube([(0, 0, -0.94), (0.05 * math.cos(a), 0.05 * math.sin(a), -1.5)], 0.018, mat("red", 0.8)).parent = group
    return group


def petal_mesh(length=1.0, width=0.75, cup=0.24, notch=0.12):
    def fn(u, v):
        side = u * 2 - 1
        r = v * length * (1 - notch * (1 - abs(side)) ** 2 * v**6)
        w = width * 0.5 * math.sin(math.pi * min(0.86, 0.1 + v * 0.76)) ** 0.8
        return side * w, r, cup * (v**1.6) + 0.12 * side * side * v
    return surface(fn, 10, 12)


def flower(at, size, turn, rnd, color="pink"):
    group = empty(at, turn, size)
    if "petal" not in shared:
        shared["petal"] = petal_mesh()
    soft = mat(color, 0.55, sheen=0.3, sss=0.25)
    for k in range(5):
        data = shared["petal"].copy()
        add(data, soft, (0, 0, 0), (rnd.uniform(-0.1, 0.18), 0, TAU * k / 5 + rnd.uniform(-0.05, 0.05))).parent = group
    add(sphere(0.1, 14), mat("mustard", 0.5), (0, 0, 0.05)).parent = group
    for k in range(14):
        a = TAU * k / 14
        r = 0.32 + 0.09 * (k % 2)
        tip = (r * math.cos(a), r * math.sin(a), 0.34)
        tube([(0, 0, 0.04), tip], 0.011, mat("wine", 0.5)).parent = group
        add(sphere(0.032, 10), mat("mustard", 0.5), tip).parent = group
    return group


shared = {}


def embers(rnd, count, box_min, box_max, color="kaki", power=30, size=(0.01, 0.035)):
    power = min(power, 6)
    data = sphere(1, 10)
    data.materials.append(mat(color, emit=power))
    for _ in range(count):
        at = [rnd.uniform(a, b) for a, b in zip(box_min, box_max)]
        add(data, None, at, scale=rnd.uniform(*size))


def ground(material, z=0.0, size=400, wave=0.0, seed=1):
    rnd = random.Random(seed)
    p = [rnd.uniform(0, 9) for _ in range(4)]
    def fn(u, v):
        x, y = (u - 0.5) * size, -20 + v * size
        return x, y, z + wave * (math.sin(x * 0.13 + p[0]) + math.sin(y * 0.09 + p[1]) + 0.4 * math.sin(x * 0.4 + y * 0.31 + p[2]))
    return add(surface(fn, 160, 120), material)


def pine(at, size, rnd, material):
    group = empty(at, (0, 0, rnd.uniform(0, 6)), size)
    tiers = 5
    for i in range(tiers):
        r = 0.62 * (1 - i / (tiers + 0.6))
        z = 0.5 + i * 0.44
        def fn(u, v, r=r, z=z):
            a = u * TAU
            k = v * r * (1 + 0.16 * math.sin(a * 9 + z * 5))
            return k * math.cos(a), k * math.sin(a), z + 0.62 * (1 - v) - 0.08 * math.sin(a * 9)
        add(surface(fn, 36, 3, close_u=True), material).parent = group
    tube([(0, 0, 0), (0, 0, 0.7)], 0.07, mat("wood", 0.8)).parent = group


# --- Escenas ---

def banners():
    """Campamento al atardecer: los estandartes de todos los clanes."""
    world("kaki", 0.55, "deepPlum")
    disc(17, mat("mustard", emit=5), (27, 150, 15))
    ridge(420, 60, 0, 26, 4, mat("plum", 1), 170, 1.2)
    ridge(380, 60, -2, 17, 9, mat("deepPlum", 1), 120, 1.0)
    ground(mat("deepPlum", 0.95, bump=0.5, grain=1.4, vary=0.4), wave=0.12)
    rnd = random.Random(12)
    for row in range(9):
        y = 9 + row * 5.5
        for col in range(-3 - row, 11 + row):
            if rnd.random() < 0.24:
                continue
            standard(col * 3.1 + rnd.uniform(-0.6, 0.6), y + rnd.uniform(-1, 1), rnd.uniform(3.8, 5), 1.15, rnd.randrange(8), rnd.random(), turn=rnd.uniform(-0.15, 0.15))
    for x, y, t, w, c in ((1.1, 0.6, 4.6, 1.35, 0), (3.5, -1.5, 4.75, 1.55, 4), (6.2, 0.2, 4.9, 1.45, 7), (8.6, 2.4, 4.5, 1.35, 1)):
        standard(x, y, t, w, c, c + 3)
    haze((400, 130, 9), (0, 75, 4), 0.012, "coral")
    embers(rnd, 60, (-6, -4, 0.3), (14, 8, 6), size=(0.008, 0.022))
    sun((math.radians(-72), 0, math.radians(14)), 3.2, 0.08, "mustard")
    area((-6, -13, 9), (4, 0, 3), 1500, 7, "coral")
    camera((1.2, -13.5, 1.7), (2.4, 0, 3.0), 29, (3.6, -1.5, 3), 1.4)


def castle():
    """Fortaleza de noche, con las ventanas encendidas."""
    world("blue", 0.32, "night")
    disc(15, mat("hemp", emit=2.2), (47, 130, 34))
    ridge(420, 60, 0, 34, 21, mat("blue", 1), 200, 1.2)
    ridge(420, 60, -3, 20, 5, mat("indigo", 1), 120, 1.0)
    ground(mat("night", 0.95, bump=0.5, grain=1.2), wave=0.1)
    group = empty((8.2, 14, 0), (0, 0, math.radians(28)))
    stone = mat("stone", 0.85, bump=0.9, grain=1.7, vary=0.45)
    tile = mat("#2b3558", 0.42, coat=0.3)
    wall, beam = mat("hemp", 0.8, bump=0.1), mat("wood", 0.6)
    lit = mat("mustard", emit=9)
    trim = mat("gold", 0.28, 1)
    def square(u):
        k = (u * 4) % 4
        side, t = int(k), (k - int(k)) * 2 - 1
        return [(t, -1), (1, t), (-t, 1), (-1, -t)][side]
    def base(u, v):
        x, y = square(u)
        r = 5.6 - 1.25 * v**0.7
        return x * r, y * r, v * 3.3
    add(surface(base, 96, 12, close_u=True), stone).parent = group
    box((8.8, 8.8, 0.2), stone, (0, 0, 3.25)).parent = group
    z, half = 3.3, 3.5
    for level in range(4):
        tall = 1.7 - level * 0.12
        box((half * 2, half * 2, tall), wall, (0, 0, z + tall / 2), bevel=0.01).parent = group
        for side in range(4):
            face = empty((0, 0, z), (0, 0, side * math.pi / 2))
            face.parent = group
            count = max(2, int(half * 1.6))
            for i in range(count):
                x = (i + 0.5) / count * half * 2 - half
                box((0.62, 0.06, 0.72), lit, (x, -half - 0.02, tall * 0.55), bevel=0).parent = face
                for k in (-0.31, -0.1, 0.1, 0.31):
                    box((0.06, 0.1, 0.8), beam, (x + k, -half - 0.05, tall * 0.55), bevel=0).parent = face
            for k in (0.06, tall - 0.08):
                box((half * 2 + 0.1, 0.12, 0.14), beam, (0, -half - 0.02, k), bevel=0).parent = face
        z += tall
        eave, top, h = half + 1.35, half - 0.5 if level < 3 else 0.12, 1.15 if level < 3 else 1.9
        def roof(u, v, eave=eave, top=top, h=h):
            x, y = square(u)
            r = eave + (top - eave) * v
            corner = (min(abs(x), abs(y))) ** 7
            ribs = 0.05 * abs(math.sin(u * 4 * math.pi * eave * 1.9)) * (1 - v * 0.5)
            return x * r * (1 + 0.05 * corner * (1 - v)), y * r * (1 + 0.05 * corner * (1 - v)), h * v**1.55 + 0.62 * corner * (1 - v) ** 2 + ribs - 0.12
        obj = add(surface(roof, 288, 12, close_u=True), tile, (0, 0, z))
        obj.parent = group
        solidify(obj, 0.16)
        edge = [roof(i / 288, 0) for i in range(288)]
        tube([(x, y, zz - 0.02) for x, y, zz in edge], 0.055, trim, True).parent = group
        for c in range(4):
            line = [roof((c + 0.0) / 4, v / 12) for v in range(13)]
            tube([(x, y, zz + 0.1) for x, y, zz in line], 0.11, tile).parent = group
            add(sphere(0.17, 14), trim, (line[0][0], line[0][1], line[0][2] + z + 0.14)).parent = group
            group.children[-2].location.z = z
        for child in group.children:
            if child.type == "CURVE" and child.location.z == 0:
                child.location.z = z
        z += h * (0.72 if level < 3 else 1)
        half -= 0.78
    for side in (-1, 1):
        tube([(side * 0.5, 0, z - 0.1), (side * 1.0, 0, z + 0.25), (side * 0.95, 0, z + 0.85)], 0.13, trim, taper=lambda t: 1 - t * 0.8).parent = group
    rnd = random.Random(3)
    blossom = sphere(1, 12)
    blossom.materials.append(mat("coral", 0.8, sheen=0.4, bump=0.5, grain=6))
    leaf = petal_mesh(1, 0.9)
    leaf.materials.append(mat("pink", 0.6, sheen=0.3, sss=0.2))
    for x, y, s in ((-1.5, 6, 1.0), (1.2, 9, 1.25), (17.5, 8, 1.3), (20, 13, 1.1), (-6, 12, 1.2), (14, 4, 0.8), (23, 17, 1.4)):
        tube([(x, y, 0), (x + 0.2, y, 1.3 * s), (x - 0.1, y, 2.4 * s)], 0.17 * s, mat("wood", 0.9))
        for k in range(620):
            a, b, r = rnd.uniform(0, TAU), rnd.uniform(-0.45, 1), rnd.uniform(0.3, 1.55) * s
            at = (x + math.cos(a) * r * 1.2 * math.cos(b * 1.2), y + math.sin(a) * r * math.cos(b * 1.2), 2.7 * s + b * 1.15 * s)
            if k < 45:
                add(blossom, None, at, scale=rnd.uniform(0.16, 0.34) * s)
            else:
                add(leaf, None, at, [rnd.uniform(0, 6) for _ in range(3)], rnd.uniform(0.16, 0.3) * s)
    embers(rnd, 90, (-12, 0, 0.5), (24, 14, 9), "pink", 2, (0.03, 0.06))
    embers(rnd, 160, (-90, 160, 25), (110, 180, 80), "hemp", 9, (0.1, 0.24))
    haze((300, 60, 6), (0, 44, 2), 0.02, "blue")
    area((-14, -16, 18), (8, 14, 6), 9000, 9, "ice")
    area((26, -2, 10), (9, 14, 7), 5200, 5, "kaki")
    point((8, 5, 1.2), 500, 0.8, "kaki")
    camera((1, -19, 2.8), (4.4, 14, 7.6), 27)


def dragon():
    """Dragón enroscado en su perla."""
    world("deepPine", 0.4, "night")
    rnd = random.Random(8)
    def path(t):
        a = t * TAU * 1.55 + 0.5
        r = 3.1 - t * 0.6
        return Vector((-9.5 + 15.2 * t + r * 0.5 * math.sin(a), 1.4 + r * 0.95 * math.cos(a), 0.2 + r * 0.9 * math.sin(a)))
    def width(t):
        return 1.34 * min(1, 0.32 + t * 1.5) * (1 - 0.12 * max(0, t - 0.85) / 0.15)
    N = 230
    def frame(t):
        p = path(t)
        tangent = (path(min(1, t + 0.002)) - path(max(0, t - 0.002))).normalized()
        side = tangent.cross(Vector((0, 0, 1))).normalized()
        return p, tangent, side, side.cross(tangent).normalized()
    def skin(u, v):
        p, _, side, up = frame(v)
        a = u * TAU
        r = width(v) * 0.95
        return tuple(p + side * math.cos(a) * r + up * math.sin(a) * r)
    add(surface(skin, 32, N, close_u=True), mat("deepPine", 0.6))
    def plate(u, v):
        x = u * 2 - 1
        w = math.sin(math.pi * min(1, 0.24 + v * 0.62)) * (1 - v**5)
        return x * 0.5 * w, v, 0.2 * (1 - x * x) * w - 0.12 * v
    scale = surface(plate, 8, 9)
    greens = [mat("sea", 0.28, 0.35, 0.6), mat("pine", 0.28, 0.35, 0.6), mat("deepSea", 0.3, 0.35, 0.6)]
    belly = mat("hemp", 0.4, coat=0.4)
    copies = []
    for m in greens + [belly]:
        data = scale.copy()
        data.materials.append(m)
        copies.append(data)
    around = 20
    for i in range(N):
        t = i / N
        p, tangent, side, up = frame(t)
        r = width(t)
        for k in range(around):
            a = TAU * (k + 0.5 * (i % 2)) / around
            normal = side * math.cos(a) + up * math.sin(a)
            under = math.sin(a) < -0.62
            across = (-tangent).cross(normal)
            m = Matrix((across * r * 0.4, -tangent * r * 0.46, normal * r * 0.55)).transposed().to_4x4()
            m.translation = p + normal * r * 0.93 + tangent * r * 0.2
            obj = add(copies[3] if under else copies[(i + k * 2) % 7 % 3], None)
            obj.matrix_world = m
    fin = mat("kaki", 0.45, coat=0.3)
    data = bake(add(slab(parse("M0 0L10 0C9 8 13 16 20 22C9 21 2 13 0 0Z"), 1.2, 0.4)))
    data.materials.clear()
    data.materials.append(fin)
    for i in range(6, N, 4):
        p, tangent, side, up = frame(i / N)
        r = width(i / N)
        m = Matrix((-tangent * 0.052 * r, -up * 0.052 * r, side * 0.09)).transposed().to_4x4()
        m.translation = p + up * r * 0.96 + tangent * 0.2
        obj = add(data, None)
        obj.matrix_world = m
    # La cabeza es la máscara de jade, a escala.
    head = path(1)
    group = empty(tuple(head + Vector((0.55, -0.7, 0.35))), (math.radians(84), math.radians(4), math.radians(-14)), 0.041)
    masks.jade(masks.Mask(masks.face(60, 66, 30, 11), group, 0.7))
    mane = mat("kaki", 0.5, coat=0.3)
    for k in range(17):
        a = math.radians(-35 + 250 * k / 16)
        length = 1.9 + 0.5 * math.sin(k * 2.4)
        base = head + Vector((0.55 + math.cos(a) * 1.35, 0.1, 0.35 + math.sin(a) * 1.35))
        tip = base + Vector((math.cos(a) * length * 0.6, 1.9, math.sin(a) * length * 0.75))
        mid = (base + tip) / 2 + Vector((math.cos(a) * 0.4, 0, math.sin(a) * 0.4))
        tube([tuple(base), tuple(mid), tuple(tip)], 0.3, mane, taper=lambda t: 1 - t * 0.95)
    add(sphere(0.95, 48), mat("mustard", 0.2, emit=3.4), (9.3, -1.6, -1.1))
    point((9.3, -2.6, -1.1), 900, 0.9, "mustard")
    puff = sphere(1, 24)
    puff.materials.append(mat("ice", 0.95, sss=0.3))
    for _ in range(190):
        x = rnd.uniform(-16, 17)
        add(puff, None, (x, rnd.uniform(-1, 7), -4.6 + rnd.uniform(-0.6, 0.7) + 0.5 * math.sin(x * 0.7)), scale=rnd.uniform(0.6, 1.5))
    disc(7.5, mat("hemp", emit=1.1), (-1.5, 60, 13))
    haze((90, 20, 10), (0, 22, -3), 0.03, "sea")
    area((-6, -14, 14), (3, 0, 0), 5200, 8, "hemp")
    area((16, 8, 6), (4, 1, 0), 5200, 5, "kaki")
    area((-14, 5, -2), (0, 0, 0), 2200, 6, "sea")
    camera((1.3, -19, 1.6), (1.6, 0, 0.0), 35)


def treasure():
    """Monedas koban con el colmillo grabado y el emblema de KIBA en oro."""
    world("wine", 0.2, "ink")
    scene = bpy.context.scene
    oval = [(1.0 * math.cos(TAU * i / 48), 0.62 * math.sin(TAU * i / 48)) for i in range(48)]
    coin = bake(add(slab([oval], 0.075, 0.025)))
    coin.materials.clear()
    metal = mat("gold", 0.25, 1, bump=0.16, grain=5)
    coin.materials.append(metal)
    fang = bake(add(slab([[(x * 0.05 - 0.25, y * 0.055 - 0.3) for x, y in parse(FANG)[0]]], 0.03, 0.008)))
    fang.materials.clear()
    fang.materials.append(mat("ochre", 0.4, 1))
    ribs = [[(-0.8 + 0.0 * k, -0.1 + k), (-0.42, -0.1 + k), (-0.42, -0.06 + k), (-0.8, -0.06 + k)] for k in (0.0, 0.1, -0.1)]
    rib = bake(add(slab(ribs, 0.02, 0.004)))
    rib.materials.clear()
    rib.materials.append(mat("ochre", 0.4, 1))
    bpy.ops.rigidbody.world_add()
    scene.rigidbody_world.substeps_per_frame = 12
    scene.rigidbody_world.solver_iterations = 20
    def solid(obj, kind, shape, mass=1.0):
        bpy.context.view_layer.objects.active = obj
        for o in bpy.context.selected_objects:
            o.select_set(False)
        obj.select_set(True)
        bpy.ops.rigidbody.object_add(type=kind)
        obj.rigid_body.collision_shape = shape
        obj.rigid_body.mass = mass
        obj.rigid_body.friction = 0.75
        obj.rigid_body.restitution = 0.05
        obj.rigid_body.use_margin = True
        obj.rigid_body.collision_margin = 0.004
    floor = box((60, 60, 1), mat("wine", 0.85, sheen=0.15, bump=0.4, grain=1.2), (0, 0, -0.5), bevel=0)
    solid(floor, "PASSIVE", "BOX")
    lac = mat("ink", 0.22, coat=1)
    tray = empty((3.2, 0.2, 0))
    for size, at in (((6.4, 0.24, 1.7), (3.2, 2.3, 0.85)), ((6.4, 0.24, 1.1), (3.2, -1.7, 0.55)), ((0.24, 4.2, 1.7), (0.05, 0.3, 0.85)), ((0.24, 4.2, 1.7), (6.35, 0.3, 0.85))):
        b = box(size, lac, at, bevel=0.03)
        solid(b, "PASSIVE", "BOX")
        w, d, h = size
        box((w + 0.03, d + 0.03, 0.09), metal, (at[0], at[1], h), bevel=0.02)
    rnd = random.Random(5)
    coins = []
    for i in range(250):
        spill = i % 5 == 0
        x = rnd.uniform(-5.5, 11) if spill else rnd.uniform(0.9, 5.5)
        y = rnd.uniform(-4.2, -2.4) if spill else rnd.uniform(-1.0, 1.7)
        obj = add(coin, None, (x, y, 1.2 + i * 0.055 if not spill else 0.6 + rnd.uniform(0, 3)), (rnd.uniform(-0.7, 0.7), rnd.uniform(-0.7, 0.7), rnd.uniform(0, 6)), 0.8)
        solid(obj, "ACTIVE", "CONVEX_HULL", 0.4)
        for data, sign in ((fang, 1), (fang, -1), (rib, 1), (rib, -1)):
            mark = add(data, None, (0, 0, sign * 0.045))
            mark.parent = obj
        coins.append(obj)
    scene.frame_end = 170
    scene.rigidbody_world.point_cache.frame_end = 170
    for f in range(1, 171):
        scene.frame_set(f)
    logo = empty((3.3, 1.2, 3.05), (math.radians(84), 0, math.radians(-6)), 0.074)
    for d, m, z in (
        ("M1 1L19 10L13 15L24 31L35 15L29 10L47 1L41 22L32 27L37 26L24 43L11 26L16 27L7 22Z", metal, 0),
        ("M24 5L30 14L24 24L18 14Z", metal, 1.4),
    ):
        shape = [[(x - 24, y - 22) for x, y in p] for p in parse(d)]
        data = bake(add(slab(shape, 5, 0.9)))
        data.materials.clear()
        add(data, m, (0, 0, z)).parent = logo
    for sx in (-1, 1):
        shape = [[(sx * (x - 24), y - 22) for x, y in parse("M5 12L14 18L17 23L9 19Z")[0]]]
        data = bake(add(slab(shape, 1.6, 0.3)))
        data.materials.clear()
        add(data, mat("hemp", emit=1.6), (0, 0, 2.4)).parent = logo
    embers(rnd, 60, (-8, -3, 0.5), (12, 5, 6), "mustard", 14, (0.012, 0.035))
    area((-6, -8, 10), (3, 0, 1.6), 1500, 3, "hemp")
    area((13, 4, 6), (3, 0, 1.5), 1700, 3, "kaki")
    area((2, 9, 8), (3, 0, 2), 1500, 5, "mustard")
    camera((-0.2, -13.2, 4.4), (1.75, 0, 2.3), 32, (3.2, 0.0, 2.2), 1.0)


def hero_mask(draw, form, at, size, turn):
    group = empty(at, turn, size)
    draw(masks.Mask(form, group))
    return group


def kitsune():
    """Máscara de zorro en el sendero de los torii."""
    world("wine", 0.25, "ink")
    for i in range(13):
        torii((5.0 - i * 0.55, 5 + i * 4.4, -3.4), 1.15 if i else 1.2, "red", math.radians(7))
    ground(mat("ink", 0.35, bump=0.35, grain=1.1), -3.4)
    rnd = random.Random(4)
    for i in range(9):
        for side in (-1, 1):
            lantern((5.2 - i * 0.75 + side * (4.2 - i * 0.05), 5.5 + i * 5, 1.6 + 0.2 * math.sin(i)), 0.85, "kaki", 1.7)
    hero_mask(masks.fox, masks.face(nose=11, nose_y=(-12, 38)), (3.75, 0, 0.35), 0.046, (math.radians(86), math.radians(-7), math.radians(-13)))
    leaf = petal_mesh(1, 0.62, 0.3, -0.05)
    leaf.materials.append(mat("kaki", 0.6, sheen=0.3))
    for _ in range(46):
        add(leaf, None, (rnd.uniform(-9, 10), rnd.uniform(-3.5, 9), rnd.uniform(-3, 4)), [rnd.uniform(0, 6) for _ in range(3)], rnd.uniform(0.12, 0.34))
    embers(rnd, 60, (-9, -3, -3), (10, 9, 4), "mustard", 16, (0.01, 0.03))
    haze((60, 70, 12), (0, 42, 1), 0.02, "kaki")
    area((-5, -9, 7), (3.7, 0, 0.5), 1100, 3.5, "hemp")
    area((9.5, 2.5, 2.5), (3.7, 0, 0.4), 1200, 2, "kaki")
    area((-3, 3, -1), (3.7, 0, 0.4), 350, 2, "blue")
    camera((0.6, -14, 0.0), (1.45, 0, 0.35), 34, (3.7, -1, 0.3), 0.7)


def shogun():
    """Casco de general entre estandartes y brasas."""
    world("rust", 0.35, "wine")
    rnd = random.Random(2)
    glow, dark = mat("rust", emit=0.75), mat("#8f2407", emit=0.5)
    for k in range(28):
        a0, a1 = TAU * k / 28, TAU * (k + 1) / 28
        add(mesh([(4, 30, 1), (4 + 90 * math.cos(a0), 30, 1 + 90 * math.sin(a0)), (4 + 90 * math.cos(a1), 30, 1 + 90 * math.sin(a1))], [(0, 1, 2)], False), glow if k % 2 else dark)
    for x, y, c in ((-8.5, 12, 7), (-5.3, 9, 4), (9.0, 9, 7), (12.2, 12, 4), (-11.8, 15, 7), (15.4, 15, 7)):
        standard(x, y, 6.4, 1.9, c, x + 40, z=-3.6)
    group = hero_mask(masks.kabuto, masks.face(62, 76, 26, 8, (22, 46), 0, cheek=0), (3.9, 0, 0.42), 0.0405, (math.radians(87), math.radians(5), math.radians(-11)))
    embers(rnd, 220, (-9, -4, -3.5), (12, 8, 4.5), "mustard", 22, (0.008, 0.034))
    haze((70, 24, 12), (0, 15, 0), 0.02, "kaki")
    area((-5, -9, 7), (3.9, 0, 0.5), 1300, 3.5, "hemp")
    area((10, 3, 2), (3.9, 0, 0), 1700, 2, "mustard")
    area((-3, 3, 0), (3.9, 0, 0), 700, 2, "red")
    camera((0.6, -14, -0.2), (1.45, 0, 0.42), 34, (3.9, -1, 0.3), 0.8)


def frost():
    """Caverna de colmillos de hielo."""
    world("blue", 0.4, "night")
    rnd = random.Random(6)
    ice = mat("ice", 0.08, glass=0.92, bump=0.12, grain=1.6)
    solid_ice = mat("deepIce", 0.25, coat=0.8, sss=0.4, bump=0.25, grain=1.5)
    def crystal(at, tall, wide, turn, m):
        sides = 6
        jitter = [rnd.uniform(0.82, 1.12) for _ in range(sides)]
        ring = lambda r, z: [(r * jitter[k] * math.cos(TAU * k / sides), r * jitter[k] * math.sin(TAU * k / sides), z) for k in range(sides)]
        v = ring(wide * 0.8, 0) + ring(wide, tall * 0.62) + [(wide * 0.15, 0, tall)]
        f = [tuple(range(sides))[::-1]]
        f += [(k, (k + 1) % sides, sides + (k + 1) % sides, sides + k) for k in range(sides)]
        f += [(sides + k, sides + (k + 1) % sides, 2 * sides) for k in range(sides)]
        obj = add(mesh(v, f, False), m, at, turn)
        b = obj.modifiers.new("canto", "BEVEL")
        b.width, b.segments = 0.02, 2
        return obj
    for _ in range(80):
        a = rnd.uniform(-1, 1)
        x = 4.4 + a * 3.2
        crystal((x, rnd.uniform(-1, 2.6), -3.2), (4.9 - abs(a) * 2.7) * rnd.uniform(0.6, 1.12), rnd.uniform(0.24, 0.6), (rnd.uniform(-0.15, 0.2), a * 0.62, rnd.uniform(0, 6)), ice if rnd.random() < 0.7 else solid_ice)
    for _ in range(60):
        x = rnd.uniform(-15, 17)
        crystal((x, rnd.uniform(2, 11), -3.4), rnd.uniform(0.5, 2.6), rnd.uniform(0.2, 0.6), (rnd.uniform(-0.3, 0.3), rnd.uniform(-0.4, 0.4), 0), solid_ice)
    for i in range(48):
        x = -14 + i * 0.66 + rnd.uniform(-0.2, 0.2)
        long = rnd.uniform(0.7, 3.0) * (0.45 if 1 < x < 8 else 1)
        w = rnd.uniform(0.2, 0.42)
        def fn(u, v, w=w, long=long):
            r = w * (1 - v) ** 0.8 * (1 + 0.07 * math.sin(v * 24))
            return r * math.cos(u * TAU) + 0.25 * v * v, r * math.sin(u * TAU), -long * v
        add(surface(fn, 18, 24, close_u=True), ice, (x, rnd.uniform(-0.5, 5), 4.0))
    snow = mat("hemp", 0.9, sss=0.5, bump=0.3, grain=1.2)
    ground(snow, -3.35, 90, 0.1)
    add(sphere(0.75, 40), mat("kaki", emit=6), (4.3, 1.1, -1.5))
    point((4.3, 0.6, -1.4), 1600, 0.7, "kaki")
    disc(6, mat("hemp", emit=1.4), (-9, 40, 8))
    embers(rnd, 240, (-10, -5, -3), (12, 9, 4), "hemp", 3, (0.01, 0.035))
    haze((60, 26, 14), (0, 20, 0), 0.03, "blue")
    area((-7, -8, 8), (4, 0, 0), 2600, 5, "ice")
    area((13, 5, 4), (4, 0, 0), 2600, 4, "blue")
    camera((0.7, -14, -0.6), (1.6, 0, 0.3), 34, (4.2, 0, 0), 1.4)


def blossom():
    """Rama de cerezo frente a la luna."""
    world("plum", 0.4, "deepPlum")
    disc(6.6, mat("hemp", emit=1.7), (9.5, 26, 1.2))
    rnd = random.Random(11)
    bark = mat("wood", 0.9, bump=0.9, grain=3, vary=0.4)
    def branch(points, r0, r1):
        dense = []
        pts = [Vector(p) for p in points]
        for a, b, c, d in zip([pts[0]] + pts, pts, pts[1:], pts[2:] + [pts[-1]]):
            for k in range(10):
                t = k / 10
                dense.append(0.5 * ((2 * b) + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t**3))
        dense.append(pts[-1])
        tube([tuple(p) for p in dense], r0, bark, taper=lambda t: 1 - t * (1 - r1 / r0))
        return dense
    main = branch([(12, 1, 3.6), (8.6, 0.4, 2.2), (6.2, 0, 0.9), (3.6, 0.2, 0.7), (1.0, 0, -0.5), (-1.6, 0.2, -0.7), (-4.2, 0.4, -1.7)], 0.3, 0.04)
    twigs = [branch(p, 0.12, 0.025) for p in (
        [(6.2, 0, 0.9), (5.4, -0.3, -0.5), (5.9, -0.5, -1.9)], [(3.6, 0.2, 0.7), (2.9, 0, 1.9), (3.4, 0.2, 3.0)],
        [(1.0, 0, -0.5), (0.4, -0.4, 0.7), (-0.6, -0.3, 1.6)], [(8.6, 0.4, 2.2), (8.7, 0, 0.6), (8.1, -0.2, -0.9)],
        [(-1.6, 0.2, -0.7), (-2.2, 0, 0.3), (-3.2, 0, 0.8)],
    )]
    spots = [(p, 1.0) for p in main[6:] if rnd.random() < 0.46] + [(p, 0.9) for t in twigs for p in t[3:] if rnd.random() < 0.55]
    for p, s in spots:
        at = p + Vector((rnd.uniform(-0.5, 0.5), rnd.uniform(-0.7, -0.05), rnd.uniform(-0.45, 0.45)))
        flower(tuple(at), s * rnd.uniform(0.52, 0.86), (math.radians(90) + rnd.uniform(-0.7, 0.7), rnd.uniform(-0.6, 0.6), rnd.uniform(-0.7, 0.7)), rnd, rnd.choice(["pink", "pink", "hemp", "coral"]))
    loose = petal_mesh()
    loose.materials.append(mat("pink", 0.55, sheen=0.3, sss=0.25))
    for _ in range(80):
        add(loose, None, (rnd.uniform(-10, 11), rnd.uniform(-6, 9), rnd.uniform(-4, 4.5)), [rnd.uniform(0, 6) for _ in range(3)], rnd.uniform(0.12, 0.32))
    for x, y, s in ((-7, 17, 1.6), (-3.5, 21, 1.4), (17, 18, 1.6)):
        lantern((x, y, 2.5), s, "kaki", 3.2)
    area((-5, -9, 8), (4, 0, 0), 1700, 4, "hemp")
    area((12, 5, 5), (4, 0, 0), 900, 3, "kaki")
    camera((1.1, -13, 0.2), (1.7, 0, 0.35), 41, (4.2, -0.5, 0.3), 1.0)


def islands():
    """Mar de abanicos con un torii entre las olas."""
    world("#f0b79c", 0.85, "hemp")
    disc(9.5, mat("red", emit=1.15), (10.5, 40, 6.5))
    tones = [("sea", "hemp"), ("deepSea", "ice"), ("blue", "hemp"), ("sea", "ice")]
    made = []
    for a, b in tones:
        group = []
        for i, r in enumerate((1.0, 0.8, 0.6, 0.4, 0.2)):
            data = lathe([(0, 0), (r, 0), (r, 0.12 + i * 0.05), (r - 0.03, 0.15 + i * 0.05), (0, 0.15 + i * 0.05)], 72)
            data.materials.append(mat(a if i % 2 == 0 else b, 0.55, coat=0.15, bump=0.05))
            group.append(data)
        made.append(group)
    rnd = random.Random(1)
    for row in range(12):
        y = 13 - row * 1.55
        size = 1.75
        for col in range(-9, 11):
            x = col * size * 2 + (size if row % 2 else 0)
            z = -3.0 - row * 0.32 + 0.38 * math.sin(x * 0.42 + row * 0.9)
            for data in made[(row + col) % 4 if row % 3 else row % 4]:
                add(data, None, (x, y, z), (math.radians(78), 0, 0), size)
    torii((4.8, 7.5, -2.9), 0.98, "red", math.radians(-9))
    cloud = mat("hemp", 0.9)
    for x, z, w in ((-9, 4.2, 5), (-5.5, 3.5, 3.4), (1.5, 5.6, 4.2), (15, 3.2, 4)):
        for k, dz in enumerate((0, -0.42, -0.84)):
            box((w * (1 - 0.18 * k), 0.24, 0.32), cloud, (x + k * 0.6, 22 - k * 0.2, z + dz), bevel=0.15)
    for x, z, s in ((-4, 2.6, 0.5), (-2.5, 3.3, 0.38), (-5.6, 1.9, 0.34)):
        for side in (-1, 1):
            tube([(x, 9, z), (x + side * s * 0.6, 9, z + s * 0.5), (x + side * s * 1.4, 9, z + s * 0.2)], 0.05, mat("ink", 0.8), taper=lambda t: 1 - t * 0.8)
    area((-10, -9, 13), (3, 4, -1), 5200, 6, "hemp")
    area((16, 12, 9), (4, 5, 0), 3600, 4, "kaki")
    camera((1.2, -16, 1.3), (1.9, 4, 0.75), 31)


def twilight():
    """Campamento bajo las estrellas, con el lobo dibujado en el cielo."""
    world("plum", 0.42, "night")
    rnd = random.Random(9)
    ridge(420, 60, 0, 42, 14, mat("#3d2350", 1), 210, 1.2)
    ridge(420, 60, -2, 24, 31, mat("#241636", 1), 130, 1.0)
    ground(mat("#1b1830", 0.95, bump=0.6, grain=1.1, vary=0.4), wave=0.12)
    canvas = [mat("hemp", 0.85, sheen=0.3, bump=0.15), mat("kaki", 0.85, sheen=0.3, bump=0.15), mat("blue", 0.85, sheen=0.3, bump=0.15)]
    def tent(at, size, turn, m):
        group = empty(at, (0, 0, turn), size)
        sides = 8
        def fn(u, v):
            k = u * sides
            i, t = int(k) % sides, k - int(k)
            a0, a1 = TAU * (i + 0.62) / sides, TAU * (i + 1.62) / sides
            r = 1.5 * (1 - v) ** 1.25 + 0.05
            x = (math.cos(a0) * (1 - t) + math.cos(a1) * t) * r
            y = (math.sin(a0) * (1 - t) + math.sin(a1) * t) * r
            return x, y, 2.5 * v
        data = surface(fn, 64, 14, close_u=True)
        obj = add(data, m)
        obj.parent = group
        solidify(obj, 0.03)
        flap = mat("mustard", emit=7)
        front = -math.pi / 2
        add(mesh([(-0.34, -1.4, 0.02), (0.34, -1.4, 0.02), (0.0, -0.8, 1.35)], [(0, 1, 2)], False), flap).parent = group
        tube([(0, 0, 2.4), (0, 0, 3.0)], 0.03, mat("wood", 0.7)).parent = group
        add(mesh([(0, 0, 2.95), (0, 0, 2.62), (0.62, 0, 2.74)], [(0, 1, 2)], False), mat("red", 0.8)).parent = group
    for x, y, s, t, c in ((1.2, 5.0, 1.15, 0.2, 0), (4.6, 7.4, 1.35, -0.1, 1), (8.4, 5.6, 1.25, -0.35, 2), (12.4, 10, 1.4, -0.4, 0), (-3.2, 10.5, 1.3, 0.3, 2), (16.5, 15, 1.5, -0.2, 1), (-8.5, 15, 1.4, 0.4, 0)):
        tent((x, y, 0), s, t, canvas[c])
    fire = (4.9, 2.4, 0)
    for k in range(7):
        a = TAU * k / 7
        tube([(fire[0] + 0.55 * math.cos(a), fire[1] + 0.55 * math.sin(a), 0.05), (fire[0], fire[1], 0.55)], 0.08, mat("wood", 0.9, bump=0.5))
        s = rnd.uniform(0.6, 1.1)
        ox, oy = 0.2 * math.cos(a * 2.3), 0.2 * math.sin(a * 2.3)
        def flame(u, v, s=s):
            r = 0.2 * s * math.sin(math.pi * min(1, 0.22 + v * 0.78)) ** 1.1
            return r * math.cos(u * TAU) + 0.12 * math.sin(v * 5 + s * 9), r * math.sin(u * TAU), v * 1.25 * s
        add(surface(flame, 14, 16, close_u=True), mat("mustard" if k % 2 else "kaki", emit=4.5), (fire[0] + ox, fire[1] + oy, 0.12))
    for x, y, c in ((-0.9, 3.2, 0), (10.9, 3.4, 4), (7.1, 9.6, 7)):
        standard(x, y, 3.2, 0.92, c, c, wind=0.8)
    dark = mat("#15283a", 0.9)
    for _ in range(120):
        x = rnd.uniform(-34, 42)
        y = rnd.uniform(17, 46)
        pine((x, y, 0), rnd.uniform(1.3, 2.7), rnd, dark)
    embers(rnd, 45, (3.9, 1.6, 0.8), (6.6, 3.6, 5.5), "kaki", 26, (0.01, 0.03))
    embers(rnd, 420, (-130, 215, 26), (150, 235, 112), "hemp", 10, (0.1, 0.34))
    # Constelación del lobo.
    stars = [(-22, 58), (-16, 73), (-9, 61), (0, 60), (7, 73), (12, 58), (8, 47), (0, 36), (-10, 45)]
    joins = list(zip(range(9), [1, 2, 3, 4, 5, 6, 7, 8, 0])) + [(2, 8), (3, 6)]
    place = lambda s: (s[0] * 0.62 + 30, 205, s[1] * 0.62 + 15)
    for s in stars:
        add(sphere(0.62, 14), mat("mustard", emit=14), place(s))
    for a, b in joins:
        tube([place(stars[a]), place(stars[b])], 0.12, mat("coral", emit=1.6))
    haze((300, 70, 7), (0, 60, 2), 0.014, "plum")
    point((fire[0], fire[1], 1.1), 900, 0.5, "kaki")
    area((-9, -8, 12), (4, 6, 1), 1500, 8, "ice")
    camera((0.8, -11, 1.8), (3.1, 6, 3.5), 26)


def drift():
    """Bandera de meta y estelas para juegos de carreras."""
    world("deepSea", 0.5, "ink")
    def ribbon(x0, wide, color, y, seed, rough=0.42, check=False):
        rnd = random.Random(seed)
        p = [rnd.uniform(0, 7) for _ in range(3)]
        def fn(u, v):
            z = 5 - v * 10
            x = x0 + u * wide + (0.5 - v) * -4.6
            fold = 0.42 * math.sin(u * wide * 1.5 + v * 5 + p[0]) + 0.2 * math.sin(u * wide * 3.3 - v * 8 + p[1]) + 0.3 * math.sin(v * 6 + p[2])
            return x, y + fold, z
        nu, nv = max(12, int(wide * 24)), 220
        data = surface(fn, nu, nv)
        if check:
            data.materials.append(mat("ink", rough, sheen=0.4))
            data.materials.append(mat("hemp", rough, sheen=0.4))
            cols, rows = 5, 12
            for f in data.polygons:
                j, i = divmod(f.index, nu)
                f.material_index = (i * cols // nu + j * rows // nv) % 2
        obj = add(data, None if check else mat(color, rough, coat=0.3, sheen=0.3))
        solidify(obj, 0.03)
    ribbon(-13.5, 8.0, "deepSea", 2.2, 1)
    ribbon(-6.2, 0.7, "ice", 1.4, 2)
    ribbon(-4.9, 1.3, "sea", 0.9, 3)
    ribbon(-3.1, 2.1, "kaki", 0.4, 4, 0.34)
    ribbon(-0.6, 0.5, "mustard", 0.0, 5)
    ribbon(0.3, 5.0, "ink", -0.4, 6, 0.38, True)
    ribbon(5.7, 1.7, "kaki", 0.3, 7, 0.34)
    ribbon(7.8, 0.5, "mustard", 0.7, 8)
    ribbon(8.7, 8.0, "deepSea", 1.7, 9)
    area((-9, -8, 9), (1, 0, 0), 2300, 3, "hemp")
    area((13, -4, 1), (3, 0, 0), 1700, 2, "kaki")
    area((-4, -9, -7), (1, 0, 0), 600, 5, "sea")
    camera((0.6, -16, 0.4), (1.0, 0, 0), 48)


def fangs():
    """Las fauces: el origen del nombre."""
    world("ink", 0.2)
    enamel = mat("bone", 0.18, coat=0.8, sss=0.3, bump=0.12, grain=1.2)
    gum = mat("red", 0.3, coat=0.9, bump=0.5, grain=2.4, vary=0.35, sss=0.2)
    rnd = random.Random(3)
    center, rx, ry = 3.0, 8.6, 5.2
    def arch(sign, base):
        def fn(u, v):
            a = math.pi * u
            b = v * TAU
            r = 1.15 + 0.16 * math.sin(u * 44)
            x = center - rx * math.cos(a)
            y = 4.4 - ry * math.sin(a)
            return x + 0.7 * r * math.cos(b) * math.cos(a), y - 0.8 * r * math.cos(b) * math.sin(a), base + sign * (0.9 * math.sin(b) * r + 0.7)
        add(surface(fn, 220, 28), gum)
    arch(1, 2.7)
    arch(-1, -2.9)
    count = 15
    for sign, base in ((1, 2.75), (-1, -2.95)):
        for i in range(count):
            u = (i + 0.5) / count
            a = math.pi * (0.07 + 0.86 * u)
            x, y = center - rx * math.cos(a), 4.4 - ry * math.sin(a)
            k = abs(i - count // 2)
            long = {3: 3.3 if sign > 0 else 2.5, 0: 1.7, 1: 1.75, 2: 1.9}.get(k, 2.0 - 0.12 * k) * (1 if sign > 0 else 0.84)
            w = 0.62 if k == 3 else 0.52
            lean = (1 if i > count // 2 else -1) * (0.1 if k else 0)
            def fn(u2, v, w=w, long=long, lean=lean):
                r = w * (1 - v**1.7) ** 0.9 * (1 + 0.12 * math.sin(v * 5))
                b = u2 * TAU
                return r * math.cos(b) - lean * long * v * v, r * 0.8 * math.sin(b) + 0.34 * long * v * v * 0.4, -sign * long * v
            add(surface(fn, 28, 30, close_u=True), enamel, (x, y, base + sign * 0.1))
            if k == 3 and sign > 0:
                add(lathe([(w * 1.0, -0.98), (w * 1.13, -0.94), (w * 1.13, -0.6), (w * 1.02, -0.56)], 32), mat("gold", 0.22, 1), (x, y, base), scale=(1, 0.84, 1))
    disc(70, mat("rust", emit=0.55), (center, 26, 0))
    add(sphere(2.5, 40), mat("mustard", emit=7), (center, 17, -0.6))
    def tongue(u, v):
        b = math.pi * u
        y = 12 - v * 13
        w = 2.5 * (1 - v**5) ** 0.5
        return center + 0.2 + w * math.cos(b), y, -3.9 + 0.9 * math.sin(b) + 0.9 * math.sin(v * 2.4) - 0.25 * math.exp(-((math.cos(b) * 4) ** 2))
    add(surface(tongue, 28, 40), mat("wine", 0.28, coat=0.9, bump=0.5, grain=4))
    embers(rnd, 160, (-6, -3, -3), (12, 12, 3), "mustard", 24, (0.012, 0.045))
    haze((40, 14, 12), (center, 12, 0), 0.05, "kaki")
    area((-6, -11, 6), (center, -1, 0), 1900, 4, "hemp")
    area((14, -7, -2), (center, 0, 0), 900, 3, "blue")
    camera((0.8, -14, 0.1), (1.6, 0, -0.1), 25)


def duel():
    """Dos katanas cruzadas ante el paño del clan."""
    world("deepPine", 0.25, "ink")
    cloth = mat("pine", 0.88, sheen=0.35, bump=0.2, grain=2)
    for i in range(7):
        x0 = -13 + i * 4.1
        def drape(u, v, x0=x0, i=i):
            x = x0 + u * 4.4
            return x, 4.2 + 0.34 * math.sin(u * 7 + i) * (0.3 + v) + 0.16 * math.sin(u * 17 + v * 3 + i), 5.4 - v * 11
        add(surface(drape, 40, 60), cloth)
    disc(2.5, mat("kaki", 0.85), (3.0, 3.3, 0.1))
    steel = mat("#dfe5ee", 0.24, 1)
    edge = mat("#ffffff", 0.32, 1, bump=0.25, grain=9)
    lace = mat("red", 0.8, sheen=0.4, bump=0.4, grain=8)
    ray = mat("hemp", 0.75, bump=0.9, grain=26)
    gold = mat("gold", 0.24, 1, bump=0.1, grain=5)
    def katana(at, turn, flip):
        group = empty(at, turn)
        long = 8.6
        def bow(t):
            return 0.62 * (t - 0.06) ** 2
        def section(u, v, low, high):
            t = v
            taper = 1 if t < 0.93 else max(0.02, 1 - ((t - 0.93) / 0.07) ** 1.6)
            w = 0.36 * (1 - 0.22 * t)
            a = u * 2
            face = 1 if a < 1 else -1
            k = low + (high - low) * (a if a < 1 else 2 - a)
            thick = 0.065 * (1 - abs(k - 0.25) / 0.78) * taper
            x = (k * w) if k < 0.5 else (0.5 + (k - 0.5) * taper) * w
            return flip * (x + bow(t) * 1.0), face * thick, t * long
        add(surface(lambda u, v: section(u, v, 0.0, 0.7), 12, 140), steel).parent = group
        add(surface(lambda u, v: section(u, v, 0.7, 1.02), 12, 140), edge).parent = group
        guard = add(lathe([(0, -0.05), (0.56, -0.05), (0.6, 0), (0.56, 0.05), (0, 0.05)], 44), gold, (flip * 0.17, 0, -0.05))
        guard.scale = (1, 0.8, 1)
        guard.parent = group
        def grip(u, v):
            a = u * TAU
            r = 1 + 0.03 * math.sin(v * 60)
            return flip * 0.17 + 0.2 * r * math.cos(a), 0.14 * r * math.sin(a), -0.1 - v * 2.7
        add(surface(grip, 24, 70, close_u=True), ray).parent = group
        for side in (1, -1):
            for phase in (0, math.pi):
                path = [(flip * 0.17 + 0.215 * math.cos(phase + side * k * 0.32), 0.158 * math.sin(phase + side * k * 0.32), -0.16 - k * 2.6 / 90) for k in range(91)]
                tube(path, 0.045, lace).parent = group
        add(lathe([(0, -2.98), (0.2, -2.96), (0.23, -2.78), (0, -2.76)], 28), gold, (flip * 0.17, 0, 0)).parent = group
    katana((0.34, 0.0, -0.95), (0, math.radians(72), 0), 1)
    katana((5.66, 0.5, -0.95), (0, math.radians(-72), 0), -1)
    rnd = random.Random(7)
    embers(rnd, 90, (2.4, -0.8, -0.9), (5.6, 0.6, 1.6), "mustard", 6, (0.008, 0.026))
    embers(rnd, 70, (-9, -4, -3), (12, 3, 4), "kaki", 6, (0.008, 0.02))
    area((-6, -9, 7), (4, 0, 0), 2100, 4, "hemp")
    area((12, -3, 4), (4, 0, 0), 1500, 2, "kaki")
    area((4, -5, -6), (4, 0, 0), 500, 4, "sea")
    area((2, -13, 5), (3, 0, 0), 1500, 9, "ice")
    camera((0.8, -14, 0.2), (1.75, 0, 0.05), 36)


scenes = {
    "covers/duel": (duel, 0.2),
    "covers/banners": (banners, 0.0), "covers/fangs": (fangs, 0.0), "dragon": (dragon, 0.0), "gold": (treasure, 0.75),
    "covers/kitsune": (kitsune, 0.35), "covers/shogun": (shogun, 0.1), "covers/frost": (frost, 0.1), "covers/blossom": (blossom, 0.2),
    "covers/castle": (castle, 0.4), "covers/islands": (islands, 0.0), "covers/twilight": (twilight, 0.5), "covers/drift": (drift, 0.2),
}

if __name__ == "__main__":
    args = sys.argv[sys.argv.index("--") + 1 :]
    out, width, samples = args[0], int(args[1]), int(args[2])
    for name in args[3:] or scenes:
        draw, exposure = scenes[name]
        begin(width, width // 3, samples, exposure)
        reset_mats()
        shared.clear()
        try:
            draw()
            shoot(out + "/" + name.replace("/", "-") + ".png")
            print("LISTO", name, flush=True)
        except Exception:
            import traceback
            print("FALLO", name, traceback.format_exc(), flush=True)

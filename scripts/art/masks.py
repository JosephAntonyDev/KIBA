"""Máscaras lacadas de KIBA. Se dibuja la mitad derecha y se refleja."""
import math
import sys

sys.path.insert(0, __file__.rsplit("masks.py", 1)[0])
from kit import *  # noqa: E402,F403


def lacquer(color):
    return mat(color, rough=0.32, coat=0.75, bump=0.06, grain=0.5)


def gold():
    return mat("gold", rough=0.24, metal=1.0, bump=0.05, grain=0.8)


def face(width=52, height=62, dome=24, nose=9, nose_y=(-6, 26), brow=5, brow_y=9, cheek=4):
    """Relieve de una cara: bóveda, tabique, ceja y pómulos. Recibe matrices."""
    def form(x, y):
        z = dome * (1 - (x / width) ** 2 - (y / height) ** 2)
        top, bottom = -nose_y[0], -nose_y[1]
        along = np.clip((top - y) / (top - bottom), 0, 1)
        z = z + nose * np.exp(-((x / (4 + 7 * along)) ** 2)) * np.sin(along * math.pi * 0.62) ** 1.2 * (y > bottom - 14) 
        z = z + brow * np.exp(-(((y - brow_y - np.abs(x) * 0.28) / 5) ** 2)) * (np.abs(x) < 40)
        z = z + cheek * np.exp(-(((np.abs(x) - 22) / 9) ** 2) - (((y + 12) / 9) ** 2))
        return z
    return form


def flat(x, y):
    return x * 0


def mirror(d):
    polygons = parse(d)
    return polygons + [[(-x, y) for x, y in reversed(p)] for p in polygons]


def whole(d):
    """Une las dos mitades de una placa que toca el eje, para que no quede costura."""
    out = []
    for p in parse(d):
        if p[0][0] < 0.05 and p[-1][0] < 0.05:
            out.append(p + [(-x, y) for x, y in reversed(p[1:-1] if p[-1] != p[0] else p[1:])])
        else:
            out += [p, [(-x, y) for x, y in reversed(p)]]
    return out


class Mask:
    def __init__(self, form, parent=None, voxel=0.5):
        self.form, self.parent, self.voxel, self.z = form, parent, voxel, 0.0

    def plate(self, d, color, lift=None, depth=2.6, bevel=0.8, trim=None, once=False, raw=None):
        """Placa simétrica. Cada una queda un poco por encima de la anterior."""
        self.z = self.z + 0.9 if lift is None else lift
        shape = parse(d) if once else whole(d)
        material = raw or (gold() if color == "gold" else lacquer(color))
        for polygon in shape:
            relief([polygon], material, self.form, self.z, depth, bevel, self.voxel, self.parent)
        if trim:
            inlay(shape, gold() if trim == "gold" else lacquer(trim), self.form, self.z + depth / 2 + 0.1, 0.62, True, self.parent)
        return self

    def lines(self, d, color="gold", radius=0.42, lift=None):
        shape = mirror(d)
        z = (self.z if lift is None else lift) + 1.5
        inlay(shape, gold() if color == "gold" else lacquer(color), self.form, z, radius, False, self.parent)
        return self

    def eyes(self, d, glow="kaki", power=None):
        """Hueco oscuro con una luz dentro."""
        self.plate(d, "ink", depth=2.2, bevel=0.4)
        for polygon in mirror(d):
            cx = sum(p[0] for p in polygon) / len(polygon)
            cy = sum(p[1] for p in polygon) / len(polygon)
            small = [(cx + (x - cx) * 0.66, cy + (y - cy) * 0.5) for x, y in polygon]
            relief([small], mat(glow, emit=power or 2.2), self.form, self.z + 0.75, 1.6, 0.3, self.voxel, self.parent)
        return self

    def bead(self, x, y, r, color, lift=0.0):
        for side in (1, -1) if x else (1,):
            z = float(self.form(np.array([side * x]), np.array([-y]))[0]) + self.z + 1.2 + lift
            add(sphere(r, 24), gold() if color == "gold" else lacquer(color), (side * x, -y, z)).parent = self.parent
        return self

    def cords(self, x, y, color="red"):
        """Cordón y borla a cada lado, como en una máscara de festival."""
        cloth = mat(color, rough=0.85, sheen=0.6, bump=0.3, grain=3)
        for side in (1, -1):
            z = float(self.form(np.array([side * x]), np.array([-y]))[0]) + 2
            path = [(side * (x + 3.2 * math.sin(t * 2.6)), -y - 19 * t, z * (1 - t) + 1.5 * t) for t in [i / 14 for i in range(15)]]
            tube(path, 0.85, cloth).parent = self.parent
            ex, ey, ez = path[-1]
            add(sphere(2.3, 20), gold(), (ex, ey, ez)).parent = self.parent
            for k in range(11):
                a = k / 10 - 0.5
                tube([(ex + a * 2, ey - 1, ez + math.cos(k * 2.1)), (ex + a * 5.4, ey - 13 - math.cos(a * 3) * 2, ez + math.cos(k * 1.7) * 1.2)], 0.52, cloth).parent = self.parent
        return self


def tiger(m):
    m.plate("M14 -30L20 -47L33 -50L40 -36L36 -22Z", "rust", 0).plate("M21 -34L25 -43L32 -44L34 -34Z", "ink", 1.2)
    m.plate("M0 -40C14 -42 28 -36 36 -24C42 -12 40 6 32 20C24 34 12 42 0 43Z", "kaki", 2, depth=3.4, trim="gold")
    m.plate("M0 4C10 2 20 6 25 14C24 27 13 39 0 40Z", "hemp", 4.2)
    m.plate("M9 -13C16 -21 27 -21 32 -12C27 -5 15 -4 9 -13Z", "hemp", 4)
    m.eyes("M11 -11C17 -18 26 -17 29 -11C24 -7 16 -6 11 -11Z", "mustard")
    for d in ("M0 -38L4 -37L2.4 -22L0 -18Z", "M8 -38L13 -36L8 -23L5 -26Z", "M17 -34L22 -31L14 -21L11.5 -24Z", "M39 -8L26 -5L39 -1Z", "M38 4L25 5L36 11Z", "M33 16L23 14L29 23Z"):
        m.plate(d, "ink", 5)
    m.plate("M0 3C5 3 9 5 9 8C7 12 3 14 0 15Z", "red", 6.4)
    m.plate("M0 19C8 21 15 19 19 16C18 28 9 36 0 37Z", "ink", 5.6)
    m.plate("M6 20.5L12 19.5L9.5 30Z", "bone", 8).plate("M6 35L10 32.5L7.5 25Z", "bone", 8)
    m.lines("M8 13C15 12 24 12 33 8M8 16C15 17 24 18 31 17", "ink", 0.35, 5)


def wolf(m):
    m.plate("M10 -28L30 -56L40 -18Z", "blue", 0, trim="gold").plate("M20 -30L30 -46L34 -24Z", "ink", 1.6)
    m.plate("M0 -34L14 -34L30 -24L44 -4L36 0L42 12L31 12L33 24L21 23L12 40L0 46Z", "blue", 2, depth=3.2)
    m.plate("M0 -30L10 -28L24 -16L32 0L22 8L12 32L0 38Z", "ice", 4)
    m.plate("M0 -31L5 -28L4 -8L0 -2Z", "blue", 5.2, trim="gold")
    m.eyes("M8 -9L27 -17C27 -9 21 -4 11 -4Z", "mustard")
    m.plate("M7 -13L29 -22L30 -18L9 -9Z", "ink", 6.2)
    m.plate("M0 2L6 4L10 20L6 25H0Z", "hemp", 5.6)
    m.plate("M0 21H7L5 28L0 30Z", "ink", 7.2)
    m.plate("M0 32L14 27L10 38L0 42Z", "ink", 6)
    m.plate("M6 30.5L11 28.8L9.5 37Z", "bone", 8)
    m.lines("M36 -4L26 2M37 10L25 10M30 22L21 16", "gold", 0.5, 4)


def cobra(m):
    m.plate("M0 -48C18 -50 28 -38 28 -28C50 -26 56 2 38 22C28 32 16 36 13 48H0Z", "mustard", 0, depth=3.2, trim="gold")
    m.plate("M28 -20C42 -12 42 8 32 17C23 8 22 -8 28 -20Z", "plum", 2.4, trim="gold")
    m.plate("M31 -10C36 -5 36 4 32 9C27 4 27 -4 31 -10Z", "kaki", 3.8)
    m.plate("M0 -43C13 -43 19 -34 18 -24L12 4L0 12Z", "deepPlum", 5, depth=3.4)
    m.eyes("M4 -22L16 -29C16 -21 12 -17 6 -17Z", "kaki")
    m.plate("M0 -40C4 -40 6 -36 5 -30L0 -24Z", "gold", 7)
    for i in range(5):
        y, w = 14 + i * 6.4, 13 - i * 0.9
        m.plate(f"M0 {y}H{w}L{w - 1.5} {y + 4.6}H0Z", "plum", 3)
    m.plate("M3.5 1L8 -1L6 17Z", "bone", 8.6)
    m.plate("M0 6L2 6L1.5 16L4 22L2.6 22.4L0 18Z", "red", 9)


def raven(m):
    m.plate("M0 -50L12 -42L31 -52L30 -36L50 -32L38 -18L53 -4L36 2L42 18L23 20L10 44L0 50Z", "ink", 0, depth=3.2, trim="gold")
    m.plate("M0 -44L10 -37L24 -44L24 -31L40 -27L31 -15L42 -4L29 0L33 12L19 14L8 34L0 38Z", "line", 1.8)
    m.plate("M0 -38L9 -30L20 -34L20 -24L31 -20L24 -9L31 1L20 4L12 14L0 18Z", "ink", 3.4)
    m.plate("M6 -17C13 -23 24 -23 27 -15C22 -8 11 -6 6 -17Z", "red", 4.6, trim="gold")
    m.eyes("M10 -16C14 -20 22 -19 24 -15C20 -11 13 -10 10 -16Z", "kaki")
    m.plate("M0 -10C7 -8 10 0 8 12L0 46Z", "mustard", 7.5, depth=5, bevel=1.6)
    m.plate("M0 -10L3 -7L2 38L0 43Z", "ochre", 10.6)
    m.lines("M14 -38L10 -28M34 -28L24 -22M38 -6L27 -3", "gold", 0.45, 3)


def lion(m):
    for ring, (count, r, size, color) in enumerate([(18, 47, 19, "wine"), (16, 41, 17, "red"), (14, 35, 15, "kaki")]):
        for i in range(count):
            a = math.tau * (i + ring * 0.5) / count
            c, s = math.cos(a), math.sin(a)
            shape = [(x * c - y * s, x * s + y * c) for x, y in [(r - size, -7), (r - 3, -5), (r + 7, 4), (r - 5, 6), (r - size, 7)]]
            relief([shape], lacquer(color), m.form, ring * 1.8, 2.6, 0.8, m.voxel, m.parent)
    m.plate("M0 -30C18 -32 31 -18 31 -1C31 16 19 34 0 38Z", "mustard", 6.2, depth=3.4, trim="gold")
    m.plate("M0 2C10 2 18 8 19 17C17 28 9 34 0 35Z", "hemp", 8)
    m.plate("M7 -13L25 -22L27 -16L9 -7Z", "red", 9)
    m.eyes("M8 -7L25 -14C25 -6 19 -2 11 -2Z", "kaki")
    m.plate("M0 -26L5 -24L3 -8L0 -4Z", "red", 8.4)
    m.plate("M0 3C6 3 10 5 9 9C6 13 3 14 0 15Z", "ink", 10)
    m.plate("M0 18C6 20 13 18 17 16C15 27 8 32 0 33Z", "ink", 9)
    m.plate("M5 20L11 18.4L8.6 29Z", "bone", 11)


def jade(m):
    m.plate("M9 -30C20 -38 24 -48 19 -60C38 -52 40 -34 27 -21Z", "gold", 0)
    m.plate("M0 -36L15 -34L29 -22L51 -24L38 -9L52 1L36 9L42 24L26 23L15 44L0 48Z", "deepPine", 1, depth=3.2, trim="gold")
    m.plate("M0 -32L13 -29L24 -18L36 -17L29 -6L37 1L28 7L30 17L20 18L11 36L0 40Z", "pine", 3)
    m.plate("M0 -28L9 -24L7 -6L13 4L11 18L0 22Z", "moss", 5)
    m.plate("M0 -34L5 -31L3.6 -10L0 -6Z", "gold", 7)
    m.plate("M7 -13L29 -23L31 -16L11 -6Z", "ink", 6)
    m.eyes("M9 -6L28 -14C28 -6 21 -1 12 -1Z", "mustard")
    m.plate("M3 14C8 10 13 12 13 17C10 21 5 20 3 14Z", "ink", 7)
    m.plate("M0 25L17 21L12 35L0 38Z", "ink", 6)
    m.plate("M4 26L9 24.6L7.6 35Z", "bone", 8).plate("M11 24L15 23L12.6 31Z", "bone", 8)
    m.lines("M14 18C30 18 34 30 30 42C28 50 36 54 44 50", "gold", 1.0, 5)


def fox(m):
    m.plate("M8 -28L36 -58L42 -14Z", "hemp", 0, trim="gold").plate("M17 -31L34 -48L36 -22Z", "red", 1.6)
    m.plate("M0 -30C14 -33 30 -28 40 -14C41 0 34 13 23 22L9 41L0 45Z", "hemp", 2.4, depth=3.4)
    m.plate("M0 -29L6 -27L4 -10L0 -4Z", "red", 4.6).plate("M10 -28L15 -26L8 -15Z", "red", 4.6)
    m.plate("M5 -11L34 -21L31 -14L8 -5Z", "red", 4.8)
    m.eyes("M8 -5L30 -14C28 -5 20 1 11 0Z", "kaki")
    m.plate("M14 7L35 0L29 9L15 14Z", "red", 4.8).plate("M15 17L28 13L21 21Z", "red", 4.8)
    m.plate("M0 31H7L5 38L0 41Z", "ink", 5.4)
    m.lines("M6 33C13 32 17 28 20 24M10 -2C8 8 6 18 7 28", "gold", 0.45, 4)
    m.bead(0, -20, 3.2, "gold", 3)
    m.cords(39, -4)


def shark(m):
    m.plate("M0 -54L9 -38L4 -20H0Z", "line", 6, depth=5, trim="gold")
    m.plate("M20 -6L52 6L44 14L22 14Z", "deepSea", 0, trim="gold")
    m.plate("M0 -46C13 -42 23 -28 27 -10C30 6 26 28 14 38L0 42Z", "sea", 2, depth=3.4)
    m.plate("M0 -42C6 -38 9 -28 8 -14L0 -4Z", "deepSea", 4)
    m.plate("M0 4C12 2 22 6 26 13C23 28 12 38 0 39Z", "hemp", 4)
    m.eyes("M10 -11L22 -16C23 -9 19 -5 13 -5Z", "kaki")
    m.plate("M0 11C9 9 17 12 21 15C18 27 9 33 0 34Z", "wine", 5.6)
    for x in (1.2, 6.4, 11.4, 16):
        m.plate(f"M{x - 1} {11 + x * 0.16}L{x + 4} {11.6 + x * 0.16}L{x + 1.6} {21 - x * 0.12}Z", "bone", 7.6, bevel=0.5)
    for x in (1.6, 6.6, 11.4):
        m.plate(f"M{x - 1} {33.6 - x * 0.3}L{x + 3.6} {32.4 - x * 0.5}L{x + 1.2} {25 - x * 0.2}Z", "bone", 7.6, bevel=0.5)
    m.lines("M25 -2L18 0M26 3L19 4M26 8L20 8", "ink", 0.6, 3)


def beetle(m):
    m.plate("M3 -20C0 -40 12 -56 32 -56C19 -47 18 -38 17 -22Z", "ink", 0, depth=4, trim="gold")
    m.lines("M20 -4L38 -14L46 -28M26 10L44 10L52 0M24 24L38 32L42 48", "ink", 1.7, 0)
    m.plate("M0 -28C16 -28 24 -18 24 -7H0Z", "red", 3, depth=3.4, trim="gold")
    m.eyes("M10 -17C14 -21 20 -19 21 -13C17 -10 12 -11 10 -17Z", "mustard")
    m.plate("M1.4 -4H25C33 16 24 40 1.4 48Z", "deepPine", 3, depth=4, trim="gold")
    m.plate("M6 3C17 6 19 22 9 35Z", "moss", 5.4)
    m.plate("M8 7C13 11 13 21 9 27Z", "mustard", 7)
    m.plate("M0 -8H4L2 42L0 46Z", "gold", 5)


def mage(m):
    m.plate("M0 -58C6 -48 12 -30 25 -16H0Z", "plum", 5, depth=5, trim="gold")
    m.plate("M0 -20H25C40 -18 50 -10 54 -2C38 10 16 13 0 13Z", "deepPlum", 7, depth=4, trim="gold")
    m.plate("M0 -23H23.4L27 -14H0Z", "gold", 11)
    m.plate("M0 2C14 2 24 0 28 -2C28 12 25 22 18 28L0 34Z", "coral", 0, depth=3)
    m.eyes("M5 11L22 5C22 13 16 17 8 16Z", "ice")
    # Barba en mechones, de los de afuera al del centro.
    m.plate("M20 14C29 18 30 30 23 44C22 34 18 28 13 24Z", "hemp", 1.5)
    m.plate("M13 20C23 26 23 42 14 58C14 44 11 34 6 28Z", "bone", 3)
    m.plate("M0 27C9 27 13 38 9 52L0 68Z", "hemp", 4.6, trim="gold")
    m.plate("M1 21C8 18 17 20 22 27C15 29 6 29 1 26Z", "bone", 7)
    m.plate("M0 12L4 13L6 22L0 24Z", "coral", 8.4)
    m.bead(0, -34, 5, "kaki", 6)


def skull(m):
    m.plate("M0 -46C27 -46 42 -30 42 -8C42 6 35 15 26 19L24 36H0Z", "bone", 0, depth=4)
    m.plate("M6 -5C13 -15 30 -15 32 -3C31 9 14 12 8 7Z", "ink", 3, depth=2)
    m.eyes("M11 -3C15 -9 26 -9 28 -2C26 4 15 6 11 -3Z", "kaki", 3)
    m.plate("M0 9L6.5 21L3 24H0Z", "ink", 3.4)
    for x in (0.6, 7.4, 14.2):
        m.plate(f"M{x} 28H{x + 5.8}V39H{x + 0.4}Z", "hemp", 3.6, bevel=1)
    m.plate("M0 41.5H25L19 52H0Z", "bone", 0, depth=4)
    m.plate("M0 -45L6 -43L4 -26L0 -22Z", "red", 3).plate("M10 -41L16 -38L9 -25Z", "red", 3)
    m.lines("M24 -39L20 -30L26 -24L22 -17", "ink", 0.5, 1.6)
    m.lines("M35 -20C39 -12 39 -4 36 4", "sand", 0.5, 1.4)


def kabuto(m):
    m.plate("M8 -26C36 -30 54 -48 48 -74C66 -52 52 -20 12 -12Z", "gold", 9, depth=4, bevel=1.4)
    m.plate("M28 10L52 20L58 36L44 52L30 44Z", "red", 0, trim="gold")
    m.plate("M0 -38C24 -38 40 -20 42 2L46 14H0Z", "ink", 2, depth=4)
    for i in range(5):
        x = 4 + i * 7.4
        m.lines(f"M{x} {-38 + i * i * 0.9}C{x + 4 + i} {-26 + i * 2} {x + 6 + i} -10 {x + 7} 4", "gold", 0.55, 3.4)
    m.plate("M0 -40C6 -40 7 -20 7 2H0Z", "red", 6.4, trim="gold")
    m.plate("M0 4H40L48 14C30 22 12 23 0 23Z", "red", 7, depth=4, trim="gold")
    m.plate("M0 22C14 22 26 20 33 17L30 40L18 54L0 58Z", "wine", 0, depth=3.4)
    m.eyes("M6 28L25 22C25 30 18 34 10 33Z", "kaki")
    m.plate("M0 30L6 32L8 42L0 45Z", "red", 3.6)
    m.plate("M3 45C10 41 20 42 27 37C22 47 12 49 3 48Z", "hemp", 4.4)
    m.plate("M0 49H13L9 54H0Z", "bone", 3.4)
    m.lines("M31 26L55 34M31 35L50 43", "gold", 0.6, 0.6)
    m.bead(0, -26, 6, "gold", 7)
    m.cords(43, 8)


heads = dict(
    tiger=("indigo", "kaki", tiger, face()), wolf=("deepPlum", "blue", wolf, face(nose=12, nose_y=(-10, 34))),
    cobra=("deepPine", "kaki", cobra, face(60, 70, 20, 5, (-20, 14))), raven=("red", "blue", raven, face(60, 66, 20, 14, (-14, 46), 4)),
    lion=("blue", "mustard", lion, face(64, 64, 22, 8)), jade=("wine", "sea", jade, face(60, 66, 24, 9)),
    fox=("pine", "kaki", fox, face(nose=11, nose_y=(-12, 38))), shark=("rust", "sea", shark, face(58, 62, 26, 4, (-20, 8), 3)),
    beetle=("ochre", "kaki", beetle, face(56, 64, 26, 0, brow=0, cheek=0)), mage=("pine", "coral", mage, face(62, 78, 18, 0, brow=0, cheek=2)),
    skull=("blue", "kaki", skull, face(56, 66, 24, 0, brow=6, brow_y=12)), helmet=("deepSea", "kaki", kabuto, face(62, 76, 26, 8, (22, 46), 0, cheek=0)),
)


def wall(color):
    """Tela con el patrón de colmillos en relieve."""
    back = mat(color, rough=0.9, sheen=0.5, bump=0.25, grain=2.2)
    add(mesh([(-140, -140, -9), (140, -140, -9), (140, 140, -9), (-140, 140, -9)], [(0, 1, 2, 3)], False), back)
    data = bake(add(slab(parse(FANG), 0.16, 0.05)))
    data.materials.clear()
    data.materials.append(mat(color, rough=0.75, sheen=0.4, vary=0.18, grain=0.4))
    for row in range(-7, 8):
        for col in range(-8, 9):
            flip = row % 2
            left = col * 14 + (7 if flip else 0)
            mirrored = col % 2
            add(data, None, (left + (12 if mirrored else 0), row * 15.6 + 7, -8.8), (0, 0, 0), (-1.18 if mirrored else 1.18, 1.5, 6))


def portrait(name, out, size=512):
    cloth, rim, draw, form = heads[name]
    begin(size, size, 64)
    reset_mats()
    world("night", 0.35)
    wall(cloth)
    group = empty((0, 1.5, 0), (math.radians(-5), math.radians(9), 0), 0.94 if name not in ("helmet", "mage") else 0.82)
    if name == "helmet":
        group.location.y = -2
    draw(Mask(form, group))
    area((-85, 95, 130), (0, 0, 8), 260000, 60, "hemp")
    area((135, 40, 6), (20, 0, 14), 260000, 30, rim)
    area((-30, -130, 60), (0, 0, 0), 60000, 70, "blue")
    camera((0, 0, 330), (0, 0, 0), 92)
    shoot(out + "/" + name + ".png")


if __name__ == "__main__":
    args = sys.argv[sys.argv.index("--") + 1 :]
    for name in args[1:] or heads:
        portrait(name, args[0])
        print("LISTO", name, flush=True)

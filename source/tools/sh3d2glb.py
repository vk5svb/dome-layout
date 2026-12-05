"""Sweet Home 3D (Home.xml + contents) -> GLB (metres, Y up) plus an analysis JSON.

Follows Sweet Home 3D's own placement rule for furniture:
  M = T(x, elevation + h/2, y) . RotY(-angle) . [recentre . RotX(-pitch)] . Scale(+-width, height, depth) . unit-cube model
Usage: python3 -I sh3d2glb.py <extracted dir> <out.glb> <out.json>
"""
import sys, json, math, struct, io, os, urllib.parse
import xml.etree.ElementTree as ET
import numpy as np
from PIL import Image

SRC, OUT_GLB, OUT_JSON = sys.argv[1], sys.argv[2], sys.argv[3]

# ------------------------------------------------------------------ models
def tri_fan(idx): return [(idx[0], idx[i], idx[i + 1]) for i in range(1, len(idx) - 1)]

def load_obj(path):
    V, VT, prims, cur = [], [], {}, 'default'
    for line in open(path, errors='ignore'):
        s = line.split()
        if not s: continue
        if s[0] == 'v': V.append([float(s[1]), float(s[2]), float(s[3])])
        elif s[0] == 'vt': VT.append([float(s[1]), float(s[2])])
        elif s[0] == 'usemtl': cur = ' '.join(s[1:])
        elif s[0] == 'f':
            vi, ti = [], []
            for tok in s[1:]:
                p = tok.split('/'); i = int(p[0]); vi.append(i - 1 if i > 0 else len(V) + i)
                if len(p) > 1 and p[1]: j = int(p[1]); ti.append(j - 1 if j > 0 else len(VT) + j)
                else: ti.append(None)
            for a, b, c in tri_fan(list(range(len(vi)))):
                prims.setdefault(cur, []).append(((vi[a], vi[b], vi[c]), (ti[a], ti[b], ti[c])))
    V = np.array(V, dtype=np.float64); VT = np.array(VT, dtype=np.float64) if VT else None
    out = {}
    for m, faces in prims.items():
        pos = np.array([[V[i] for i in f[0]] for f in faces]).reshape(-1, 3)
        uv = None
        if VT is not None and all(t is not None for f in faces for t in f[1]):
            uv = np.array([[VT[i] for i in f[1]] for f in faces]).reshape(-1, 2)
        out[m] = [pos, uv]
    return out

def load_mtl(path):
    kd, cur = {}, None
    if not os.path.exists(path): return kd
    for line in open(path, errors='ignore'):
        s = line.split()
        if not s: continue
        if s[0] == 'newmtl': cur = ' '.join(s[1:])
        elif s[0] == 'Kd' and cur: kd[cur] = tuple(float(x) for x in s[1:4])
    return kd

def boxes(parts):
    """parts: list of (x0,y0,z0,x1,y1,z1, material) -> prims"""
    faces = [((0, 0, 0), (1, 0, 0), (1, 0, 1), (0, 0, 1)), ((0, 1, 0), (0, 1, 1), (1, 1, 1), (1, 1, 0)), ((0, 0, 0), (0, 0, 1), (0, 1, 1), (0, 1, 0)),
             ((1, 0, 0), (1, 1, 0), (1, 1, 1), (1, 0, 1)), ((0, 0, 0), (0, 1, 0), (1, 1, 0), (1, 0, 0)), ((1, 0, 1), (1, 1, 1), (0, 1, 1), (0, 0, 1))]
    out = {}
    for x0, y0, z0, x1, y1, z1, m in parts:
        tris = []
        for f in faces:
            q = [(x0 + (x1 - x0) * a, y0 + (y1 - y0) * b, z0 + (z1 - z0) * c) for a, b, c in f]
            tris += [q[0], q[1], q[2], q[0], q[2], q[3]]
        out.setdefault(m, [np.zeros((0, 3)), None]); out[m][0] = np.vstack([out[m][0], np.array(tris)])
    return out

def chair():
    return boxes([(0.08, 0.40, 0.10, 0.92, 0.50, 0.95, 'seat'), (0.08, 0.50, 0.0, 0.92, 1.0, 0.12, 'seat'),
                  (0.08, 0, 0.10, 0.16, 0.40, 0.18, 'leg'), (0.84, 0, 0.10, 0.92, 0.40, 0.18, 'leg'), (0.08, 0, 0.87, 0.16, 0.40, 0.95, 'leg'), (0.84, 0, 0.87, 0.92, 0.40, 0.95, 'leg')])
def throne():
    return boxes([(0.12, 0.30, 0.15, 0.88, 0.42, 1.0, 'seat'), (0.10, 0.42, 0.0, 0.90, 1.0, 0.16, 'gold'), (0.0, 0.0, 0.10, 0.14, 0.62, 1.0, 'gold'), (0.86, 0.0, 0.10, 1.0, 0.62, 1.0, 'gold'), (0.14, 0.0, 0.15, 0.86, 0.30, 0.95, 'gold')])
def table():
    return boxes([(0, 0, 0, 1, 0.96, 1, 'cloth'), (-0.0, 0.96, -0.0, 1.0, 1.0, 1.0, 'top')])

STANDIN = {'Chair%201.3DS': (chair, {'seat': (0.20, 0.22, 0.42), 'leg': (0.15, 0.15, 0.17)}), 'Tablecloth%20N160315.3DS': (table, {'cloth': (0.93, 0.90, 0.84), 'top': (0.97, 0.95, 0.90)}),
           'Table%20with%20frill.obj': (table, {'cloth': (0.95, 0.93, 0.88), 'top': (0.98, 0.97, 0.94)}), '17078_Polish_Throne_v1_NEW.obj': (throne, {'seat': (0.55, 0.10, 0.12), 'gold': (0.76, 0.60, 0.24)}),
           'Curtain%20N280917.3DS': (lambda: boxes([(0, 0, 0, 1, 1, 1, 'fabric')]), {'fabric': (0.06, 0.07, 0.42)})}

MODELS = {}
def model(ref):
    if ref in MODELS: return MODELS[ref]
    base = ref.split('/')[-1]
    if base in STANDIN:
        prims = STANDIN[base][0](); kd = STANDIN[base][1]
    else:
        path = os.path.join(SRC, urllib.parse.unquote(ref)); prims = load_obj(path)
        mtl = path[:-4] + '.mtl' if path.lower().endswith('.obj') else ''
        kd = load_mtl(mtl) if mtl else {}
        if not kd and os.path.isdir(os.path.dirname(path)):
            for f in os.listdir(os.path.dirname(path)):
                if f.lower().endswith('.mtl'): kd = load_mtl(os.path.join(os.path.dirname(path), f))
    allp = np.vstack([p[0] for p in prims.values()]); lo = allp.min(0); hi = allp.max(0); size = np.where(hi - lo < 1e-9, 1, hi - lo); c = (lo + hi) / 2
    for m in prims:
        pos = (prims[m][0] - c) / size
        n = np.cross(pos[1::3] - pos[0::3], pos[2::3] - pos[0::3]); ln = np.linalg.norm(n, axis=1, keepdims=True); n = n / np.where(ln < 1e-12, 1, ln)
        prims[m] = [pos.astype(np.float32), np.repeat(n, 3, axis=0).astype(np.float32), None if prims[m][1] is None else np.column_stack([prims[m][1][:, 0], 1 - prims[m][1][:, 1]]).astype(np.float32)]
    MODELS[ref] = (prims, kd); return MODELS[ref]

# ------------------------------------------------------------------ home
root = ET.parse(os.path.join(SRC, 'Home.xml')).getroot()
pieces = []
def walk(e, grp):
    for c in e:
        if c.tag == 'furnitureGroup': walk(c, grp + [c.get('name') or 'group'])
        elif c.tag in ('pieceOfFurniture', 'doorOrWindow', 'light'): pieces.append((c, '/'.join(grp)))
walk(root, [])

def rgb(argb): v = int(argb, 16); return ((v >> 16) & 255) / 255, ((v >> 8) & 255) / 255, (v & 255) / 255
def lin(c): return tuple(((x / 12.92) if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4) for x in c)
TEX_REAL = {'8': 512, '9': 256}                       # image id -> max size to embed as a real texture
TEX_KEY = {'21': 'hatch'}                             # handled in the viewer
def tex_avg(img): return tuple(v / 255 for v in Image.open(os.path.join(SRC, img)).convert('RGB').resize((1, 1), Image.BOX).getpixel((0, 0)))

def rotY(a): c, s = math.cos(a), math.sin(a); return np.array([[c, 0, s, 0], [0, 1, 0, 0], [-s, 0, c, 0], [0, 0, 0, 1.0]])
def rotX(a): c, s = math.cos(a), math.sin(a); return np.array([[1, 0, 0, 0], [0, c, -s, 0], [0, s, c, 0], [0, 0, 0, 1.0]])
def rotZ(a): c, s = math.cos(a), math.sin(a); return np.array([[c, -s, 0, 0], [s, c, 0, 0], [0, 0, 1, 0], [0, 0, 0, 1.0]])
def T(x, y, z): m = np.eye(4); m[:3, 3] = (x, y, z); return m
def Sc(x, y, z): return np.diag([x, y, z, 1.0])
CUBE = np.array([[x, y, z, 1] for x in (-.5, .5) for y in (-.5, .5) for z in (-.5, .5)])

nodes = []      # dict(name, kind, model, matrix (cm), mats {material: (color lin rgb, tex key)})
for idx, (p, grp) in enumerate(pieces):
    if p.get('visible') == 'false': continue
    f = lambda k, d=0.0: float(p.get(k, d) or d)
    w, d, h = f('width'), f('depth'), f('height'); ref = p.get('model'); prims, kd = model(ref)
    H = Sc(-w if p.get('modelMirrored') == 'true' else w, h, d); height = h
    pitch, roll = f('pitch'), f('roll')
    if pitch or roll:
        R = rotX(-pitch) if pitch else rotZ(-roll); H = R @ H
        c = (H @ CUBE.T).T[:, :3]; lo, hi = c.min(0), c.max(0); H = T(*(-(lo + hi) / 2)) @ H; height = max(0, hi[1] - lo[1])
    M = T(f('x'), f('elevation') + height / 2, f('y')) @ rotY(-f('angle')) @ H
    over = {m.get('name'): m for m in p.findall('material')}; ptex = p.find('texture')
    mats = {}
    for mname in prims:
        col = kd.get(mname, (1.0, 1.0, 1.0)); tex = None
        if p.get('color'): col = rgb(p.get('color'))
        elif ptex is not None:
            img = ptex.get('image'); tex = TEX_KEY.get(img) or (img if img in TEX_REAL else None); col = (1, 1, 1) if img in TEX_REAL else tex_avg(img)
        elif mname in over:
            o = over[mname]; t = o.find('texture')
            if t is not None:
                img = t.get('image'); tex = TEX_KEY.get(img) or (img if img in TEX_REAL else None); col = (1, 1, 1) if img in TEX_REAL else tex_avg(img)
            elif o.get('color'): col = rgb(o.get('color'))
        mats[mname] = (tuple(round(v, 4) for v in col), tex)
    nodes.append(dict(name=f"{(p.get('name') or 'piece').replace(' ', '_')}_#{idx}", kind='piece', model=ref, M=M, mats=mats, grp=grp))

for i, wl in enumerate(root.iter('wall')):
    x0, y0, x1, y1 = (float(wl.get(k)) for k in ('xStart', 'yStart', 'xEnd', 'yEnd')); t = float(wl.get('thickness')); h = float(wl.get('height') or root.get('wallHeight'))
    L = math.hypot(x1 - x0, y1 - y0); ang = math.atan2(y1 - y0, x1 - x0)
    M = T((x0 + x1) / 2, h / 2, (y0 + y1) / 2) @ rotY(-ang) @ Sc(L, h, t)
    model('2/texturableBox.obj'); nodes.append(dict(name=f'wall_#{i}', kind='wall', model='2/texturableBox.obj', M=M, mats={m: ((0.93, 0.92, 0.90), None) for m in MODELS['2/texturableBox.obj'][0]}, grp=''))
for i, rm in enumerate(root.iter('room')):
    pts = [(float(q.get('x')), float(q.get('y'))) for q in rm.iter('point')]
    xs = [q[0] for q in pts]; ys = [q[1] for q in pts]
    M = T((min(xs) + max(xs)) / 2, -1.0, (min(ys) + max(ys)) / 2) @ Sc(max(xs) - min(xs), 2.0, max(ys) - min(ys))
    nodes.append(dict(name=f'room_floor_#{i}', kind='floor', model='2/texturableBox.obj', M=M, mats={m: ((0.56, 0.56, 0.58), None) for m in MODELS['2/texturableBox.obj'][0]}, grp=''))

# ------------------------------------------------------------------ analysis JSON (world metres)
def hull(P):
    P = sorted(set(map(tuple, np.round(P, 3))))
    if len(P) < 3: return [list(p) for p in P]
    cr = lambda o, a, b: (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]); lo, up = [], []
    for p in P:
        while len(lo) >= 2 and cr(lo[-2], lo[-1], p) <= 0: lo.pop()
        lo.append(p)
    for p in reversed(P):
        while len(up) >= 2 and cr(up[-2], up[-1], p) <= 0: up.pop()
        up.append(p)
    return [list(p) for p in lo[:-1] + up[:-1]]
info = []
for n in nodes:
    prims = MODELS[n['model']][0]; allp = np.vstack([q[0] for q in prims.values()]).astype(np.float64)
    wp = (n['M'] @ np.column_stack([allp, np.ones(len(allp))]).T).T[:, :3] / 100
    cols = sorted({c for c, t in n['mats'].values()}); texs = sorted({t for c, t in n['mats'].values() if t})
    info.append(dict(n=n['name'], k=n['kind'], g=n['grp'], y0=round(float(wp[:, 1].min()), 3), y1=round(float(wp[:, 1].max()), 3), h=hull(wp[:, [0, 2]]),
                     c='#%02x%02x%02x' % tuple(int(round(v * 255)) for v in cols[0]), t=texs))
json.dump(info, open(OUT_JSON, 'w'))

# ------------------------------------------------------------------ GLB
buf = bytearray(); views, accs, meshes, mats, images, textures, gnodes = [], [], [], [], [], [], []
def add_view(data, target=None):
    while len(buf) % 4: buf.append(0)
    views.append(dict(buffer=0, byteOffset=len(buf), byteLength=len(data), **({'target': target} if target else {}))); buf.extend(data); return len(views) - 1
def add_acc(arr, typ):
    v = add_view(arr.tobytes(), 34962); a = dict(bufferView=v, componentType=5126, count=len(arr), type=typ)
    if typ == 'VEC3' and arr.shape[1] == 3: a['min'] = [float(x) for x in arr.min(0)]; a['max'] = [float(x) for x in arr.max(0)]
    accs.append(a); return len(accs) - 1
GEO = {}
def geo(ref, m):
    if (ref, m) not in GEO:
        pos, nor, uv = MODELS[ref][0][m]; GEO[(ref, m)] = (add_acc(pos, 'VEC3'), add_acc(nor, 'VEC3'), add_acc(uv, 'VEC2') if uv is not None else None)
    return GEO[(ref, m)]
TEXI = {}
def tex_index(img):
    if img not in TEXI:
        im = Image.open(os.path.join(SRC, img)).convert('RGB'); im.thumbnail((TEX_REAL[img], TEX_REAL[img])); b = io.BytesIO(); im.save(b, 'JPEG', quality=82)
        images.append(dict(bufferView=add_view(b.getvalue()), mimeType='image/jpeg')); textures.append(dict(source=len(images) - 1)); TEXI[img] = len(textures) - 1
    return TEXI[img]
MATI = {}
def mat_index(col, tex):
    key = (col, tex)
    if key not in MATI:
        m = dict(name=(tex if tex and tex not in TEX_REAL else 'm'), pbrMetallicRoughness=dict(baseColorFactor=list(lin(col)) + [1.0], metallicFactor=0.0, roughnessFactor=0.9), doubleSided=True, extensions={'KHR_materials_unlit': {}})
        if tex in TEX_REAL: m['pbrMetallicRoughness']['baseColorTexture'] = dict(index=tex_index(tex))
        mats.append(m); MATI[key] = len(mats) - 1
    return MATI[key]
MESHI = {}
children = []
for n in nodes:
    key = (n['model'], tuple(sorted(n['mats'].items())))
    if key not in MESHI:
        prims = []
        for m, (col, tex) in sorted(n['mats'].items()):
            p, nr, uv = geo(n['model'], m); at = dict(POSITION=p, NORMAL=nr)
            if uv is not None: at['TEXCOORD_0'] = uv
            prims.append(dict(attributes=at, material=mat_index(col, tex), mode=4))
        meshes.append(dict(primitives=prims)); MESHI[key] = len(meshes) - 1
    gnodes.append(dict(name=n['name'], mesh=MESHI[key], matrix=[float(x) for x in n['M'].T.reshape(-1)], extras=dict(kind=n['kind'], grp=n['grp'])))
    children.append(len(gnodes) - 1)
gnodes.append(dict(name='home', children=children, scale=[0.01, 0.01, 0.01]))
gltf = dict(asset=dict(version='2.0', generator='sh3d2glb (Team Jyot)'), scene=0, scenes=[dict(nodes=[len(gnodes) - 1])], nodes=gnodes, meshes=meshes, materials=mats, accessors=accs, bufferViews=views,
            buffers=[dict(byteLength=len(buf))], extensionsUsed=['KHR_materials_unlit'])
if images: gltf['images'] = images; gltf['textures'] = textures
js = json.dumps(gltf, separators=(',', ':')).encode(); js += b' ' * ((4 - len(js) % 4) % 4)
while len(buf) % 4: buf.append(0)
with open(OUT_GLB, 'wb') as f:
    f.write(struct.pack('<III', 0x46546C67, 2, 12 + 8 + len(js) + 8 + len(buf))); f.write(struct.pack('<II', len(js), 0x4E4F534A)); f.write(js); f.write(struct.pack('<II', len(buf), 0x004E4942)); f.write(bytes(buf))
print('nodes', len(nodes), 'meshes', len(meshes), 'materials', len(mats), 'glb bytes', os.path.getsize(OUT_GLB))

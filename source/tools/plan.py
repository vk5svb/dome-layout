# Turns the raw CAD lines (raw.json, PDF points) into a clean plan in metres for the 3D viewer.
# Model frame: x runs from the Main Entry wall (0) up the length of the dome, z runs across it
# (0 = the wall on the left of the print). The print is turned a quarter turn clockwise, so the Main Entry is on the left.
# usage: python3 -I plan.py raw.json plan.json
# The drawing of 18 Dec ("FREEDOM PARK DOME_FP_081226 Model (1)", A1) is first mapped into the frame of the 10 Dec print by tools/remap.py.
import sys, json, math, collections
R=json.load(open(sys.argv[1])); S=R['segs']; F=R['fills']
FT=0.3048; PT=56.16/40.0            # points per foot (a 40 ft showcase side is 56.16 pt)
K=FT/PT; X0, Y0 = 169.92, 727.56
def M(px,py): return (round((Y0-py)*K,3), round((px-X0)*K,3))
BLK='(0.0, 0.0, 0.0)'
SHOW={ 7:(278.4,607.9,308.1,664.1,'n'), 1:(278.4,480.2,308.1,536.4,'n'), 2:(278.4,410.0,308.1,466.2,'n'),
       3:(353.5,410.0,383.2,466.2,'s'), 4:(353.5,480.2,383.2,536.4,'s'), 5:(353.5,607.9,383.2,664.1,'s'), 6:(302.6,676.8,358.8,706.5,'w') }
def inbox(x,y,b,pad=0.3): return b[0]-pad<=x<=b[2]+pad and b[1]-pad<=y<=b[3]+pad
SKIP=[(203.0,365.0,218.5,435.0),      # steps and landing beside the podcast rooms
      (165.0,706.6,420.0,842.0)]      # entry steps, canopy arcs and the approach: built by hand
def skip(x0,y0,x1,y1):
    for b in list(SHOW.values())+SKIP:
        if inbox(x0,y0,b) and inbox(x1,y1,b): return True
    return False
# ---- black lines: double lines are thick walls, single lines are thin partitions
H=collections.defaultdict(list); V=collections.defaultdict(list); DG=[]
for a,b,c,d in S[BLK]:
    if skip(a,b,c,d): continue
    L=math.hypot(c-a,d-b)
    if L<0.5: continue
    if abs(b-d)<0.03: H[round((b+d)/2,2)].append((min(a,c),max(a,c)))
    elif abs(a-c)<0.03: V[round((a+c)/2,2)].append((min(b,d),max(b,d)))
    elif L>6: DG.append((a,b,c,d))
def merge(iv):
    iv=sorted(iv); out=[]
    for s,e in iv:
        if out and s<=out[-1][1]+0.05: out[-1][1]=max(out[-1][1],e)
        else: out.append([s,e])
    return out
def sub(iv, cut):
    out=[]
    for s,e in iv:
        if cut[1]<=s or cut[0]>=e: out.append([s,e]); continue
        if cut[0]>s: out.append([s,cut[0]])
        if cut[1]<e: out.append([cut[1],e])
    return out
def pair(L):
    L={k:merge(v) for k,v in L.items()}; keys=sorted(L); rects=[]
    for i,ka in enumerate(keys):
        for kb in keys[i+1:]:
            if kb-ka>2.7: break
            if kb-ka<0.3: continue
            for A in list(L[ka]):
                for B in list(L[kb]):
                    s,e=max(A[0],B[0]),min(A[1],B[1])
                    if e-s<2.5: continue
                    s2=max(s-3.0,min(A[0],B[0])); e2=min(e+3.0,max(A[1],B[1]))
                    rects.append((ka,kb,s2,e2)); L[ka]=sub(L[ka],(s,e)); L[kb]=sub(L[kb],(s,e))
    singles=[(k,s,e) for k in keys for s,e in L[k] if e-s>=5.0]
    return rects,singles
hr,hs=pair(H); vr,vs=pair(V)
walls=[]; thin=[]
for y0,y1,s,e in hr: a=M(s,y1); b=M(e,y0); walls.append([min(a[0],b[0]),min(a[1],b[1]),max(a[0],b[0]),max(a[1],b[1])])
for x0,x1,s,e in vr: a=M(x0,e); b=M(x1,s); walls.append([min(a[0],b[0]),min(a[1],b[1]),max(a[0],b[0]),max(a[1],b[1])])
for y,s,e in hs: thin.append(list(M(s,y))+list(M(e,y)))
for x,s,e in vs: thin.append(list(M(x,s))+list(M(x,e)))
for a,b,c,d in DG: thin.append(list(M(a,b))+list(M(c,d)))
# ---- red: outer wall ring is built by hand in the viewer; the other red outlines are service rooms
red=[]
for a,b,c,d in set(tuple(round(v,2) for v in s) for s in S['(1.0, 0.0, 0.0)']):
    L=math.hypot(c-a,d-b)
    if L<8 or L>200 or max(b,d)>724.5 or min(b,d)<28 or (abs(b-d)<0.05 and abs(b-30.12)<0.05 and L>100): continue
    red.append(list(M(a,b))+list(M(c,d)))
# ---- fills
def polys(key): return [[list(M(*p)) for p in P] for P in F.get(key,[])]
out={'k':K,'walls':walls,'thin':thin,'red':red,'yellow':polys('(1.0, 1.0, 0.0)'),'grey':polys('(0.5, 0.5, 0.5)'),'lgrey':polys('(0.86, 0.86, 0.86)'),
     'teal':polys('(0.18, 0.82, 0.79)'),'blue':polys('(0.0, 0.0, 1.0)')}
# ---- flow arrows drawn on the plan: pink filled arrowheads (position + direction from centroid to tip)
arrows=[]
for P in F.get('(1.0, 0.0, 0.5)',[]):
    Q=[M(*p) for p in P]
    if len(Q)<3: continue
    cx=sum(p[0] for p in Q)/len(Q); cz=sum(p[1] for p in Q)/len(Q)
    tip=max(Q,key=lambda p:(p[0]-cx)**2+(p[1]-cz)**2); d=math.hypot(tip[0]-cx,tip[1]-cz)
    if d<0.05 or d>1.5: continue
    arrows.append([round(cx,2),round(cz,2),round((tip[0]-cx)/d,3),round((tip[1]-cz)/d,3)])
out['arrows']=arrows
# ---- connected groups of small strokes (columns, furniture): union-find on shared end points
def groups(key, tol=0.15):
    P=S.get(key,[]); par=list(range(len(P))); grid=collections.defaultdict(list)
    def f(i):
        while par[i]!=i: par[i]=par[par[i]]; i=par[i]
        return i
    for i,(a,b,c,d) in enumerate(P):
        for x,y in ((a,b),(c,d)):
            g=(round(x/tol),round(y/tol))
            for dx in (-1,0,1):
                for dy in (-1,0,1):
                    for j in grid.get((g[0]+dx,g[1]+dy),[]): par[f(i)]=f(j)
            grid[g].append(i)
    G=collections.defaultdict(list)
    for i,s in enumerate(P): G[f(i)].append(s)
    res=[]
    for g in G.values():
        xs=[v for s in g for v in (s[0],s[2])]; ys=[v for s in g for v in (s[1],s[3])]
        res.append((min(xs),min(ys),max(xs),max(ys),g))
    return res
cols=[]; vist=None
for x0,y0,x1,y1,g in groups('(1.0, 0.75, 0.0)',0.45):
    if x1-x0>20: vist=g
    elif 1.0<max(x1-x0,y1-y0)<6: cols.append(list(M((x0+x1)/2,(y0+y1)/2)))
out['columns']=cols
# central vistara: order the octagon's corner points
pts=sorted(set((round(a,1),round(b,1)) for s in vist for a,b in ((s[0],s[1]),(s[2],s[3]))))
cx=sum(p[0] for p in pts)/len(pts); cy=sum(p[1] for p in pts)/len(pts)
far=[p for p in pts if math.hypot(p[0]-cx,p[1]-cy)>0.8*max(math.hypot(q[0]-cx,q[1]-cy) for q in pts)]
far.sort(key=lambda p: math.atan2(p[1]-cy,p[0]-cx))
out['vistara']=[list(M(*p)) for p in far]
def boxes(key, lo, hi, tol=0.2):
    res=[]
    for x0,y0,x1,y1,g in groups(key,tol):
        w,h=x1-x0,y1-y0
        if lo<=max(w,h)<=hi and min(w,h)>0.4: a=M(x0,y1); b=M(x1,y0); res.append([a[0],a[1],b[0],b[1]])
    return res
out['sofas']=boxes('(0.87, 0.65, 0.43)',1.5,12); out['ochairs']=boxes('(0.89, 0.45, 0.13)',1.0,4); out['table']=boxes('(0.98, 0.88, 0.0)',4,40)
out['green']=boxes('(0.0, 1.0, 0.0)',3,12)
# ---- seats: blocks of blue chair symbols, rows and columns found from the gaps
blue=S['(0.0, 0.0, 1.0)']
cell=collections.defaultdict(list)
for s in blue: cell[(int(((s[0]+s[2])/2)//6),int(((s[1]+s[3])/2)//6))].append(s)
seen=set(); blocks=[]
for c0 in list(cell):
    if c0 in seen: continue
    st=[c0]; seen.add(c0); g=[]
    while st:
        c=st.pop(); g+=cell[c]
        for dx in (-1,0,1):
            for dy in (-1,0,1):
                n=(c[0]+dx,c[1]+dy)
                if n in cell and n not in seen: seen.add(n); st.append(n)
    if len(g)>200: blocks.append(g)
def runs(vals, lo, hi, step=0.1):
    n=int((hi-lo)/step)+2; occ=[0]*n
    for a,b in vals:
        for i in range(int((a-lo)/step), int((b-lo)/step)+1): occ[i]=1
    out=[]; i=0
    while i<n:
        if occ[i]:
            j=i
            while j<n and occ[j]: j+=1
            out.append((lo+i*step, lo+j*step)); i=j
        else: i+=1
    return out
seats=[]; info=[]
for g in blocks:
    xs=[v for s in g for v in (s[0],s[2])]; ys=[v for s in g for v in (s[1],s[3])]
    x0,x1,y0,y1=min(xs),max(xs),min(ys),max(ys)
    rows=runs([(min(s[1],s[3]),max(s[1],s[3])) for s in g], y0, y1)
    CW=2.03                      # one chair symbol is 2.03 pt wide (about 1 ft 5 in)
    cnt=0
    for r0,r1 in rows:
        rs=[s for s in g if r0-0.05<=min(s[1],s[3]) and max(s[1],s[3])<=r1+0.05]
        for a,b in runs([(min(s[0],s[2]),max(s[0],s[2])) for s in rs], x0, x1, 0.05):
            n=max(1,round((b-a)/CW)); pitch=(b-a)/n
            for i in range(n): seats.append(list(M(a+pitch*(i+0.5),(r0+r1)/2))); cnt+=1
    info.append((round(x0,1),round(y0,1),round(x1,1),round(y1,1),len(rows),cnt,round((rows[1][0]-rows[0][0])/PT,2) if len(rows)>1 else 0))
out['seats']=seats; out['showcases']={k:[*M(v[0],v[3]),*M(v[2],v[1]),v[4]] for k,v in SHOW.items()}

# ---- fill the label holes left in the coloured floor areas
import numpy as np
from scipy import ndimage
from PIL import Image, ImageDraw
def holes(P, res=0.1):
    W_,H_=int(160/res),int(56/res); im=Image.new('1',(W_,H_),0); d=ImageDraw.Draw(im)
    for poly in P: d.polygon([((x+4)/res,(z+1)/res) for x,z in poly],fill=1)
    m=np.array(im,dtype=bool); h=ndimage.binary_fill_holes(m)&~m; lab,n=ndimage.label(h); out=[]
    for sl in ndimage.find_objects(lab): out.append([round(sl[1].start*res-4-0.1,2),round(sl[0].start*res-1-0.1,2),round(sl[1].stop*res-4+0.1,2),round(sl[0].stop*res-1+0.1,2)])
    return out
out['yellow_fill']=holes(out['yellow']); out['lgrey_fill']=holes(out['lgrey'])
# ---- small items
out['tvs']=boxes('(0.87, 0.43, 0.0)',2.0,9,0.3)
out['desks']=boxes('(0.76, 0.43, 0.87)',1.0,6,0.3)
rails=[]
for a,b,c,d in S['(1.0, 0.0, 0.5)']:
    L=math.hypot(c-a,d-b)
    if L<1.5: continue
    if (185<=min(a,c) and max(a,c)<=281 and 655<=min(b,d) and max(b,d)<=712) or (262<=min(a,c) and max(a,c)<=281 and 560<=min(b,d) and max(b,d)<=662): rails.append(list(M(a,b))+list(M(c,d)))
out['rails']=rails
pr=[]
for x0,y0,x1,y1,g in groups('(1.0, 0.0, 0.5)',0.1):
    if len(g)>=4 and max(x1-x0,y1-y0)>4 and min(x1-x0,y1-y0)>1.2 and all(min(abs(s[0]-x0),abs(s[0]-x1),abs(s[1]-y0),abs(s[1]-y1))<0.8 for s in g):
        a=M(x0,y1); b=M(x1,y0); pr.append([a[0],a[1],b[0],b[1]])
out['pinkrects']=pr
# ---- the two curved lines of the approach outside the Main Entry: fit a circle to each
arcs=[]
A=[(a,b,c,d) for a,b,c,d in S[BLK] if min(b,d)>746]
for side,test in (('L',lambda x:x<330),('R',lambda x:x>=330)):
    pts=[M(a,b) for a,b,c,d in A if test(a) and b<760 or (side=='L' and a<300) or (side=='R' and a>345 and b<800)]
    arcs.append([p for p in pts])
out['approach_pts']=[[list(M(a,b)),list(M(c,d))] for a,b,c,d in A]

# ---- doors: every magenta door swing marks an opening; cut it out of walls and lines that run along its edge
doors=[]
for x0,y0,x1,y1,g in groups('(1.0, 0.0, 1.0)',0.35):
    w,h=x1-x0,y1-y0
    if 2.5<=max(w,h)<=9 and min(w,h)>=2.0 and len(g)>=6:
        a=M(x0,y1); b=M(x1,y0); doors.append([a[0],a[1],b[0],b[1]])
def carve_interval(lo,hi,cuts):
    iv=[[lo,hi]]
    for c in cuts: iv=sub(iv,c)
    return [i for i in iv if i[1]-i[0]>0.25]
nw=[]
for x0,z0,x1,z1 in walls:
    horiz=(x1-x0)>=(z1-z0)          # long axis along x
    cuts=[]
    for dx0,dz0,dx1,dz1 in doors:
        if horiz:
            zc=(z0+z1)/2
            if min(abs(zc-dz0),abs(zc-dz1))<0.3 and dx0<x1 and dx1>x0: cuts.append((dx0-0.05,dx1+0.05))
        else:
            xc=(x0+x1)/2
            if min(abs(xc-dx0),abs(xc-dx1))<0.3 and dz0<z1 and dz1>z0: cuts.append((dz0-0.05,dz1+0.05))
    if horiz: nw+=[[a,z0,b,z1] for a,b in carve_interval(x0,x1,cuts)]
    else: nw+=[[x0,a,x1,b] for a,b in carve_interval(z0,z1,cuts)]
walls=nw
nt=[]
for a,b,c,d in thin:
    if abs(b-d)<0.02:
        cuts=[(dx0-0.05,dx1+0.05) for dx0,dz0,dx1,dz1 in doors if min(abs(b-dz0),abs(b-dz1))<0.3 and dx0<max(a,c) and dx1>min(a,c)]
        nt+=[[u,b,v,b] for u,v in carve_interval(min(a,c),max(a,c),cuts)]
    elif abs(a-c)<0.02:
        cuts=[(dz0-0.05,dz1+0.05) for dx0,dz0,dx1,dz1 in doors if min(abs(a-dx0),abs(a-dx1))<0.3 and dz0<max(b,d) and dz1>min(b,d)]
        nt+=[[a,u,a,v] for u,v in carve_interval(min(b,d),max(b,d),cuts)]
    else: nt.append([a,b,c,d])
thin=nt
# ---- hand corrections (plan metres)
def near(v,t,e=0.15): return all(abs(a-b)<e for a,b in zip(v,t))
walls=[w for w in walls if not (near(w,[63.3,7.9,76.3,8.2],0.2) or near(w,[63.3,8.5,76.3,8.8],0.2) or near(w,[63.25,8.81,81.84,9.11],0.2) or near(w,[63.25,9.42,81.84,9.73],0.2))]   # step lines beside the podcast landing, not walls
BOOTHS=[(52.5,11.8,55.6,17.9),(57.9,4.5,60.3,10.5)]                                                              # media byte spots: drawn as floor pads
def inb(a,b,c,d,B): return any(B_[0]<=min(a,c) and max(a,c)<=B_[2] and B_[1]<=min(b,d) and max(b,d)<=B_[3] for B_ in B)
DROP=[[76.3,9.1,63.3,9.1],[106.5,22.4,106.5,25.5],[-14.8,55.7,-14.8,57.1],[-14.7,54.4,-14.8,55.7],[-14.6,53.1,-14.7,54.4],[56.1,4.6,52.8,4.6],
      [115.6,29.2,115.6,47.5],[121.7,29.2,115.6,29.2],[121.7,47.5,115.6,47.5],[27.1,11.3,27.1,21.2],[29.2,11.3,27.1,11.3],[29.2,21.2,27.1,21.2],     # stages: built as platforms
      [107.21,29.22,107.21,47.51],[107.22,29.22,113.31,29.22],[107.22,47.51,113.31,47.51],[88.93,22.44,88.93,25.48],[63.25,10.03,81.84,10.03],[52.75,4.58,58.06,4.58],[-14.79,56.49,-14.5,52.64],
      [71.8,23.6,69.2,23.6],[71.8,23.6,71.8,27.6],[71.8,27.6,69.2,27.6],[71.8,42,69.2,42],[71.8,42,71.8,46],[71.8,46,69.2,46]]                       # drinking water units: built as counters
keep=[]
for t in thin:
    if any(near(t,d) or near(t,[d[2],d[3],d[0],d[1]]) for d in DROP) or (inb(*t,BOOTHS) and math.hypot(t[2]-t[0],t[3]-t[1])<6): continue
    # the Mountain Area line: open it at the tunnel mouth and at the way out to the exit corridor
    if abs(t[0]-121.7)<0.1 and abs(t[2]-121.7)<0.1 and abs(t[3]-t[1])>20: keep+= [[121.7,18.1,121.7,22.4],[121.7,25.5,121.7,48.3]]; continue
    if abs(t[0]-113.31)<0.1 and abs(t[2]-113.31)<0.1 and abs(t[3]-t[1])>20: keep+= [[113.31,25.48,113.31,47.51]]; continue   # drawing of 18 Dec: open at the tunnel mouth and at the steps down to the exit corridor
    keep.append(t)
thin=keep+[[4.59,41.0,4.59,46.3]]
out['walls']=[[round(v,2) for v in w] for w in walls]; out['thin']=[[round(v,2) for v in t] for t in thin]; out['doors']=[[round(v,2) for v in d] for d in doors]
# ---- approach lines outside the Main Entry: chain the pieces into two polylines
ap=[(M(a,b),M(c,d)) for a,b,c,d in S[BLK] if min(b,d)>745.5]
def chain(segs):
    segs=[list(s) for s in segs]; out_=[]
    while segs:
        c=segs.pop(0); c=[c[0],c[1]]; grew=True
        while grew:
            grew=False
            for s in segs:
                for u,v in ((s[0],s[1]),(s[1],s[0])):
                    if math.hypot(u[0]-c[-1][0],u[1]-c[-1][1])<0.12: c.append(v); segs.remove(s); grew=True; break
                    if math.hypot(v[0]-c[0][0],v[1]-c[0][1])<0.12: c.insert(0,u); segs.remove(s); grew=True; break
                if grew: break
        if len(c)>4: out_.append([[round(p[0],2),round(p[1],2)] for p in c])
    return out_
out['approach']=chain(ap)
steps=sorted(set(round(M(a,b)[0],2) for a,b,c,d in S[BLK] if abs(b-d)<0.03 and 727.6<b<745.5 and abs(c-a)>50))
out['steps']=steps
for k in ('approach_pts','lgrey'): out.pop(k,None)
for k in ('yellow','grey','teal','blue'): out[k]=[[[round(v,2) for v in p] for p in poly] for poly in out[k]]
json.dump(out,open(sys.argv[2],'w'),separators=(',',':'))
print('doors',len(doors),'approach',[(len(c),c[0],c[-1]) for c in out['approach']],'steps',steps)
print('holes',out['yellow_fill'],out['lgrey_fill']); print('tvs',out['tvs']); print('desks',out['desks']); print('rails',len(rails)); print('pinkrects',pr)
cx=sum(p[0] for p in out['vistara'])/8; cz=sum(p[1] for p in out['vistara'])/8
tot=0
for x,z,ux,uz in arrows:
    r=math.hypot(x-cx,z-cz)
    if r<8.5: tot+= 1 if ((x-cx)*uz-(z-cz)*ux)>0 else -1
print('vistara centre',round(cx,2),round(cz,2),'circulation (+ = clockwise on the screen plan)',tot)
print('vistara pts',out['vistara']); print('columns',len(cols))
print('walls',len(walls),'thin',len(thin),'red',len(red),'cols',len(cols),'arrows',len(arrows),'seats',len(seats),'vistara',len(out['vistara']))
print('sofas',len(out['sofas']),'ochairs',len(out['ochairs']),'table',out['table'],'green',len(out['green']))
for i in sorted(info): print('block',i)


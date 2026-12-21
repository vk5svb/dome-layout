# Extracts the CAD drawing from the layout PDF into plan coordinates (metres).
# usage: python3 -I extract.py layout.pdf out.json
import sys, json, math, collections
import pymupdf
doc=pymupdf.open(sys.argv[1]); pg=doc[0]
D=pg.get_drawings()
def col(c): return tuple(round(v,2) for v in c) if c else None
segs=collections.defaultdict(list); fills=collections.defaultdict(list)
for d in D:
    sc, fc = col(d.get('color')), col(d.get('fill'))
    pts_all=[]
    for it in d['items']:
        if it[0]=='l':
            a,b=it[1],it[2]
            if sc: segs[sc].append((a.x,a.y,b.x,b.y))
            if pts_all is not None: pts_all+= [(a.x,a.y),(b.x,b.y)]
        elif it[0]=='c':
            # curves (door swings, arcs): sampled as short chords
            P0,P1,P2,P3=it[1],it[2],it[3],it[4]; pts=[]
            for k in range(7):
                t=k/6; u=1-t
                pts.append((u**3*P0.x+3*u*u*t*P1.x+3*u*t*t*P2.x+t**3*P3.x, u**3*P0.y+3*u*u*t*P1.y+3*u*t*t*P2.y+t**3*P3.y))
            if sc:
                for k in range(6): segs[sc].append(pts[k]+pts[k+1])
            pts_all=None
        elif it[0]=='qu':
            q=it[1]; P=[(q.ul.x,q.ul.y),(q.ur.x,q.ur.y),(q.lr.x,q.lr.y),(q.ll.x,q.ll.y)]
            if sc:
                for i in range(4): segs[sc].append(P[i]+P[(i+1)%4])
            if fc: fills[fc].append(P)
            pts_all=None
        elif it[0]=='re':
            r=it[1]; P=[(r.x0,r.y0),(r.x1,r.y0),(r.x1,r.y1),(r.x0,r.y1)]
            if sc:
                for i in range(4): segs[sc].append(P[i]+P[(i+1)%4])
            if fc: fills[fc].append(P)
            pts_all=None
    if fc and pts_all:
        # polygon made of line items
        P=[pts_all[0]]
        for p in pts_all[1:]:
            if abs(p[0]-P[-1][0])>1e-3 or abs(p[1]-P[-1][1])>1e-3: P.append(p)
        fills[fc].append(P)
print({k:len(v) for k,v in segs.items()}); print({k:len(v) for k,v in fills.items()})
# outer boundary = red strokes
R=segs.get((1.0,0.0,0.0),[])
if R:                                                    # the 21 Dec drawing has no red layer
    xs=[v for s in R for v in (s[0],s[2])]; ys=[v for s in R for v in (s[1],s[3])]
    print('red bbox', min(xs),min(ys),max(xs),max(ys))
json.dump({'segs':{str(k):v for k,v in segs.items()}, 'fills':{str(k):v for k,v in fills.items()}}, open(sys.argv[2],'w'))

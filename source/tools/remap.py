# Maps the raw lines of the A1 drawing of 18 Dec into the frame of the 10 Dec print, so plan.py applies unchanged.
# The fit is made on the 66 structural columns, which are the same on both drawings.
# usage: python3 -I remap.py raw_new.json plan_old.json raw_out.json
import json,sys,collections,math
import numpy as np
R=json.load(open(sys.argv[1]))
old=json.load(open(sys.argv[2]))
K=0.3048/(56.16/40.0); X0,Y0=169.92,727.56
def toold(px,py,s,ox,oy): return (X0+(px-ox)/s, Y0-(oy-py)/s)
# columns in new drawing
S=R['segs']['(1.0, 0.75, 0.0)']
# group
par=list(range(len(S)))
def f(i):
    while par[i]!=i: par[i]=par[par[i]]; i=par[i]
    return i
grid=collections.defaultdict(list); tol=0.45*2.8445
for i,(a,b,c,d) in enumerate(S):
    for x,y in ((a,b),(c,d)):
        g=(round(x/tol),round(y/tol))
        for dx in (-1,0,1):
            for dy in (-1,0,1):
                for j in grid.get((g[0]+dx,g[1]+dy),[]): par[f(i)]=f(j)
        grid[g].append(i)
G=collections.defaultdict(list)
for i,s in enumerate(S): G[f(i)].append(s)
cols=[]
for g in G.values():
    xs=[v for s in g for v in (s[0],s[2])]; ys=[v for s in g for v in (s[1],s[3])]
    w,h=max(xs)-min(xs),max(ys)-min(ys)
    if 2.8<max(w,h)<17: cols.append(((min(xs)+max(xs))/2,(min(ys)+max(ys))/2))
print(len(cols),len(old['columns']))
s,ox,oy=2.8445,485.82,2079.24
def M(px,py):
    a,b=toold(px,py,s,ox,oy); return ((Y0-b)*K,(a-X0)*K)
nc=[M(*c) for c in cols]
# match nearest
oc=np.array(old['columns']); P=[];Q=[]
for x,z in nc:
    d=np.hypot(oc[:,0]-x,oc[:,1]-z); i=d.argmin()
    if d[i]<1.0: P.append((x,z)); Q.append(oc[i])
P=np.array(P);Q=np.array(Q); print(len(P))
# fit x' = a x + b, z' = c z + d
ax=np.polyfit(P[:,0],Q[:,0],1); az=np.polyfit(P[:,1],Q[:,1],1); print(ax,az)
res=np.hypot(np.polyval(ax,P[:,0])-Q[:,0],np.polyval(az,P[:,1])-Q[:,1]); print('resid max',res.max(),'mean',res.mean())
def full(px,py):
    x,z=M(px,py); x=np.polyval(ax,x); z=np.polyval(az,z)
    return (float(X0+z/K), float(Y0-x/K))
out={'segs':{},'fills':{}}
for k,v in R['segs'].items():
    L=[]
    for a,b,c,d in v:
        p=full(a,b); q=full(c,d); L.append([p[0],p[1],q[0],q[1]])
    out['segs'][k]=L
for k,v in R['fills'].items():
    out['fills'][k]=[[list(full(*p)) for p in P] for P in v]
json.dump(out,open(sys.argv[3],'w'))

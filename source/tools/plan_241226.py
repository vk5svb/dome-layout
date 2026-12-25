# Builds src/plan.json from the coloured drawing shared on 24 Dec 2026 (one picture, 909 x 2560 px; legend: Octonorm Panels, Plywall with Flex,
# Stage, LED Wall, LED TV).
# usage: python3 -I plan_241226.py cad_plan.json plan.json
#   cad_plan.json  the plan of the 22 Dec AutoCAD drawing (git show 0163faf:source/src/plan.json): the outer columns, the emergency exits in the
#                  outer wall, the entry approach and the Introduction chairs come from it, because the 24 Dec drawing does not show them
# Positions were read from the picture: x = (2530 - py) / 16.45, z = (px - 29.5) / 16.38, in metres, in the frame of the earlier plans
# (x runs from the Main Entry wall up the length of the dome, z across it). Reading error is about 0.05 m.
import sys, json
cad = json.load(open(sys.argv[1]))
segs = []
def S(mat, ft, x0, z0, x1, z1): segs.append([round(x0, 2), round(z0, 2), round(x1, 2), round(z1, 2), mat, ft])
def G(mat, ft, axis, k, a, b, gaps=()):        # a wall along 'x' (at z = k) or along 'z' (at x = k) from a to b, with openings
    cur = a
    for g0, g1 in sorted(gaps) + [(b, b)]:
        if g0 - cur > 0.05: S(mat, ft, *((cur, k, g0, k) if axis == 'x' else (k, cur, k, g0)))
        cur = max(cur, g1)
OCT, PLY, TUN, CON = 'oct', 'ply', 'tunnel', 'content'
# Heights in ft. Printed on this drawing: Introduction 14, Dhruv Khel 14, Feedback Walls 8, Nyay Setu 12, Store Room 12, Conference Room 12,
# Saheb ji Khand 12, Podcast Rooms 10, VIP Lounge 12, GG Khand 12, showcase 4 walls 12. Not printed: Sadhu ji and Sadhvi ji Khand and
# Multipurpose Room 12, exhibition 20 (notes of 21 Dec); Registration 10; other Octonorm rooms 8 (assumed).

# content walls: the blue line about 0.8 m inside the outer wall. Openings are left at the emergency exits of the CAD drawing (none drawn here)
G(CON, 10, 'x', 1.28, 0.85, 62.07, [(53.9, 56.3)])
G(CON, 10, 'z', 0.85, 1.28, 22.74, [(6.0, 8.45)])
G(CON, 10, 'z', 0.85, 38.6, 50.50)
G(CON, 10, 'x', 50.50, 0.85, 111.19, [(13.95, 16.35), (41.15, 43.55), (84.85, 87.25)])
# Registration
G(PLY, 10, 'x', 4.33, 3.89, 11.25)
G(PLY, 10, 'z', 3.89, 4.33, 22.77, [(5.25, 21.9)])
G(PLY, 14, 'z', 11.25, 4.33, 22.77, [(10.50, 12.65), (19.70, 21.60)])           # general entry 7 ft, VIP entry 6 ft
# Office and First-Aid, Inventory Room, Media Room
G(OCT, 8, 'x', 4.37, 11.25, 39.60, [(11.25, 12.40), (38.48, 39.60)])
G(OCT, 8, 'z', 23.45, 4.37, 10.44, [(9.60, 10.44)])
G(OCT, 8, 'z', 29.50, 4.37, 10.44)
# Introduction
G(PLY, 14, 'x', 10.44, 11.25, 29.50)
G(PLY, 14, 'x', 22.77, 3.89, 29.50, [(26.35, 28.35)])
G(PLY, 14, 'z', 29.50, 10.44, 22.77)
S(OCT, 8, 16.20, 12.65, 16.20, 20.70)                                            # panel behind the LED wall
S(OCT, 8, 26.35, 22.77, 26.35, 25.90)                                            # 3 mtr wing beside the way out
# Office and First-Aid (second one, beside the exhibition): a door to the exhibition is assumed, none is drawn
S(OCT, 8, 3.89, 24.76, 5.93, 24.76); S(OCT, 8, 5.93, 24.76, 5.93, 26.83); S(OCT, 8, 5.93, 26.83, 9.95, 26.83)
G(OCT, 8, 'z', 9.95, 22.77, 26.83, [(24.90, 25.85)])
# Dhruv Khel
G(PLY, 8, 'x', 10.44, 29.50, 39.60)                                              # Feedback Wall, 8 ft
G(PLY, 14, 'x', 15.10, 29.50, 39.60, [(31.02, 33.12), (36.05, 38.15)])           # 5 ft, 10 ft and 5 ft pieces
S(PLY, 14, 32.02, 24.76, 37.10, 24.76)
S(PLY, 14, 39.36, 16.70, 39.36, 24.80)
# Nyay Setu and Media Lounge
G(PLY, 12, 'z', 39.60, 4.33, 10.44); S(PLY, 8, 39.60, 10.44, 39.60, 12.90)       # the second piece is the short Feedback Wall, 8 ft
S(PLY, 12, 39.60, 15.10, 39.60, 16.67)
G(PLY, 12, 'x', 4.33, 39.60, 60.79, [(51.62, 52.52)])
S(PLY, 12, 52.52, 4.33, 52.52, 13.60)                                            # printed 34' x 12'
G(PLY, 12, 'x', 16.67, 39.60, 60.79)
G(PLY, 12, 'z', 60.79, 4.33, 16.67, [(4.97, 7.50)])
# Store Room and Conference Room
G(PLY, 12, 'x', 1.28, 63.89, 129.30)
S(PLY, 12, 63.89, 1.28, 63.89, 9.92); S(PLY, 12, 64.70, 9.92, 67.84, 9.92)
S(PLY, 12, 67.84, 1.28, 67.84, 13.0)
G(PLY, 12, 'x', 13.0, 67.84, 129.30, [(69.03, 70.43), (92.95, 94.32), (96.05, 97.95), (114.22, 115.65)])
S(PLY, 12, 95.47, 1.28, 95.47, 13.0)
# Saheb ji Khand (small Octonorm corner), Podcast Rooms A and B, VIP Lounge
S(OCT, 8, 97.48, 1.95, 97.48, 3.94); S(OCT, 8, 95.47, 3.94, 97.48, 3.94)
S(PLY, 12, 104.65, 1.28, 104.65, 13.0); S(PLY, 10, 104.65, 7.14, 113.92, 7.14)
G(PLY, 12, 'z', 114.0, 1.28, 13.0, [(5.83, 7.10), (7.18, 8.46)])
S(PLY, 12, 129.24, 1.28, 129.24, 13.0)
# Store / Utility Room
S(OCT, 8, 129.36, 1.92, 129.36, 12.97); S(OCT, 8, 133.34, 1.92, 133.34, 12.97); S(OCT, 8, 130.40, 12.97, 133.34, 12.97)
# the black block at the end of the row, taken as the Washroom of the earlier drawings: two doors on the corridor side assumed
S('plain', 10, 133.55, 0.55, 133.55, 12.40); G('plain', 10, 'x', 12.40, 133.55, 151.45, [(134.4, 136.2), (148.4, 150.2)])
# GG Khand and the Tunnel
S(PLY, 12, 79.24, 16.05, 92.25, 16.05); S(PLY, 12, 79.24, 16.05, 79.24, 22.95); S(PLY, 12, 92.25, 16.05, 92.25, 22.19)
S(PLY, 12, 79.24, 25.95, 87.23, 25.95)
S(TUN, 10, 87.23, 22.92, 111.70, 22.92); S(TUN, 10, 87.23, 25.95, 111.70, 25.95)
# Sadhu ji Khand, Sadhvi ji Khand and the wadas
G(OCT, 12, 'x', 16.09, 92.25, 116.53, [(92.25, 93.37), (104.44, 105.53)])
S(OCT, 12, 104.41, 16.09, 104.41, 22.19); G(OCT, 12, 'z', 116.53, 16.09, 22.19, [(21.05, 22.19)])
G(OCT, 12, 'x', 22.19, 92.25, 116.53)
S(OCT, 8, 102.37, 20.15, 102.37, 22.19); S(OCT, 8, 102.37, 20.15, 103.30, 20.15)
S(OCT, 8, 116.53, 18.10, 122.61, 18.10); S(OCT, 8, 122.61, 18.10, 122.61, 22.19); S(OCT, 8, 116.53, 22.19, 129.70, 22.19)
G(OCT, 8, 'x', 19.11, 122.61, 129.70, [(127.0, 128.2)])                          # Sadhu ji wada: door to the corridor side assumed (none drawn)
S(OCT, 8, 129.70, 19.11, 129.70, 22.19)
# VK Exhibition: Octonorm line all round. The three 3 ft emergency exits of the CAD drawing are kept (none is drawn here)
G(OCT, 20, 'z', 3.89, 22.77, 47.19, [(43.60, 44.52)])
G(OCT, 20, 'x', 47.19, 3.89, 71.73, [(35.60, 36.52)])
G(OCT, 20, 'z', 71.73, 24.82, 47.19, [(35.60, 36.52)])
S(OCT, 20, 39.36, 24.82, 71.73, 24.82)
# Multipurpose Room
S(PLY, 12, 143.05, 25.95, 149.90, 25.95); S(PLY, 12, 143.05, 25.95, 143.05, 50.61); S(PLY, 12, 150.75, 25.95, 150.75, 50.61); S(PLY, 12, 143.05, 50.61, 150.75, 50.61)

# ------------------------------------------------------------------ chairs: [x, z, quarter turns (0 faces +x, 1 faces +z, 2 faces -x, 3 faces -z), floor height]
seats = [[x, z, 0, 0] for x, z in cad['seats'] if x < 40]                         # Introduction: 88 chairs of the CAD drawing
for x in (69.0, 69.79, 70.57, 71.36, 72.15, 73.62, 74.41, 75.19, 75.98, 76.77):  # Conference Room: 10 rows of 12
    for k in range(12): seats.append([x, round(2.66 + 0.816 * k, 2), 0, 0])
for k in range(13):                                                              # and 3 rows of 13 on the raised strip along each side
    for z, r in ((1.88, 1), (2.82, 1), (3.76, 1), (10.55, 3), (11.48, 3), (12.40, 3)): seats.append([round(80.6 + 0.943 * k, 2), z, r, 0.15])
for x in (87.5, 88.34, 89.19, 90.04, 90.89):                                     # GG Khand: 20 chairs facing the two tables
    for z in (18.7, 19.63, 20.55, 21.5): seats.append([x, z, 3, 0])
# Main Sabha Khand: no chairs are drawn. Rows facing the stage are laid out so the hall can be judged (an assumption, as before)
hall = 0
for i in range(26):
    x = round(79.6 + i * 0.92, 2)
    if 87.7 < x < 88.6 or 96.0 < x < 96.9: continue                               # two cross aisles
    for z0 in (29.7, 35.25, 40.8):
        for k in range(10):
            z = round(z0 + k * 0.5, 2)
            if 90.2 < x < 98.3 and z < 31.4: continue                             # clear of the drama stage
            seats.append([x, z, 0, 0]); hall += 1

def octagon(cx, cz, h):
    s = h * 0.41421356
    return [[round(cx + a, 2), round(cz + b, 2)] for a, b in ((s, -h), (h, -s), (h, s), (s, h), (-s, h), (-h, s), (-h, -s), (-s, -h))]
rect = lambda x0, z0, x1, z1: [[x0, z0], [x1, z0], [x1, z1], [x0, z1]]
out = {
    'segs': segs, 'walls': [], 'thin': [], 'seats': seats, 'hall': hall,
    'yellow': [rect(*r) for r in ((0.9, 1.33, 3.86, 50.45), (3.86, 1.33, 63.74, 4.30), (60.9, 13.05, 133.3, 16.05), (3.93, 47.46, 111.3, 50.45), (71.79, 24.85, 74.83, 47.46))],
    'yellow_fill': [], 'arrows': [], 'steps': cad['steps'], 'approach': cad['approach'],
    'columns': [c for c in cad['columns'] if not (1.5 < c[0] < 150.5 and 1.5 < c[1] < 50)] + [[x, 22.4] for x in (10.85, 16.93, 23.10, 28.85, 34.65, 35.60, 68.93, 78.39, 89.21, 100.15, 111.52, 122.37)],
    'green': cad['green'],
    'pillars': [[x, z] for x in (4.68, 17.87, 32.58, 44.25, 57.45, 70.63) for z in (25.92, 46.12)],     # 1 m Octonorm pillars of the exhibition
    'vistara': octagon(34.56, 35.50, 2.94), 'vcore': octagon(34.56, 35.50, 1.11),
    'showcases': {'1': [42.86, 27.01, 55.14, 33.73, 'n'], '2': [58.84, 27.01, 71.06, 33.73, 'n'], '3': [58.84, 38.31, 71.06, 45.02, 's'],
                  '4': [42.40, 38.25, 55.65, 45.00, 's'], '5': [14.35, 38.31, 26.57, 45.02, 's'], '6': [4.01, 29.88, 10.72, 42.16, 'w'],
                  '7': [14.35, 27.01, 26.57, 33.73, 'n']},
}
json.dump(out, open(sys.argv[2], 'w'), separators=(',', ':'))
print('wall pieces', len(segs), 'seats', len(seats), 'of which Main Sabha Khand', hall)

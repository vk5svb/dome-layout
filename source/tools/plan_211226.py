# Builds src/plan.json from the CAD drawing "FREEDOM PARK DOME_FP_211226" (FINAL PLAN, 21 Dec 2026).
# usage: python3 -I plan_211226.py raw.json old_plan.json plan.json
#   raw.json      lines of the 21 Dec PDF, from tools/extract.py (only the chair symbols are read from it)
#   old_plan.json the plan of the 18 Dec drawing (git history): the building itself did not change, so the
#                 structural columns, outer-wall emergency exits, entry approach, entry steps and the Central Vistara come from it
#
# The 21 Dec drawing is black and white: walls, partitions and dimension lines are all drawn in black, and most dimension
# figures sit on the walls themselves, so the walls cannot be told apart from the dimensions automatically. The walls below
# were therefore read off the drawing by hand, with the exact positions of its lines (model frame, metres):
#   x runs from the Main Entry wall (0) up the length of the dome, z runs across it (0 = the wall on the left of the print).
#   The print is turned a quarter turn clockwise so the Main Entry is on the left; 1 pt of the print = 152.03 / 1965.2 m.
import sys, json, math

raw = json.load(open(sys.argv[1]))
old = json.load(open(sys.argv[2]))
K = 152.03 / 1965.2; X0, Y0 = 551.5, 2085.2
def M(px, py): return ((Y0 - py) * K, (px - X0) * K)

walls, thin = [], []
def W(x0, z0, x1, z1): walls.append([round(min(x0, x1), 2), round(min(z0, z1), 2), round(max(x0, x1), 2), round(max(z0, z1), 2)])
def T(x0, z0, x1, z1): thin.append([round(x0, 2), round(z0, 2), round(x1, 2), round(z1, 2)])
def Wg(axis, k0, k1, a, b, gaps=()):
    """wall band k0..k1 across, running a..b along, with door gaps [(g0, g1)]"""
    cur = a
    for g0, g1 in sorted(gaps) + [(b, b)]:
        if g0 - cur > 0.05: W(cur, k0, g0, k1) if axis == 'x' else W(k0, cur, k1, g0)
        cur = max(cur, g1)
def Tg(axis, k, a, b, gaps=()):
    cur = a
    for g0, g1 in sorted(gaps) + [(b, b)]:
        if g0 - cur > 0.05: T(cur, k, g0, k) if axis == 'x' else T(k, cur, k, g0)
        cur = max(cur, g1)

# ------------------------------------------------------------------ west part: Registration to Media Lounge
Wg('x', 4.14, 4.60, 4.65, 60.17, [(12.2, 13.2), (39.3, 40.2), (55.3, 56.6)])   # wall to the 10 ft corridor; doors kept from the earlier layout: Office, Media Room, Media Lounge emergency entry
W(4.65, 22.46, 11.97, 22.82)                                                  # Registration | Passport Collection Box
Wg('z', 11.40, 11.92, 4.60, 22.46, [(10.59, 12.27), (18.75, 20.60)])          # Registration | Office and Introduction: 7 ft entry, 6 ft VIP entry
Tg('z', 24.12, 4.60, 10.09, [(8.85, 9.85)])                                    # Office | Inventory Room (door kept: Inventory reached through the Office)
W(30.22, 4.60, 30.76, 10.09)                                                  # Inventory | Media Room
W(30.26, 9.73, 40.59, 10.09)                                                  # Media Room | Dhruv Khel (Feed Back Wall on the Dhruv Khel side)
W(40.59, 4.60, 40.72, 9.73)                                                   # Media Room | Nyay Setu
W(11.92, 10.09, 30.16, 10.59)                                                 # Office and Inventory | Introduction
W(29.86, 10.14, 30.22, 22.46)                                                 # Introduction | Dhruv Khel
Wg('x', 21.96, 22.46, 11.92, 29.86, [(28.15, 29.86)])                         # Introduction south wall, 6 ft entry to the exhibition at the east end
W(12.38, 22.46, 26.60, 22.93)                                                 # column line south of the Introduction
# Dhruv Khel
W(39.97, 10.14, 40.59, 12.48)                                                 # Feed Back Wall (east)
T(40.60, 12.53, 41.63, 12.53); T(40.53, 14.66, 41.63, 14.66)                  # 7 ft entry to Nyay Setu
T(40.59, 14.66, 40.59, 23.49)
T(30.22, 14.66, 32.05, 14.66); W(33.93, 14.36, 36.87, 14.66); T(38.70, 14.66, 40.59, 14.66)   # 6 ft entries "Rule of Law" and "Rule of Just", 10 ft wall with the 43-inch TVs
W(30.22, 22.46, 30.34, 23.49)
T(30.34, 23.48, 31.15, 23.48); T(32.18, 23.48, 35.80, 23.48); T(37.07, 23.48, 40.59, 23.48)    # forecourt front, two ways in from the exhibition
# Nyay Setu and Media Lounge
Tg('z', 41.63, 4.60, 22.41, [(12.53, 14.66)])
W(40.63, 22.08, 44.11, 22.46); W(43.81, 17.86, 44.17, 22.41)
W(44.22, 17.82, 52.73, 18.04)                                                 # Nyay Setu | central Maintenance Room
W(52.53, 4.60, 52.78, 12.43); W(52.53, 13.48, 52.78, 17.82)                   # Nyay Setu | Media Lounge, way through at 12.43 to 13.48
W(52.83, 17.46, 58.09, 17.82); W(58.09, 17.03, 59.92, 17.47); W(59.93, 11.54, 60.23, 17.03)
W(60.23, 4.60, 60.67, 6.07); W(60.23, 8.47, 60.67, 22.85)                     # Media Lounge | 10 ft corridor, 8 ft exit to the corridor
# Passport Collection Box, the passage beside it, Showcase 6 back
Tg('z', 4.23, 22.82, 27.04, [(23.2, 24.3)])                                   # door to the corridor (assumed; none drawn)
T(11.20, 22.82, 11.20, 27.04); T(4.22, 27.04, 11.20, 27.04)
W(4.23, 28.90, 4.61, 45.36)                                                   # exhibition west wall, 3 ft emergency exit at its south end
# exhibition south wall (15 ft corridor side): 3 ft emergency exit, and its east wall with the 3 ft emergency exit to the plantation strip
Wg('x', 46.33, 46.74, 4.61, 68.92, [(32.75, 33.66)])
Wg('z', 68.97, 69.49, 23.63, 46.33, [(34.29, 35.60)])

# ------------------------------------------------------------------ north row: Store Room to Washroom
W(62.75, 1.23, 131.35, 1.55)                                                  # north wall of the row (a strip is left against the outer wall, as drawn)
W(62.75, 1.55, 63.27, 13.34)                                                  # Branding Wall | Store Room
W(66.82, 1.55, 67.31, 13.34)                                                  # Store Room | Round Table Conf.
T(62.75, 13.34, 63.89, 13.34); T(65.40, 13.34, 66.82, 13.34)                  # Store Room door, 5 ft
Wg('x', 13.35, 13.49, 69.67, 131.35, [(96.23, 97.41), (98.40, 99.95), (116.70, 117.90)])   # Conclave entry 67.31-69.67 (7'7"), RTC entry, Sahebji Khand entry, VIP Lounge 4 ft entry
W(97.20, 1.55, 97.80, 13.35)                                                  # RTC | Sahebji Khand
W(106.28, 1.55, 106.95, 13.35)                                                # Sahebji Khand | Podcast Rooms
T(106.95, 7.45, 115.75, 7.45)                                                 # Podcast Room 2 | Podcast Room 1
Wg('z', 115.75, 116.10, 1.55, 13.35, [(6.54, 7.42), (7.48, 8.36)])            # Podcast Rooms | VIP Lounge, two 3 ft doors
T(115.92, 7.42, 115.92, 7.48)
T(131.35, 1.55, 131.35, 13.42)                                                # VIP Lounge | Washroom
Tg('x', 12.60, 131.35, 151.45, [(133.4, 135.2), (148.4, 150.2)])              # Washroom south side (doors assumed; none drawn)

# ------------------------------------------------------------------ middle row: room by the Tatva Samvad gate, Khands, wadas, Maintenance Room
W(68.11, 16.82, 78.83, 18.45)                                                 # block between the corridor and the hall foyer
Wg('x', 16.47, 16.83, 78.83, 131.35, [(101.85, 103.38), (114.06, 115.58), (122.67, 124.31)])   # corridor south wall; Sadhu ji Khand and Sadhvi ji Khand entry/exit
W(78.83, 16.83, 79.15, 22.40)                                                 # room west wall, open below for the 8 ft entry
W(85.98, 16.87, 86.40, 22.72)                                                 # inner partition
T(86.40, 22.76, 91.32, 22.76)
T(92.81, 16.83, 92.81, 23.15)                                                 # room | Sadhu ji wada and Khand; gate 4'11" below to the Way to Tunnel
W(78.83, 25.51, 92.81, 25.94)                                                 # room | hall
T(92.81, 19.52, 96.28, 19.52); Tg('z', 96.12, 19.52, 22.46, [(20.48, 21.50)])  # Sadhu ji wada, door to the Khand
Wg('z', 103.38, 103.74, 16.83, 22.46, [(19.0, 20.28)])                        # Sadhu ji Khand | Sadhvi ji Khand (door between, as in the earlier layout)
Tg('z', 115.58, 16.83, 22.46, [(19.5, 20.6)])                                 # Sadhvi ji Khand | Sadhvi ji wada, door between (kept from the earlier layout)
Tg('x', 18.26, 115.63, 121.75, [(118.0, 119.33)])
W(121.75, 16.83, 122.14, 22.46); T(122.14, 16.83, 122.67, 16.83)
W(123.86, 17.28, 124.26, 20.33)                                               # Sadhu ji wada
Tg('x', 17.28, 124.26, 131.35, [(127.14, 128.47)])
T(123.86, 20.33, 131.35, 20.33); T(124.26, 21.40, 131.35, 21.40); T(124.26, 20.33, 124.26, 21.40)
T(131.35, 16.83, 131.35, 22.87)                                               # Maintenance Room (east)
T(131.35, 17.89, 145.98, 17.89); T(145.98, 17.89, 145.98, 22.87)
Wg('x', 22.49, 22.87, 146.04, 151.45, [(147.60, 149.00)])                     # end of the corridor | Multipurpose Room lobby: door kept from the earlier layout

# ------------------------------------------------------------------ hall row: tunnel, Sabha Khand, Mountain Area, Multipurpose Room
W(92.81, 22.46, 114.13, 22.84)                                                # Tunnel, north side (back of the Khands)
W(86.14, 25.51, 114.13, 25.94)                                                # Tunnel, hall side
T(114.13, 22.87, 151.45, 22.87)                                               # Mountain Area north side
T(114.13, 25.94, 114.13, 30.77)                                               # Mountain Area | hall, beside the stage (the stage back is the rest)
T(108.03, 46.34, 114.13, 46.34)
T(71.42, 46.34, 108.03, 46.34)                                                # hall | 15 ft corridor
T(143.07, 22.87, 143.07, 50.73)                                               # Mountain Area | Multipurpose Room
T(143.07, 24.87, 151.45, 24.87)                                               # Multipurpose Room lobby
Wg('z', 143.85, 144.29, 24.93, 47.39, [(25.2, 26.6)])                         # Multipurpose Room, door from the lobby (assumed)
T(150.70, 24.93, 150.70, 46.14)
Wg('x', 49.27, 49.75, 143.90, 150.43, [])
T(143.84, 47.44, 150.48, 47.44)                                               # 6' x 4" riser for the podium

# ------------------------------------------------------------------ chairs drawn on the plan (Introduction and Round Table Conf.)
pts = []
for a in raw.get('chairs', []):
    pts.append(a)
seats = []
if 'chairs' not in raw:
    # chair symbols: filled black boxes about 0.45 x 0.45 m (Introduction) and 0.6 x 0.45 m (RTC)
    for P in raw['fills'].get('(0.0, 0.0, 0.0)', []):
        xs = [M(*p)[0] for p in P]; zs = [M(*p)[1] for p in P]
        w, d = max(xs) - min(xs), max(zs) - min(zs)
        if 0.4 < w < 0.65 and 0.4 < d < 0.5:
            cx, cz = (max(xs) + min(xs)) / 2, (max(zs) + min(zs)) / 2
            if not any(abs(cx - s[0]) < 0.2 and abs(cz - s[1]) < 0.2 for s in seats): seats.append([round(cx, 3), round(cz, 3)])

# ------------------------------------------------------------------ Main Sabha Khand: the 21 Dec drawing shows no chairs. A seating plan in the same spirit as the
# earlier drawing (blocks facing the stage, 5 ft aisles) is laid out so the hall can be judged; it is an assumption.
hall = []
rows = [round(77.2 + i * 0.92, 2) for i in range(31)]            # 3 ft row pitch, last row 105.6 (stage front at 108.03)
blocks_z = [(29.4, 33.9), (35.4, 39.9), (41.4, 45.6)]            # three blocks across, 5 ft aisles between
for x in rows:
    if 88.2 < x < 89.2 or 98.2 < x < 99.2: continue                # two cross aisles
    for z0, z1 in blocks_z:
        if x > 95.8 and x < 104.5 and z0 < 30: continue              # clear of the drama stage
        n = int((z1 - z0) / 0.5) + 1
        for k in range(n): hall.append([x, round(z0 + k * 0.5, 2)])
seats += hall

def showcase(x0, z0, x1, z1, side): return [x0, z0, x1, z1, side]
out = {
    'k': K, 'walls': walls, 'thin': thin, 'red': [],
    'yellow': [[[x0, z0], [x1, z0], [x1, z1], [x0, z1]] for x0, z0, x1, z1 in [
        (0.56, 0.56, 62.75, 4.14), (0.56, 4.14, 4.23, 23.24), (60.67, 4.14, 62.75, 16.82), (62.75, 13.49, 131.35, 16.47),
        (131.35, 12.60, 151.45, 17.89), (146.0, 17.89, 151.45, 22.49), (4.61, 46.74, 114.13, 51.84), (0.56, 38.62, 4.23, 51.84)]],
    'yellow_fill': [],
    'arrows': [],
    'columns': old['columns'], 'green': old['green'], 'approach': old['approach'], 'steps': old['steps'], 'vistara': old['vistara'],
    'sofas': [], 'ochairs': [], 'table': [],
    'seats': seats,
    'showcases': {'1': [41.53, 23.58, 53.73, 29.71, 'n'], '2': [56.78, 23.58, 68.97, 29.71, 'n'], '3': [56.78, 40.19, 68.97, 46.33, 's'],
                  '4': [40.45, 39.72, 53.84, 46.33, 's'], '5': [13.79, 40.19, 25.98, 46.33, 's'], '6': [4.61, 28.85, 11.20, 41.05, 'w'],
                  '7': [13.79, 23.58, 25.98, 29.71, 'n']},
}
json.dump(out, open(sys.argv[3], 'w'), separators=(',', ':'))
intro = [s for s in seats if s[0] < 40]; rtc = [s for s in seats if 60 < s[0] < 97 and s[1] < 14]
print('walls', len(walls), 'thin', len(thin), 'seats: Introduction', len(intro), 'RTC', len(rtc), 'Sabha Khand', len(hall))

"""Draws the Samara illustrations as SVG files in public/art.

Only needed if you want to change the drawings. Needs: pip install fonttools
Run: python3 scripts/draw.py
"""
import math, random, pathlib
from fontTools.ttLib import TTFont
from fontTools.pens.recordingPen import DecomposingRecordingPen

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "public" / "art"
PLASTER, STONE, EMERALD, NIGHT, INK, RED = "#EEF1EF", "#C9D0CB", "#0E5A50", "#07332F", "#14211F", "#B3202C"
SKY, WHITE, SHADE, LINE = "#DCE5E1", "#FFFFFF", "#DDE3DF", "#8FA09A"
sin, cos, pi, rad = math.sin, math.cos, math.pi, math.radians
F = lambda v: f"{v:.1f}".rstrip("0").rstrip(".")
def P(pts, close=True): return "M" + "L".join(f"{F(x)} {F(y)}" for x, y in pts) + ("Z" if close else "")
def path(d, fill="none", stroke=None, w=1, extra=""):
    s = f' stroke="{stroke}" stroke-width="{F(w)}"' if stroke else ""
    return f'<path d="{d}" fill="{fill}"{s}{" " + extra if extra else ""}/>'
def circ(x, y, r, fill="none", stroke=None, w=1, extra=""):
    s = f' stroke="{stroke}" stroke-width="{F(w)}"' if stroke else ""
    return f'<circle cx="{F(x)}" cy="{F(y)}" r="{F(r)}" fill="{fill}"{s}{" " + extra if extra else ""}/>'
def ell(x, y, rx, ry, fill="none", stroke=None, w=1, extra=""):
    s = f' stroke="{stroke}" stroke-width="{F(w)}"' if stroke else ""
    return f'<ellipse cx="{F(x)}" cy="{F(y)}" rx="{F(rx)}" ry="{F(ry)}" fill="{fill}"{s}{" " + extra if extra else ""}/>'
def mix(a, b, t):
    A, B = [int(a[i:i+2], 16) for i in (1, 3, 5)], [int(b[i:i+2], 16) for i in (1, 3, 5)]
    return "#" + "".join(f"{round(p + (q - p) * t):02X}" for p, q in zip(A, B))
def save(name, w, h, body, defs=""):
    svg = f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}">' + (f"<defs>{defs}</defs>" if defs else "") + "".join(body) + "</svg>"
    (OUT / f"{name}.svg").write_text(svg); print(name, len(svg))

# ---------- shared pieces ----------
def willow(cx, gy, h, spread, seed, n=150, lean=0):
    """Trunk, limbs and hanging strands. Strands of one tint share one path."""
    rnd = random.Random(seed); out = []
    top = gy - h
    t = h * .03
    out.append(path(f"M{F(cx-t)} {F(gy)}C{F(cx-t*.6)} {F(gy-h*.3)} {F(cx-t*1.2+lean)} {F(gy-h*.5)} {F(cx-t*.4+lean)} {F(gy-h*.78)}L{F(cx+t*.5+lean)} {F(gy-h*.78)}C{F(cx+t*.5+lean)} {F(gy-h*.5)} {F(cx+t*.9)} {F(gy-h*.3)} {F(cx+t*1.3)} {F(gy)}Z", mix(NIGHT, INK, .4)))
    limbs = "".join(f"M{F(cx+lean)} {F(gy-h*.6)}Q{F(cx+lean+s*spread*.25)} {F(top+h*.12)} {F(cx+lean+s*spread*.62)} {F(top+h*.2)}" for s in (-1, -.5, .45, 1))
    out.append(path(limbs, stroke=mix(NIGHT, INK, .4), w=max(1.5, h*.014), extra='stroke-linecap="round"'))
    tints = [mix(NIGHT, EMERALD, .5), EMERALD, mix(EMERALD, "#7FB3A6", .35), mix(EMERALD, "#A9CDC2", .65)]
    for k, tint in enumerate(tints):
        d = ""
        for _ in range(n // 4):
            a = rnd.uniform(-1, 1); a = math.copysign(abs(a) ** .8, a)
            sx = cx + lean + a * spread * .55; sy = top + h * (.02 + .2 * a * a) + rnd.uniform(0, h * .07)
            ex = cx + lean + a * spread * (1 + rnd.uniform(-.08, .1)); ln = h * rnd.uniform(.38, .8) * (1 - .12 * abs(a))
            ey = min(gy - h * .06, sy + ln)
            d += f"M{F(sx)} {F(sy)}C{F(sx+(ex-sx)*.7)} {F(sy-h*.02)} {F(ex)} {F(sy+h*.12)} {F(ex+rnd.uniform(-3,3))} {F(ey)}"
        out.append(path(d, stroke=tint, w=max(1.1, h * (.011 - .0014 * k)), extra='stroke-linecap="round"'))
    return out

def flower(cx, gy, h, s, line=LINE):
    """A canopy shaped like an opening flower: slim stem, trumpet, turned-out petals."""
    y = gy - h; o = []
    # back petals
    o.append(path(f"M{F(cx-s*.62)} {F(y+h*.09)}Q{F(cx-s*.35)} {F(y-h*.075)} {F(cx)} {F(y-h*.02)}Q{F(cx+s*.35)} {F(y-h*.075)} {F(cx+s*.62)} {F(y+h*.09)}L{F(cx)} {F(y+h*.22)}Z", SHADE, line, 1))
    # trumpet body with stem
    o.append(path(f"M{F(cx-h*.02)} {F(gy)}C{F(cx-h*.012)} {F(gy-h*.4)} {F(cx-h*.02)} {F(y+h*.42)} {F(cx-s*.4)} {F(y+h*.2)}Q{F(cx-s*.78)} {F(y+h*.06)} {F(cx-s)} {F(y+h*.13)}"
                  f"Q{F(cx-s*.72)} {F(y-h*.015)} {F(cx-s*.34)} {F(y+h*.085)}Q{F(cx)} {F(y+h*.2)} {F(cx+s*.34)} {F(y+h*.085)}Q{F(cx+s*.72)} {F(y-h*.015)} {F(cx+s)} {F(y+h*.13)}"
                  f"Q{F(cx+s*.78)} {F(y+h*.06)} {F(cx+s*.4)} {F(y+h*.2)}C{F(cx+h*.02)} {F(y+h*.42)} {F(cx+h*.012)} {F(gy-h*.4)} {F(cx+h*.02)} {F(gy)}Z", WHITE, line, 1))
    # ribs
    r = "".join(f"M{F(cx+k*h*.008)} {F(y+h*.5)}Q{F(cx+k*s*.09)} {F(y+h*.27)} {F(cx+k*s*.27)} {F(y+h*(.15+.0*k))}" for k in (-1.25, -.55, .55, 1.25))
    r += f"M{F(cx-s*.36)} {F(y+h*.155)}Q{F(cx-s*.7)} {F(y+h*.035)} {F(cx-s)} {F(y+h*.13)}M{F(cx+s*.36)} {F(y+h*.155)}Q{F(cx+s*.7)} {F(y+h*.035)} {F(cx+s)} {F(y+h*.13)}"
    o.append(path(r, stroke=STONE, w=1))
    return o

# ---------- facade ----------
def facade():
    R, D, EYE, f, CX, Y0 = 15, 42, 2.2, 863, 400, 316
    def pr(th, z, r=R):
        q = D - r * cos(th); return CX + f * r * sin(th) / q, Y0 - f * (z - EYE) / q
    lim = lambda r: math.acos(r / D) - .002
    def band(z0, z1, r=R, r1=None, n=36):
        r1 = r1 or r; L = lim(r); a = [-L + 2 * L * i / n for i in range(n + 1)]; L1 = lim(r1); b = [-L1 + 2 * L1 * i / n for i in range(n + 1)]
        return P([pr(t, z0, r) for t in a] + [pr(t, z1, r1) for t in reversed(b)])
    def ring(z, r=R, n=36):
        L = lim(r); return P([pr(-L + 2 * L * i / n, z, r) for i in range(n + 1)], False)
    o = []
    # trees behind
    for w in (willow(20, 384, 300, 92, 3, 150, -6), willow(784, 384, 270, 84, 8, 140, 6)): o += w
    # ground
    L = lim(R)
    o.append(f'<path d="M-3000 368H3800V1200H-3000Z" fill="{PLASTER}"/>')
    o.append(ell(CX, 372, 372, 36, STONE))
    o.append(ell(CX, 369, 352, 31, mix(STONE, PLASTER, .55)))
    # plinth
    o.append(path(band(0, .45, R + .35), "url(#wall)", LINE, .8))
    # glass, quantised into tints so each tint is one path
    zs = [.45, 2.1, 3.7, 5.3, 6.6, 7.3]; cols = 34; tints = 8; g = [""] * tints; rnd = random.Random(5)
    for i in range(cols):
        a, b = -L + 2 * L * i / cols, -L + 2 * L * (i + 1) / cols; m = (a + b) / 2
        for j in range(5):
            v = .30 + .30 * math.exp(-((m + .5) / .23) ** 2) + .16 * math.exp(-((m - .72) / .14) ** 2) - .26 * abs(m) ** 2 + .045 * j + rnd.uniform(-.09, .09)
            k = max(0, min(tints - 1, int(v * tints)))
            g[k] += P([pr(a, zs[j]), pr(b, zs[j]), pr(b, zs[j+1]), pr(a, zs[j+1])])
    shades = [NIGHT, mix(NIGHT, EMERALD, .45), mix(NIGHT, EMERALD, .85), mix(EMERALD, "#2E8576", .35), mix(EMERALD, "#3C9484", .7), "#46998A", "#6DB2A4", "#94C9BD"]
    glass = band(.45, 7.3)
    o.append(path(glass, EMERALD))
    o += [path(d, shades[k]) for k, d in enumerate(g) if d]
    o.append(f'<g clip-path="url(#glass)"><rect class="sweep" x="-260" y="60" width="210" height="340" fill="url(#light)"/></g>')
    mull = "".join(P([pr(-L + 2*L*i/cols, .45), pr(-L + 2*L*i/cols, 7.3)], False) for i in range(cols + 1))
    o.append(path(mull, stroke="#CFE0DA", w=.9)); o.append(path("".join(ring(z) for z in zs[1:-1]), stroke="#CFE0DA", w=.8))
    # plaster above the glass
    o.append(path(band(7.3, 9.6, R + .25), "url(#wall)"))
    o.append(path(band(7.3, 7.65, R + .25), "url(#wall)", LINE, .8))
    o.append(path(band(7.65, 8.75, R), "url(#wall)", LINE, .8))
    pil = cols
    d = ""
    for i in range(1, pil):
        t = -L + 2*L*i/pil; w = .16 / R * 1.0
        d += P([pr(t - w, 7.65), pr(t - w, 8.75), pr(t + w, 8.75), pr(t + w, 7.65)])
    o.append(path(d, WHITE, LINE, .5))
    # garlands between the pilasters
    d = ""
    for i in range(pil):
        a, b = -L + 2*L*(i+.2)/pil, -L + 2*L*(i+.8)/pil; m = (a+b)/2
        (x0,y0),(x1,y1),(x2,y2) = pr(a, 8.45), pr(m, 7.75), pr(b, 8.45); d += f"M{F(x0)} {F(y0)}Q{F(x1)} {F(y1)} {F(x2)} {F(y2)}"
    o.append(path(d, stroke=LINE, w=.8))
    o.append(path(band(8.75, 9.0, R + .25), "url(#wall)", LINE, .7))
    d = ""; dn = 96
    for i in range(dn):
        t = -L + 2*L*(i+.5)/dn; w = .0055; d += P([pr(t-w, 8.78, R+.3), pr(t-w, 8.98, R+.3), pr(t+w, 8.98, R+.3), pr(t+w, 8.78, R+.3)])
    o.append(path(d, STONE))
    o.append(path(band(9.0, 9.4, R + .27, R + .45), "url(#wall)", LINE, .8))
    o.append(path(band(9.4, 9.6, R + .45), WHITE, LINE, .8))
    # SAMARA standing on the roofline, projected letter by letter
    font = TTFont(ROOT / "src/assets/BonaNova-Regular.ttf"); gs, cm = font.getGlyphSet(), font.getBestCmap(); cap = font["OS/2"].sCapHeight
    H = 1.75; sc = H / cap; track = .95; adv = [gs[cm[ord(c)]].width * sc for c in "SAMARA"]; total = sum(adv) + track * 5
    def letters(dz, r):
        x = -total / 2; d = ""
        for c, w in zip("SAMARA", adv):
            pen = DecomposingRecordingPen(gs); gs[cm[ord(c)]].draw(pen); X = lambda p: pr((x + p[0] * sc) / R, 9.62 + dz + p[1] * sc, r)
            for op, a in pen.value:
                if op == "moveTo": d += "M%s %s" % tuple(map(F, X(a[0])))
                elif op == "lineTo": d += "L%s %s" % tuple(map(F, X(a[0])))
                elif op == "curveTo": d += "C" + " ".join(f"{F(X(p)[0])} {F(X(p)[1])}" for p in a)
                elif op == "qCurveTo":
                    pts = list(a)
                    for i in range(len(pts) - 1):
                        q = pts[i]; e = pts[i+1] if i == len(pts) - 2 else ((pts[i][0]+pts[i+1][0])/2, (pts[i][1]+pts[i+1][1])/2)
                        d += "Q" + " ".join(f"{F(X(p)[0])} {F(X(p)[1])}" for p in (q, e))
                elif op == "closePath": d += "Z"
            x += w + track
        return d
    ld = letters(0, R + .3)
    o.append(path(ld, NIGHT, NIGHT, 1.2, 'stroke-linejoin="round"'))
    # door
    dw = .115
    o.append(path(P([pr(-dw-.03, 0, R+.4), pr(-dw-.03, 4.15, R+.4), pr(dw+.03, 4.15, R+.4), pr(dw+.03, 0, R+.4)]), WHITE, LINE, .8))
    o.append(path(P([pr(-dw, 0, R+.4), pr(-dw, 3.8, R+.4), pr(dw, 3.8, R+.4), pr(dw, 0, R+.4)]), NIGHT))
    d = "".join(P([pr(t, 0, R+.4), pr(t, 3.8, R+.4)], False) for t in (-dw/2, 0, dw/2)) + P([pr(-dw, 2.9, R+.4), pr(dw, 2.9, R+.4)], False)
    o.append(path(d, stroke="#CFE0DA", w=.9))
    yb = pr(0, 0, R + .4)[1]
    # carpet: leaves the door and widens towards the visitor; the page continues it
    o.append(path(f"M{F(CX-11)} {F(yb)}L{F(CX+11)} {F(yb)}C{F(CX+14)} {F(yb+30)} {F(CX+20)} 425 {F(CX+20)} 460L{F(CX-20)} 460C{F(CX-20)} 425 {F(CX-14)} {F(yb+30)} {F(CX-11)} {F(yb)}Z", RED))
    o.append(path(f"M{F(CX-8.2)} {F(yb)}C{F(CX-10.6)} {F(yb+30)} {F(CX-15.2)} 425 {F(CX-15.2)} 460M{F(CX+8.2)} {F(yb)}C{F(CX+10.6)} {F(yb+30)} {F(CX+15.2)} 425 {F(CX+15.2)} 460", stroke="#7E1520", w=1.5))
    for x, h, s in ((-218, 98, 44), (218, 98, 44), (-150, 118, 52), (150, 118, 52), (-74, 142, 58), (74, 142, 58)):
        o.append(ell(CX + x, yb + 6 + h * .12, s * .5, 4, mix(STONE, LINE, .4)))
        o += flower(CX + x, yb + 6 + h * .12, h, s)
    defs = (f'<linearGradient id="wall"><stop offset="0" stop-color="{mix(STONE, LINE, .25)}"/><stop offset=".22" stop-color="{WHITE}"/><stop offset=".6" stop-color="{WHITE}"/><stop offset="1" stop-color="{STONE}"/></linearGradient>'
            f'<linearGradient id="light"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".55" stop-color="#fff" stop-opacity=".62"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>'
            f'<clipPath id="glass"><path d="{glass}"/></clipPath>')
    save("exterior", 800, 460, o, defs)

# ---------- garden ----------
def garden():
    o = [f'<rect width="800" height="800" fill="{SKY}"/>']
    o.append(ell(400, 640, 620, 150, mix(EMERALD, "#A9CDC2", .7))); o.append(f'<rect y="650" width="800" height="150" fill="{mix(EMERALD, "#A9CDC2", .7)}"/>')
    # the rotunda, far away between the trees
    o.append(path("M250 560V400Q400 350 550 400V560Z", mix(EMERALD, SKY, .25))); 
    o.append(path("".join(f"M{x} 560V{F(400-28*(1-((x-400)/150)**2))}" for x in range(262, 550, 18)), stroke="#CFE0DA", w=1.4))
    o.append(path("M240 402Q400 350 560 402V370Q400 316 240 370Z", WHITE, LINE, 1.2)); o.append(path("M234 370Q400 314 566 370V360Q400 302 234 360Z", WHITE, LINE, 1.2))
    # path that bends towards it
    o.append(path("M388 560C360 620 520 660 470 720C450 750 400 780 380 800H690C700 760 660 730 650 700C630 640 430 620 418 560Z", PLASTER, STONE, 2))
    o += willow(560, 610, 300, 110, 4, 130, 6); o += willow(170, 700, 560, 220, 11, 260, 14); o += willow(735, 760, 640, 190, 21, 260, -20)
    d = ""; rnd = random.Random(2)
    for _ in range(150):
        x, y = rnd.uniform(0, 800), rnd.uniform(690, 800); 
        if 360 < x < 700: continue
        d += f"M{F(x)} {F(y)}q{F(rnd.uniform(-3,3))} -9 {F(rnd.uniform(-6,6))} -16"
    o.append(path(d, stroke=EMERALD, w=2)); save("garden", 800, 800, o)

# ---------- entrance ----------
def entrance():
    o = [f'<rect width="800" height="800" fill="{EMERALD}"/>']; rnd = random.Random(9); xs = [0, 62, 130, 205, 288, 512, 595, 670, 738, 800]
    tints = ["#2E8576", "#3C9080", "#46998A", "#6DB2A4", "#94C9BD"]; g = [""] * 5
    for a, b in zip(xs, xs[1:]):
        for y in range(5):
            top = lambda x, y=y: 20 + y * 118 + ((x - 400) / 400) ** 2 * (34 - y * 11)
            k = min(4, max(0, int(rnd.uniform(0, 3.4) + (1.2 if 100 < a < 260 else 0) + (.5 if y < 2 else 0))))
            g[k] += P([(a, top(a)), (b, top(b)), (b, top(b) + 119), (a, top(a) + 119)])
    o += [path(d, tints[k]) for k, d in enumerate(g)]
    o.append(path("".join(f"M{x} 0V640" for x in xs) + "".join(f"M0 {F(20+y*118+34-y*11)}Q400 {F(20+y*118-34+y*11)} 800 {F(20+y*118+34-y*11)}" for y in range(6)), stroke="#CFE0DA", w=3))
    o.append(f'<rect x="272" y="150" width="256" height="480" fill="{WHITE}" stroke="{LINE}" stroke-width="2"/><rect x="296" y="176" width="208" height="454" fill="{NIGHT}"/>')
    o.append(path("M348 176V630M400 176V630M452 176V630M296 280H504", stroke="#CFE0DA", w=3)); o.append(path("M391 420V500M409 420V500", stroke=WHITE, w=5, extra='stroke-linecap="round"'))
    o.append(path("M0 618Q400 660 800 618V800H0Z", PLASTER)); o.append(path("M150 632Q400 652 650 632L690 668Q400 694 110 668Z", WHITE, LINE, 2)); o.append(path("M110 668Q400 694 690 668L735 712Q400 742 65 712Z", mix(WHITE, STONE, .3), LINE, 2))
    o.append(path("M330 630H470L560 800H240Z", RED)); o.append(path("M342 630L262 800M458 630L538 800", stroke="#8E1822", w=4))
    for x, h, s in ((178, 520, 205), (622, 520, 205)): o += flower(x, 700, h, s)
    for x, h, s in ((20, 640, 230), (780, 640, 230)): o += flower(x, 790, h, s)
    save("entrance", 800, 800, o)

def column(x, y0, y1, w, line=LINE):
    o = [f'<rect x="{F(x-w/2)}" y="{F(y0)}" width="{F(w)}" height="{F(y1-y0)}" fill="{WHITE}" stroke="{line}" stroke-width="1.2"/>']; d = ""; y = y0
    st = w * .62
    while y + st * 1.6 < y1:
        d += f"M{F(x-w/2)} {F(y+st*1.5)}C{F(x-w*.1)} {F(y+st*1.5)} {F(x+w*.1)} {F(y+st*.2)} {F(x+w/2)} {F(y+st*.2)}"; y += st
    o.append(path(d, stroke=mix(STONE, LINE, .5), w=max(1.4, w*.07)))
    for yy, k in ((y0 - w*.2, 1.5), (y0 + w*.1, 1.2), (y1 - w*.3, 1.25), (y1 - w*.02, 1.55)):
        o.append(f'<rect x="{F(x-w*k/2)}" y="{F(yy)}" width="{F(w*k)}" height="{F(w*.3)}" rx="{F(w*.1)}" fill="{WHITE}" stroke="{line}" stroke-width="1.2"/>')
    return o
def chandelier(x, y0, y, r):
    o = [path(f"M{F(x)} {F(y0)}V{F(y)}", stroke=LINE, w=1.5)]; d = ""
    for k, (rr, yy) in enumerate(((.45, 0), (.8, .42), (1, .9))):
        o.append(ell(x, y + yy * r, rr * r, rr * r * .2, WHITE, LINE, 1.3))
        n = 7 + k * 4
        for i in range(n):
            a = pi * i / (n - 1); px = x - cos(a) * rr * r; py = y + yy * r + sin(a) * rr * r * .2; d += f"M{F(px)} {F(py)}v{F(r*.24)}"
    o.append(path(d, stroke="#7FB3A6", w=max(1.4, r*.045), extra='stroke-linecap="round" stroke-dasharray="4 3"')); return o
# ---------- hall ----------
def hall():
    o = [f'<rect width="800" height="800" fill="{PLASTER}"/>']
    o.append(f'<rect y="470" width="800" height="330" fill="{mix(STONE, PLASTER, .35)}"/>')
    for i, (rx, ry) in enumerate(((520, 235), (440, 196), (362, 159), (288, 124), (218, 92), (150, 62), (84, 34))):
        o.append(ell(400, 70 + i * 7, rx, ry, [WHITE, SHADE, WHITE, mix(STONE, WHITE, .35), WHITE, SHADE, WHITE][i], LINE, 1.6))
    d = ""
    for i in range(48):
        a = 2 * pi * i / 48; d += f"M{F(400+cos(a)*440)} {F(77+sin(a)*196)}L{F(400+cos(a)*362)} {F(84+sin(a)*159)}M{F(400+cos(a)*288)} {F(91+sin(a)*124)}L{F(400+cos(a)*218)} {F(98+sin(a)*92)}"
    o.append(path(d, stroke=STONE, w=2))
    # stage
    o.append(path("M205 520V312Q400 268 595 312V520Z", NIGHT)); 
    for i in range(6):
        x = 236 + i * 56; o.append(path(f"M{x} 512Q{x+2} 400 {x+44} {F(316-10*(1-abs(i-2.5)/2.5))}Q{x+58} 430 {x+46} 512Z", [WHITE, "#E3F0EC"][i % 2]))
        o.append(path(f"M{x+12} 512Q{x+16} 420 {x+44} {F(322-10*(1-abs(i-2.5)/2.5))}", stroke="#A9CDC2", w=2))
    o.append(path("M180 512Q400 540 620 512L640 545Q400 580 160 545Z", WHITE, LINE, 1.6))
    for x, w, y1 in ((168, 24, 560), (632, 24, 560), (92, 36, 610), (708, 36, 610)): o += column(x, 262 - (w - 24) * 2.2, y1, w)
    o += chandelier(400, 104, 196, 46); o += chandelier(248, 190, 246, 34); o += chandelier(552, 190, 246, 34)
    def tb(x, y, r):
        q = [ell(x, y + r * .62, r * 1.25, r * .34, mix(STONE, LINE, .45))]
        for i in range(10):
            a = 2 * pi * i / 10 + .31
            if sin(a) < 0: q.append(f'<rect x="{F(x+cos(a)*r*1.18-r*.13)}" y="{F(y+sin(a)*r*.4-r*.32)}" width="{F(r*.26)}" height="{F(r*.5)}" rx="{F(r*.1)}" fill="{EMERALD}"/>')
        q.append(path(f"M{F(x-r)} {F(y)}Q{F(x-r*1.02)} {F(y+r*.4)} {F(x-r*.9)} {F(y+r*.62)}Q{F(x)} {F(y+r*.95)} {F(x+r*.9)} {F(y+r*.62)}Q{F(x+r*1.02)} {F(y+r*.4)} {F(x+r)} {F(y)}Z", SHADE, LINE, 1.2))
        q.append(ell(x, y, r, r * .3, WHITE, LINE, 1.2)); q.append(path("".join(f"M{F(x+k*r)} {F(y+r*.3*math.sqrt(1-k*k))}l{F(k*r*.05)} {F(r*.5)}" for k in (-.7, -.4, -.1, .2, .5, .78)), stroke=STONE, w=1.4))
        for i in range(10):
            a = 2 * pi * i / 10; q.append(ell(x + cos(a) * r * .76, y + sin(a) * r * .215, r * .12, r * .038, PLASTER, LINE, .8))
        q.append(ell(x, y - r*.02, r * .26, r * .08, "#7FB3A6", EMERALD, 1)); 
        for i in range(10):
            a = 2 * pi * i / 10 + .31
            if sin(a) > .1: q.append(f'<rect x="{F(x+cos(a)*r*1.2-r*.17)}" y="{F(y+sin(a)*r*.52-r*.05)}" width="{F(r*.34)}" height="{F(r*.62)}" rx="{F(r*.12)}" fill="{EMERALD}" stroke="{PLASTER}" stroke-width="1.5"/>')
        return q
    for x, y, r in ((300, 592, 36), (500, 592, 36), (190, 606, 38), (610, 606, 38), (400, 640, 50), (258, 652, 52), (542, 652, 52), (110, 670, 56), (690, 670, 56), (322, 726, 74), (520, 730, 74), (110, 755, 84), (715, 760, 84)): o += tb(x, y, r)
    save("hall", 800, 800, o)

# ---------- dome, seen from below ----------
def dome():
    c = 400; o = [f'<rect width="800" height="800" fill="{SKY}"/>', circ(c, c, 392, WHITE, LINE, 2)]
    n = 16
    for i in range(n):
        a = 2 * pi * i / n; x, y = c + cos(a) * 352, c + sin(a) * 352
        o.append(circ(x, y, 27, WHITE, LINE, 2)); o.append(path("".join(f"M{F(x+cos(b)*7)} {F(y+sin(b)*7)}Q{F(x+cos(b+.5)*17)} {F(y+sin(b+.5)*17)} {F(x+cos(b+.7)*25)} {F(y+sin(b+.7)*25)}" for b in [2*pi*k/9 for k in range(9)]), stroke=LINE, w=1.6)); o.append(circ(x, y, 7, STONE))
    for r, fl in ((312, SHADE), (296, WHITE), (244, mix(STONE, WHITE, .3)), (230, WHITE), (180, SHADE), (168, WHITE), (118, mix(STONE, WHITE, .3)), (106, WHITE)): o.append(circ(c, c, r, fl, LINE, 1.5))
    for r0, r1, k in ((248, 292, 48), (184, 226, 36), (122, 164, 24)):
        d = ""
        for i in range(k):
            a0, a1 = 2*pi*(i+.16)/k, 2*pi*(i+.84)/k
            d += f"M{F(c+cos(a0)*r0)} {F(c+sin(a0)*r0)}L{F(c+cos(a0)*r1)} {F(c+sin(a0)*r1)}A{r1} {r1} 0 0 1 {F(c+cos(a1)*r1)} {F(c+sin(a1)*r1)}L{F(c+cos(a1)*r0)} {F(c+sin(a1)*r0)}A{r0} {r0} 0 0 0 {F(c+cos(a0)*r0)} {F(c+sin(a0)*r0)}Z"
        o.append(path(d, PLASTER, STONE, 1.6))
    o.append(path("".join(f"M{F(c+cos(a)*22)} {F(c+sin(a)*22)}L{F(c+cos(a)*(92 if i%2 else 72))} {F(c+sin(a)*(92 if i%2 else 72))}" for i, a in [(i, 2*pi*i/40) for i in range(40)]), stroke="#7FB3A6", w=4, extra='stroke-linecap="round" stroke-dasharray="7 4"'))
    for i in range(20):
        a = 2*pi*i/20; o.append(circ(c+cos(a)*94, c+sin(a)*94, 4.5, WHITE, EMERALD, 1.6))
    o.append(circ(c, c, 24, WHITE, EMERALD, 2)); o.append(circ(c, c, 11, EMERALD)); save("dome", 800, 800, o)

def rosette(x, y, r, n, w, col):
    return path("".join(f"M{F(x)} {F(y)}Q{F(x+cos(a-.22)*r*.6)} {F(y+sin(a-.22)*r*.6)} {F(x+cos(a)*r)} {F(y+sin(a)*r)}Q{F(x+cos(a+.22)*r*.6)} {F(y+sin(a+.22)*r*.6)} {F(x)} {F(y)}" for a in [2*pi*i/n for i in range(n)]), stroke=col, w=w)
# ---------- table from above ----------
def table():
    c = 400; o = [f'<rect width="800" height="800" fill="{mix(STONE, PLASTER, .3)}"/>']
    for r in (560, 480): o.append(circ(c, c, r, "none", STONE, 3))
    for i in range(10):
        a = 360 * i / 10; o.append(f'<g transform="translate(400 400) rotate({F(a)})"><rect x="-52" y="-392" width="104" height="100" rx="34" fill="{EMERALD}"/><path d="M-50 -350Q0 -404 50 -350" fill="none" stroke="{NIGHT}" stroke-width="9" stroke-linecap="round"/></g>')
    o.append(circ(c + 5, c + 9, 304, mix(STONE, LINE, .6))); o.append(circ(c, c, 302, WHITE, LINE, 1.5)); o.append(circ(c, c, 290, "none", STONE, 1.5))
    for i in range(10):
        a = 360 * i / 10
        o.append(f'<g transform="translate(400 400) rotate({F(a)})">{circ(0, -232, 44, PLASTER, LINE, 1.6)}{circ(0, -232, 31, WHITE, EMERALD, 2)}<path d="M-58 -254V-208M58 -254V-208M65 -254V-236" stroke="{LINE}" stroke-width="3.4" stroke-linecap="round"/>{circ(47, -180, 15, WHITE, EMERALD, 2)}{circ(47, -180, 9, "#A9CDC2")}</g>')
    o.append(circ(c, c, 86, WHITE, EMERALD, 3)); o.append(circ(c, c, 74, "none", EMERALD, 1.5)); o.append(rosette(c, c, 70, 16, 1.6, "#7FB3A6"))
    rnd = random.Random(4); d = ""
    for _ in range(190):
        a, r = rnd.uniform(0, 2*pi), 50 * math.sqrt(rnd.random()); b = rnd.uniform(0, pi); x, y = c + cos(a)*r, c + sin(a)*r; d += f"M{F(x)} {F(y)}l{F(cos(b)*8)} {F(sin(b)*8)}"
    o.append(circ(c, c, 55, PLASTER)); o.append(path(d, stroke=mix(LINE, EMERALD, .3), w=2.4, extra='stroke-linecap="round"'))
    for a in (45, 225):  # bread
        x, y = c + cos(rad(a))*135, c + sin(rad(a))*135; o += [circ(x, y, 37, SHADE, LINE, 2), circ(x, y, 23, mix(STONE, WHITE, .3), LINE, 1.4)]
        o.append("".join(circ(x+cos(2*pi*k/8)*13, y+sin(2*pi*k/8)*13, 2, LINE) for k in range(8)))
    for a in (135, 315):  # teapots
        x, y = c + cos(rad(a))*132, c + sin(rad(a))*132; o.append(f'<g transform="translate({F(x)} {F(y)}) rotate({a})"><path d="M26 -9L56 -4V4L26 9Z" fill="{WHITE}" stroke="{EMERALD}" stroke-width="2"/><path d="M-26 -10C-52 -18 -52 18 -26 10" fill="none" stroke="{EMERALD}" stroke-width="6"/>{circ(0, 0, 31, WHITE, EMERALD, 2.4)}{circ(0, 0, 15, EMERALD)}{circ(0, 0, 5, WHITE)}</g>')
    save("table", 800, 800, o)

# ---------- food: osh on a lagan ----------
def food():
    c = 400; o = [f'<rect width="800" height="800" fill="{SKY}"/>', circ(c+6, c+12, 366, mix(STONE, LINE, .5)), circ(c, c, 364, WHITE, LINE, 2), circ(c, c, 348, EMERALD), circ(c, c, 336, WHITE), circ(c, c, 322, "none", EMERALD, 2)]
    for i in range(24):
        a = 360*i/24; o.append(f'<g transform="translate(400 400) rotate({F(a)})"><path d="M0 -316Q26 -292 0 -258Q-26 -292 0 -316Z" fill="{EMERALD if i%2 else "#7FB3A6"}"/><path d="M0 -306V-268" stroke="{WHITE}" stroke-width="2.5"/>{circ(0, -246, 4, EMERALD)}</g>')
    o += [circ(c, c, 234, "none", EMERALD, 3), circ(c, c, 226, "none", "#7FB3A6", 1.5)]
    rnd = random.Random(12); pts = [(c + cos(a)*(198+6*sin(5*a)+4*sin(9*a)), c + sin(a)*(198+6*sin(5*a)+4*sin(9*a))) for a in [2*pi*i/60 for i in range(60)]]
    o.append(path(P(pts), PLASTER, LINE, 2))
    for col, n, L, w in ((STONE, 420, 11, 3.4), (LINE, 300, 11, 2), (WHITE, 380, 11, 3.6)):
        d = ""
        for _ in range(n):
            a, r = rnd.uniform(0, 2*pi), 186*math.sqrt(rnd.random()); b = rnd.uniform(0, pi); d += f"M{F(c+cos(a)*r)} {F(c+sin(a)*r)}l{F(cos(b)*L)} {F(sin(b)*L)}"
        o.append(path(d, stroke=col, w=w, extra='stroke-linecap="round"'))
    d = ""
    for _ in range(85):  # carrot strips, kept in the drawing's own greens
        a, r = rnd.uniform(0, 2*pi), 165*math.sqrt(rnd.random()); b = rnd.uniform(0, 2*pi); d += f"M{F(c+cos(a)*r)} {F(c+sin(a)*r)}q{F(cos(b)*14)} {F(sin(b)*14)} {F(cos(b+.4)*30)} {F(sin(b+.4)*30)}"
    o.append(path(d, stroke="#7FB3A6", w=5, extra='stroke-linecap="round"'))
    for i in range(9):  # meat
        a = 2*pi*i/9 + .3; r = 62 if i % 3 else 22; x, y = c+cos(a)*r, c+sin(a)*r; o.append(f'<rect x="{F(x-24)}" y="{F(y-19)}" width="48" height="38" rx="11" fill="{[EMERALD, mix(NIGHT, EMERALD, .6), "#2A7F71"][i%3]}" stroke="{NIGHT}" stroke-width="1.5" transform="rotate({F(i*47)} {F(x)} {F(y)})"/>')
    x, y = c + 96, c - 88; o += [circ(x, y, 34, WHITE, LINE, 2), path(f"M{F(x)} {F(y-34)}" + "".join(f"M{F(x)} {F(y)}L{F(x+cos(2*pi*k/9)*31)} {F(y+sin(2*pi*k/9)*31)}" for k in range(9)), stroke=LINE, w=2), circ(x, y, 6, STONE)]
    save("food", 800, 800, o)

if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    for fn in (facade, garden, entrance, hall, dome, table, food): fn()

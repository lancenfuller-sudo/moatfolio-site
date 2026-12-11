#!/usr/bin/env python3
"""One-time converter: dark Moatfolio beta theme -> light, beginner-friendly theme.
Maps every color literal in the beta CSS and JS to a light-theme equivalent (warm off-white background,
white cards, navy #0B1620 text, #0099D6 accent). Run once; the git history keeps the dark original."""
import re, sys, colorsys, pathlib
NAVY = (11, 22, 32); BG = (247, 244, 238); CARD = (255, 255, 255)
def lerp(a, b, t): return tuple(round(a[i] + (b[i] - a[i]) * t) for i in range(3))
def fx(r, g, b, a=1.0, shadow=False):
    h, l, s = colorsys.rgb_to_hls(r / 255, g / 255, b / 255)
    if shadow and l < 0.15: return NAVY, a * 0.22
    hue = h * 360
    if s >= 0.18:
        # brand blues stay; small bright gain blue gets darker for contrast on white
        if 185 <= hue <= 210 and 0.30 <= l <= 0.48: return (r, g, b), a
        if 185 <= hue <= 210 and 0.48 < l <= 0.6: return (0, 119, 179), a   # #0077B3
        if l > 0.55: nl = max(0.24, 1 - l)
        elif l < 0.25: nl = min(0.97, 1 - l * 0.6)
        else: nl = l
        if hue < 20 or hue > 340: nl = min(nl, 0.45) if l > 0.4 else nl   # reds readable
        rr, gg, bb = colorsys.hls_to_rgb(h, nl, min(s, 0.9))
        return (round(rr * 255), round(gg * 255), round(bb * 255)), a
    # grays
    if a < 0.999:   # overlays: white tints -> navy tints, black tints -> navy faint
        return NAVY, (a if l > 0.5 else a * 0.3)
    if l < 0.035: return BG, a
    if l < 0.10: return CARD, a
    if l < 0.14: return (232, 228, 220), a
    if l < 0.22: return (214, 209, 199), a
    t = 1 - l          # 0 = white text ... 
    t = t ** 1.6
    return lerp(NAVY, BG, t), a
def fmt(c, a):
    if a >= 0.999: return '#%02X%02X%02X' % c
    return 'rgba(%d,%d,%d,%s)' % (c[0], c[1], c[2], ('%.3f' % a).rstrip('0').rstrip('.'))
HEX = re.compile(r'#([0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3})\b')
RGB = re.compile(r'rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*([\d.]+)\s*)?\)')
def conv_val(v, shadow=False):
    def hx(m):
        s = m.group(1)
        if len(s) == 3: s = ''.join(c * 2 for c in s)
        r, g, b = int(s[0:2], 16), int(s[2:4], 16), int(s[4:6], 16); a = int(s[6:8], 16) / 255 if len(s) == 8 else 1
        return fmt(*fx(r, g, b, a, shadow))
    def rg(m):
        a = float(m.group(4)) if m.group(4) else 1
        return fmt(*fx(int(m.group(1)), int(m.group(2)), int(m.group(3)), a, shadow))
    return RGB.sub(rg, HEX.sub(hx, v))
def conv_css(txt):
    def decl(m):
        prop, val = m.group(1), m.group(2)
        if 'url(' in val: return m.group(0)
        return prop + ':' + conv_val(val, shadow=('shadow' in prop or prop == 'filter'))
    return re.sub(r'(--[\w-]+|[a-z-]+)\s*:\s*([^;{}]+)', decl, txt)
def conv_js(txt):
    txt = re.sub(r"(['\"])(#(?:[0-9a-fA-F]{6}|[0-9a-fA-F]{3}))\1", lambda m: m.group(1) + conv_val(m.group(2)) + m.group(1), txt)
    return RGB.sub(lambda m: conv_val(m.group(0)), txt)
if __name__ == '__main__':
    root = pathlib.Path(sys.argv[1])
    for f in ['styles.css', 'styles2.css', 'calm.css', 'squire.css']:
        p = root / f; p.write_text(conv_css(p.read_text()))
    for p in root.glob('*.js'):
        if p.name in ('squire-data.js', 'i18n.js', 'i18n2.js', 'brand.js', 'data-lab.js', 'data-lib.js', 'data-owl.js'): continue
        p.write_text(conv_js(p.read_text()))

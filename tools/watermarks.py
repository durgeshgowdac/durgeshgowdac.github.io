"""Film the watermark doodles in action, from the site's own stylesheet.

    watermarks.py                 (needs .build/wm.json, written by build.sh from watermarks_dump.tsx)

For every doodle this writes, under art/watermarks/:
    <id>.svg                      the doodle at rest, baked into one self-contained SVG (the ink of the Nature theme)
    <id>-dark.svg                 the same in the Space theme's ink
    frames/<id>-<n>-<state>.png   one frame per stage of its action, 2x, transparent (the filmstrips in watermarks.md)
    cursors/torch.svg, lens.svg   the two cursors that replace the pointer
    strips/<id>.png               the frames of one doodle side by side, with their names under them (what the docs embed)
and tools/.build/wm-frames.json  (what the build wrote, for build_art.py).

How a state is reached is the same as on the page: the engine toggles a class (is-on, is-burst, is-caught, is-peek, is-snip,
is-dead, is-poison, is-charging) or the pointer hovers the doodle. One-off animations (is-burst, is-charging) are paused at fixed
times, so a frame always shows the same moment of the animation. A frame that comes out identical to the one before it is reported:
it means the stylesheet no longer reacts to that class.
"""
import hashlib, json, os, re, sys
from playwright.sync_api import sync_playwright

HERE = os.path.dirname(os.path.abspath(__file__)); REPO = os.path.abspath(os.path.join(HERE, '..'))
BUILD = os.path.join(HERE, '.build'); OUT = os.path.join(REPO, 'art', 'watermarks')

# stage → what the engine does to the doodle.  (label, classes, hover?, animation time in ms or None, css vars)
REST = ('at rest', [], False, None, {})
ON = ('on', ['is-on'], False, None, {})
HID = ('hidden', ['wm--hid'], False, None, {})              # the doodle before its trigger fires: .wm--hid (hover / word / chain / konami kinds)
ON_H = ('revealed', ['wm--hid', 'is-on'], False, None, {})
BURST = lambda *ts: [(f'{t / 1000:g} s', ['is-burst'], False, t, {}) for t in ts]
FRAMES = {
    'stamp':      [REST, ('thump', ['is-on'], False, None, {})],
    'teapot':     [HID, ON_H], 'semicolon': [HID, ON_H], 'duck': [REST, ('glasses on', ['is-on'], False, None, {})],
    'sticky':     [REST, ('hover', [], True, None, {})],
    'cup':        [HID, ('“milk”', ['wm--hid', 'is-on'], False, None, {})],
    'pizza':      [REST] + [(f'{t / 1000:g} s', ['is-charging'], False, t, {}) for t in (400, 1800, 3200, 4200)],
    'feynman':    [HID, ('drawn', ['wm--hid', 'is-on'], False, None, {})],
    'footprints': [HID, ('“mischief”', ['wm--hid', 'is-on'], False, None, {})],
    'walkman':    [REST, ('“play”', ['is-on'], False, None, {})],
    'gameboy':    [HID, ('Konami', ['wm--hid', 'is-on'], False, None, {})],
    'paw':        [REST, ('clicked', ['is-on'], False, None, {})],
    'bug':        [('at rest / hover', [], False, None, {}), ('caught', ['is-on', 'is-caught'], False, None, {})],   # hidden at rest, its outline fades in under the pointer (a pure :hover the filmer cannot park on)
    'box':        [REST, ('peek', ['is-peek'], False, None, {}), ('alive', ['is-snip'], False, None, {}), ('dead', ['is-snip', 'is-dead'], False, None, {}), ('dead, poison', ['is-snip', 'is-dead', 'is-poison'], False, None, {})],
    'coconut':    [REST] + BURST(200, 600, 1100, 1700),
    'firenation': [REST] + BURST(500, 1500, 2600, 3400),      # burst lengths are the placements' `ms` in presets.ts
    'earthkingdom': [REST] + BURST(400, 1200, 2400, 3800),
    'airnomads':  [REST] + BURST(300, 900, 1800, 3000),
    'watertribe': [REST] + BURST(300, 800, 1600, 2800),
    'glider':     [REST] + BURST(700, 1700, 2800, 4000, 5000),
    'keyc':       [REST] + BURST(150, 700, 2300), 'keyv': [REST] + BURST(150, 700, 2300),
    'bill':       [('in the dark', [], False, None, {'--lit': '0'}), ('torch on it', ['wm--lit'], False, None, {'--lit': '1'})],
    'question':   [('in the dark', [], False, None, {'--lit': '0'}), ('torch on it', ['wm--lit'], False, None, {'--lit': '1'})],
}
SHOWN = 190
STAGE = """<!doctype html><meta charset=utf8><style>{css}{fonts}
html,body{{margin:0;background:transparent}} body{{padding:210px 120px 80px;width:max-content}}
#s .wm{{position:relative!important;top:0!important;left:auto!important;right:auto!important;width:{w}px!important;--wm-w:{w}px;opacity:1!important;transform:none!important;margin:0;pointer-events:auto!important}}
#s .wm-cap{{white-space:pre}}
</style><body data-theme="{theme}"><div id=s class="wm-host"><span class="wm wm--l wm-{id}" data-id="{id}"{extra}>{svg}{cap}</span></div>"""

def inline_css(path):
    src = open(path).read(); base = os.path.dirname(path)
    return re.sub(r"@import\s+'([^']+)';", lambda m: inline_css(os.path.join(base, m.group(1))), src)

def main():
    wm = json.load(open(os.path.join(BUILD, 'wm.json')))
    FILE = json.load(open(os.path.join(HERE, 'watermarks.json'), encoding='utf-8')).get('files', {})   # a few doodles are filed under a readable name (fire-nation.svg), not their code id
    fn = lambda i: FILE.get(i, i)
    labels = {}
    for lst in wm['sections'].values():
        for it in lst:
            if it.get('label') and it['id'] not in labels: labels[it['id']] = it['label']
    css = inline_css(os.path.join(REPO, 'app', 'globals.css')) + '\n' + inline_css(os.path.join(REPO, 'app', 'styles', 'watermarks.css'))
    sys.path.insert(0, HERE)
    bake = re.search(r'BAKE_JS = r"""(.*?)"""', open(os.path.join(HERE, 'render.py')).read(), re.S).group(1)
    for d in ('frames', 'strips', 'cursors'): os.makedirs(os.path.join(OUT, d), exist_ok=True)
    report, written = [], {}
    with sync_playwright() as p:
        b = p.chromium.launch(); ctx = b.new_context(viewport={'width': 1600, 'height': 900}, device_scale_factor=2); pg = ctx.new_page()
        def load(i, theme, classes=(), vars_=None, w=SHOWN):
            cap = f'<span class="wm-cap">{labels[i]}</span>' if i in labels and i not in ('konami',) else ''
            if i == 'konami': cap = f'<span class="wm-cap">{labels[i]}</span>'
            style = ' style="' + ''.join(f'{k}:{v};' for k, v in (vars_ or {}).items()) + '"' if vars_ else ''
            pg.mouse.move(1, 1)                                  # the pointer stays where it was between pages, so park it out of the way
            pg.set_content(STAGE.format(css=css, fonts='', theme=theme, id=i, svg=wm['marks'][i], cap=cap, w=w, extra=style))
            pg.evaluate("() => { const s = document.createElement('style'); s.textContent = '*{transition:none!important}'; document.head.appendChild(s) }")
            for c in classes: pg.evaluate("([c]) => document.querySelector('#s .wm').classList.add(c)", [c])
        for i in wm['marks']:
            frames = FRAMES.get(i, [REST]); strip = []
            for theme in ('light', 'dark'):
                load(i, theme, vars_={'--lit': '1'} if i in ('bill', 'question') else None)
                pg.evaluate("() => document.querySelectorAll('#s .wm-cap').forEach(c => c.remove())")
                svg = pg.evaluate("(js) => { const s = document.querySelector('#s .wm-svg'); eval(js)(s); s.setAttribute('xmlns', 'http://www.w3.org/2000/svg'); s.removeAttribute('class'); s.setAttribute('width', '256'); s.setAttribute('height', '256'); return s.outerHTML }", bake)
                open(os.path.join(OUT, f'{fn(i)}{"" if theme == "light" else "-dark"}.svg'), 'w').write(svg)
            last = None
            for n, (label, classes, hover, t, vars_) in enumerate(frames):
                load(i, 'light', classes, vars_)
                el = pg.locator('#s .wm')
                if hover: el.hover()
                if t is not None:
                    pg.evaluate("(t) => document.getAnimations({subtree: true}).forEach(a => { a.pause(); a.currentTime = t })", t)
                pg.wait_for_timeout(60)
                path = os.path.join(OUT, 'frames', f'{fn(i)}-{n}.png'); box = pg.locator('body').screenshot(path=path, omit_background=True)
                h = hashlib.md5(box).hexdigest()
                if h == last: report.append(f'{i}: frame {n} ({label}) is identical to the one before it')
                last = h; strip.append((label, path))
            written[i] = [{'label': l, 'file': os.path.relpath(pth, REPO)} for l, pth in strip]
        # one filmstrip per doodle: its frames side by side, each named
        from PIL import Image, ImageDraw, ImageFont
        try: font = ImageFont.truetype(os.path.join(REPO, 'app', 'fonts', 'dm-mono-latin-400-normal.woff2'), 22)
        except Exception: font = ImageFont.load_default()
        for i, fr in written.items():
            ims = [Image.open(os.path.join(REPO, f['file'])).convert('RGBA') for f in fr]
            boxes = [b for b in (im.getchannel('A').point(lambda a: 255 if a > 8 else 0).getbbox() for im in ims) if b]
            if boxes:                                          # one crop for the whole strip, so the frames stay registered with each other
                cx = (min(b[0] for b in boxes) - 16, min(b[1] for b in boxes) - 16, max(b[2] for b in boxes) + 16, max(b[3] for b in boxes) + 16)
                ims = [im.crop(cx) for im in ims]
            w = max(im.width for im in ims); h = max(im.height for im in ims)
            sheet = Image.new('RGBA', (w * len(ims), h + 40), (0, 0, 0, 0)); d = ImageDraw.Draw(sheet)
            for n, (im, f) in enumerate(zip(ims, fr)):
                sheet.paste(im, (n * w + (w - im.width) // 2, 0), im)
                tw = d.textlength(f['label'], font=font); d.text((n * w + (w - tw) / 2, h + 6), f['label'], fill=(110, 120, 110, 255), font=font)
            sheet.thumbnail((1500, 460)); sheet.save(os.path.join(OUT, 'strips', f'{fn(i)}.png'))
        # cursors
        for k in ('torch', 'lens'):
            pg.set_content(f'<body style="margin:0"><div id=c style="width:96px;height:96px">{wm[k]}</div>')
            svg = pg.evaluate("(js) => { const f = eval(js); const s = document.querySelector('#c svg'); s.setAttribute('width','96'); s.setAttribute('height','96'); f(s); s.setAttribute('xmlns', 'http://www.w3.org/2000/svg'); return s.outerHTML }", bake)
            open(os.path.join(OUT, 'cursors', f'{k}.svg'), 'w').write(svg)
        b.close()
    json.dump(written, open(os.path.join(BUILD, 'wm-frames.json'), 'w'), indent=1)
    print(f'watermarks: {len(written)} doodles, {sum(len(v) for v in written.values())} frames')
    for r in report: print('  note:', r)

if __name__ == '__main__': main()

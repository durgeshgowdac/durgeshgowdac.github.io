"""Turn every scene (and cutaway) into ONE self-contained, looping, animated SVG: art/animated/<id>-<theme>.svg

    animate.py [--only id1,id2] [--check]

Why SVG: the scenes already move on SMIL clocks and CSS keyframes, so nothing needs filming. The real DOM of each scene is
loaded in Chromium with the site's own stylesheet, then written out as an SVG whose <foreignObject> holds that DOM, with:
  * only the CSS the scene actually uses (rules that match nothing are dropped; @keyframes kept if referenced),
  * width/height media queries resolved once, the way the still PNGs are (so the picture never reflows with the page it sits in),
    prefers-reduced-motion rules kept (they stop the CSS-driven parts; the SMIL clocks cannot be paused from CSS, so the stills in art/scenes/ remain the reduced-motion version),
  * the DM Mono / DM Serif Display faces embedded as data: URIs (an <img> SVG cannot fetch fonts),
  * the other world's hidden bubbles removed.
It plays anywhere an <img> does (GitHub READMEs included) and needs no script. Reads .build/art-live.json (build.sh writes it
from registry.tsx with tools/live.ts in place of the reduced-motion stand-in).
--check also loads each result as an <img> and verifies it is moving (two screenshots a moment apart must differ).
"""
import base64, json, os, re, sys
from playwright.sync_api import sync_playwright

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(HERE, '..'))
BUILD = os.path.join(HERE, '.build')
OUT = os.path.join(REPO, 'art', 'animated')
CHECK = '--check' in sys.argv
ONLY = None
for i, a in enumerate(sys.argv):
    if a == '--only': ONLY = set(sys.argv[i + 1].split(','))

def inline_css(path):
    src = open(path).read(); base = os.path.dirname(path)
    return re.sub(r"@import\s+'([^']+)';", lambda m: inline_css(os.path.join(base, m.group(1))), src)

CSS = inline_css(os.path.join(REPO, 'app', 'globals.css')) + '\n' + inline_css(os.path.join(REPO, 'app', 'styles', 'element-marks.css'))
FONT_FILES = {  # family -> [(weight, style, file)]
    'DM Mono': [(300, 'normal', 'dm-mono-latin-300-normal'), (300, 'italic', 'dm-mono-latin-300-italic'), (400, 'normal', 'dm-mono-latin-400-normal'), (500, 'normal', 'dm-mono-latin-500-normal')],
    'DM Serif Display': [(400, 'normal', 'dm-serif-display-latin-400-normal'), (400, 'italic', 'dm-serif-display-latin-400-italic')],
}
PAGE_FONTS = ''
for fam, files in FONT_FILES.items():
    for w, st, f in files:
        p = os.path.join(REPO, 'app', 'fonts', f + '.woff2')
        if os.path.exists(p): PAGE_FONTS += f"@font-face{{font-family:'{fam}';font-weight:{w};font-style:{st};src:url('file://{p}') format('woff2')}}\n"

data = json.load(open(os.path.join(BUILD, 'art-live.json')))

# ── in-page: prune the stylesheet to what the scene uses, flatten media queries, report fonts, drop the other world ──
EXTRACT_JS = r"""
() => {
  const root = document.querySelector('#stage').firstElementChild;
  // the other world's bubbles (hidden by CSS for this theme) are dead weight
  [...root.querySelectorAll('*')].forEach(el => {
    const c = el.getAttribute && el.getAttribute('class') || '';
    if (/(^|\s)(bub-)?(space|nature)\b|bub-(space|nature)/.test(c) && getComputedStyle(el).display === 'none') el.remove();
  });
  const ROOTISH = /^(html|body|:root)?(\[data-theme[^\]]*\])?$/;
  const KEEP_PROPS = /^(--|font|line-height|letter-spacing|color$|-webkit-font-smoothing|-moz-osx-font-smoothing|text-rendering)/;
  const STATE = /:(hover|focus|active|visited|focus-visible|focus-within|target|disabled|checked|link|any-link|placeholder-shown)\b/g;
  const matches = (sel) => {
    try {
      let s = sel.replace(/::?[a-zA-Z-]+(\((?:[^()]|\([^()]*\))*\))?/g, m => /^:(not|is|where|has|nth|first|last|only)/.test(m) ? m : '').replace(STATE, '');
      s = s.trim().replace(/([>+~\s,(])$/, '$1*') || '*'; if (/^[>+~]/.test(s)) s = '*' + s;
      return !!document.querySelector(s);
    } catch (e) { return true; }
  };
  const rewrite = (p) => p.replace(/(?<![\w.#-])(html|body)(?![\w-])/g, '.art-root').replace(/:root/g, '.art-root');
  const used = [];
  const walk = (rules, out) => {
    for (const r of rules) {
      const t = r.constructor.name;
      if (t === 'CSSStyleRule') {
        const parts = r.selectorText.split(/,(?![^(]*\))/).map(s => s.trim());
        const rootParts = parts.filter(p => ROOTISH.test(p) && p !== '');
        const genParts = parts.filter(p => !(ROOTISH.test(p) && p !== '') && matches(p));
        if (rootParts.length) {
          const decl = [...r.style].filter(k => KEEP_PROPS.test(k)).map(k => `${k}:${r.style.getPropertyValue(k)}`).join(';');
          if (decl) out.push(rootParts.map(rewrite).map(p => p === '' ? '.art-root' : p).join(',') + `{${decl}}`);
        }
        if (genParts.length) out.push(genParts.map(rewrite).join(',') + `{${r.style.cssText}}`);
      } else if (t === 'CSSMediaRule') {
        const cond = r.conditionText || r.media.mediaText;
        if (/print|screen and \(?-/.test(cond) && !/prefers-/.test(cond)) continue;
        const inner = []; walk(r.cssRules, inner); if (!inner.length) continue;
        if (/prefers-/.test(cond)) out.push(`@media ${cond}{${inner.join('\n')}}`);        // stays live
        else if (matchMedia(cond).matches) out.push(...inner);                              // resolved once, as in the PNG
      } else if (t === 'CSSKeyframesRule') { used.push([r.name, r.cssText]); }
      else if (t === 'CSSSupportsRule') { walk(r.cssRules, out); }
    }
  };
  const out = [];
  for (const sh of document.styleSheets) { try { walk(sh.cssRules, out); } catch (e) {} }
  const body = out.join('\n');
  const kf = used.filter(([n]) => new RegExp('(^|[\\s:,;])' + n.replace(/[-]/g, '\\-') + '(?![\\w-])').test(body)).map(([, c]) => c);
  // fonts actually drawn
  const fonts = new Set();
  root.querySelectorAll('text, tspan, div, span, p, a, button').forEach(el => {
    if (!(el.textContent || '').trim() && !/^text|tspan$/i.test(el.tagName)) return;
    const cs = getComputedStyle(el); fonts.add(JSON.stringify([cs.fontFamily.split(',')[0].replace(/["']/g, '').trim(), cs.fontWeight, cs.fontStyle]));
  });
  const box = root.getBoundingClientRect();
  return { css: body + '\n' + kf.join('\n'), fonts: [...fonts].map(f => JSON.parse(f)), xml: new XMLSerializer().serializeToString(root), w: Math.round(box.width), h: Math.round(box.height) };
}
"""

def font_faces(used):
    out, seen = '', set()
    for fam, wt, st in used:
        if fam not in FONT_FILES: continue
        w = int(wt) if str(wt).isdigit() else 400
        cands = [c for c in FONT_FILES[fam] if c[1] == (st if st in ('italic', 'normal') else 'normal')] or FONT_FILES[fam]
        cw, cs, f = min(cands, key=lambda c: abs(c[0] - w))
        if (fam, cw, cs) in seen: continue
        seen.add((fam, cw, cs))
        b = base64.b64encode(open(os.path.join(REPO, 'app', 'fonts', f + '.woff2'), 'rb').read()).decode()
        out += f"@font-face{{font-family:'{fam}';font-weight:{cw};font-style:{cs};src:url(data:font/woff2;base64,{b}) format('woff2')}}\n"
    return out

def minify(css):
    css = re.sub(r'/\*.*?\*/', '', css, flags=re.S)
    return re.sub(r'\s*([{};,>])\s*', r'\1', re.sub(r'\s+', ' ', css)).replace(';}', '}')

def assemble(title, theme, w, h, css, fonts, xml, page_bg):
    bg = 'background:var(--bg);' if page_bg else ''
    return ('<?xml version="1.0" encoding="UTF-8"?>\n'
            f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}" role="img" aria-label="{title}">'
            f'<title>{title}</title><style><![CDATA[{fonts}{css}]]></style>'
            f'<foreignObject x="0" y="0" width="{w}" height="{h}">'
            f'<div xmlns="http://www.w3.org/1999/xhtml" class="art-root" data-theme="{theme}" style="width:{w}px;height:{h}px;overflow:hidden;position:relative;margin:0;{bg}">{xml}</div>'
            '</foreignObject></svg>\n')

def stage_html(theme, w, inner, page_bg):
    return (f'<!doctype html><html data-theme="{theme}"><head><meta charset="utf-8"><style>{PAGE_FONTS}{CSS}\n'
            f'.card-art{{margin:0!important}} body{{margin:0;overflow:visible}} #stage{{width:{w}px;{"background:var(--bg);" if page_bg else ""}}}</style></head>'
            f'<body><div id="stage">{inner}</div></body></html>')

jobs = []
for r in data['renders']:
    jobs.append(dict(id=r['id'], theme=r['theme'], w=r['w'], h=r['h'], page_bg=r['bg'] == 'page', inner=r['svg'], vw=max(r['w'], 900), vh=max(r['h'], 700)))
for c in data['cutaways']:   # a cutaway is a bare drawing: give it the frame and paper the still SVG has
    still = os.path.join(REPO, 'art', 'scenes', f"{c['id']}-{c['theme']}.svg")
    if not os.path.exists(still): continue
    head = open(still).read()
    vb = re.search(r'viewBox="([^"]+)"', head).group(1); sw = int(re.search(r'width="(\d+)"', head).group(1)); sh = int(re.search(r'height="(\d+)"', head).group(1))
    vx, vy, vw, vh = map(float, vb.split())
    paper = re.search(r'<rect[^>]*fill="(#[0-9a-fA-F]+)"', head)
    rect = f'<rect x="{vx}" y="{vy}" width="{vw}" height="{vh}" rx="{min(vw, vh) * 0.03:.1f}" fill="{paper.group(1)}"/>' if paper else ''
    inner = (f'<div class="cut-art" style="width:{sw}px;height:{sh}px"><svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}" width="{sw}" height="{sh}" '
             f'style="color:var(--sc-line);overflow:visible;display:block">{rect}{c["svg"]}</svg></div>')
    jobs.append(dict(id=c['id'], theme=c['theme'], w=sw, h=sh, page_bg=False, inner=inner, vw=max(sw, 900), vh=max(sh, 700)))

os.makedirs(OUT, exist_ok=True)
titles = {s['id']: s['title'] for s in data['scenes']} | {c['id']: c['title'] for c in data['cutaways']}
made = []
with sync_playwright() as p:
    br = p.chromium.launch()
    for j in jobs:
        if ONLY and j['id'] not in ONLY: continue
        tmp = os.path.join(BUILD, f"anim-{j['id']}-{j['theme']}.html")
        open(tmp, 'w').write(stage_html(j['theme'], j['w'], j['inner'], j['page_bg']))
        ctx = br.new_context(viewport={'width': j['vw'], 'height': j['vh']}, reduced_motion='no-preference')
        pg = ctx.new_page(); pg.goto('file://' + tmp); pg.wait_for_timeout(300)
        res = pg.evaluate(EXTRACT_JS); ctx.close(); os.remove(tmp)
        xml = re.sub(r'^(<\w+) xmlns="http://www.w3.org/1999/xhtml"', r'\1', res['xml'], count=1)
        svg = assemble(titles.get(j['id'], j['id']).replace('&', '&amp;') + f", {'Nature' if j['theme'] == 'light' else 'Space'} mode (animated)",
                       j['theme'], res['w'] or j['w'], res['h'] or j['h'], minify(res['css']), font_faces(res['fonts']), xml, j['page_bg'])
        path = os.path.join(OUT, f"{j['id']}-{j['theme']}.svg"); open(path, 'w').write(svg)
        made.append((path, res['w'], res['h'])); print(f"animated {j['id'] + '-' + j['theme']:34s} {res['w']}x{res['h']}  {len(svg) // 1024} KB")
    if CHECK:
        bad = 0
        for path, w, h in made:
            ctx = br.new_context(viewport={'width': w, 'height': h}, reduced_motion='no-preference'); pg = ctx.new_page()
            host = os.path.join(BUILD, 'check.html'); open(host, 'w').write(f'<html><body style="margin:0;background:#888"><img src="file://{path}" width="{w}" height="{h}" style="display:block"></body></html>')
            pg.goto('file://' + host)
            pg.wait_for_timeout(500); a = pg.screenshot(); pg.wait_for_timeout(1700); b = pg.screenshot(); ctx.close()
            moving = a != b; bad += (not moving); print(('moves  ' if moving else 'STILL  ') + os.path.basename(path))
        print('check:', 'all moving' if not bad else f'{bad} did not move')
    br.close()

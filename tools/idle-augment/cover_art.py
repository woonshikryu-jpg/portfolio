"""표지 그림: 전사가 고른 증강체(검기)로 보스를 베는 장면. 이미 있는 게임 그림을 합쳐 img2d/cover.webp(투명)로 저장한다.
카드 3장은 규칙대로 같은 등급(전설), 서로 다른 종류: 혹한의 창(속성), 검기(무기, 고른 카드), 용병 대장(동료). 숫자 225 = 검기 150 × 후반 강화 1.5"""
import io, os
from PIL import Image
from playwright.sync_api import sync_playwright
W = os.path.abspath('../../idle-augment/img2d/web')
def moon(x, y, s, a, o=1):   # 초승달 모양 검기
    return f'<g transform="translate({x} {y}) rotate({a}) scale({s})" opacity="{o}"><path d="M-40 -150C70 -120 120 -50 120 0S70 120 -40 150C20 95 45 45 45 0S20 -95 -40 -150Z" fill="#3fa8ff" filter="url(#g2)" opacity=".9"/><path d="M-40 -150C70 -120 120 -50 120 0S70 120 -40 150C20 95 45 45 45 0S20 -95 -40 -150Z" fill="url(#m)"/><path d="M-10 -128C72 -98 106 -45 106 0S72 98 -10 128C62 88 84 42 84 0S62 -88 -10 -128Z" fill="#fff"/></g>'
def card(x, y, r, ic, t, n, on=0):
    w, h = (250, 330) if on else (206, 274)
    return f'<div class="c{" on" if on else ""}" style="left:{x}px;top:{y}px;width:{w}px;height:{h}px;transform:rotate({r}deg)"><small>전설 {t}</small><img src="file://{W}/{ic}.webp"><b>{n}</b></div>'
num = lambda x, y, s, r=0: f'<b class="n" style="left:{x}px;top:{y}px;font-size:{s}px;transform:rotate({r}deg)">225</b>'
H = f'''<!doctype html><meta charset="utf-8"><style>
@font-face{{font-family:P;src:url(file://{os.path.abspath("../../assets/fonts")}/PretendardVariable.woff2);font-weight:100 900}}
*{{margin:0;box-sizing:border-box}}body{{width:1320px;height:1000px;position:relative;font-family:P,Pretendard,"Noto Sans CJK KR",sans-serif;overflow:hidden}}
.i{{position:absolute}}svg{{position:absolute;inset:0}}
.c{{position:absolute;border-radius:20px;background:linear-gradient(180deg,#1d2947,#121a30);border:4px solid #46557e;color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;box-shadow:0 14px 30px rgba(10,20,60,.4)}}
.c small{{font-size:21px;font-weight:700;color:#ffc65a}}.c img{{width:116px;height:116px;object-fit:contain}}.c b{{font-size:29px;font-weight:800}}
.c.on{{border:6px solid #ffd34d;box-shadow:0 0 0 5px rgba(255,211,77,.3),0 0 60px 12px rgba(255,214,90,.75);background:linear-gradient(180deg,#2b4483,#172447)}}.c.on img{{width:156px;height:156px}}.c.on small{{font-size:25px}}.c.on b{{font-size:38px}}
.n{{position:absolute;font-weight:900;color:#ffe15a;letter-spacing:-.03em;-webkit-text-stroke:14px #2a1606;paint-order:stroke fill;text-shadow:0 6px 0 rgba(42,22,6,.55)}}
</style>
<svg width="1320" height="1000"><defs><filter id="g2" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="16"/></filter><linearGradient id="m" x1="0" x2="1"><stop offset="0" stop-color="#5cc0ff" stop-opacity=".25"/><stop offset=".6" stop-color="#8fdcff"/><stop offset="1" stop-color="#e9fbff"/></linearGradient><radialGradient id="sh"><stop offset="0" stop-color="#0b1a4a" stop-opacity=".5"/><stop offset="1" stop-color="#0b1a4a" stop-opacity="0"/></radialGradient></defs>
<ellipse cx="240" cy="940" rx="200" ry="34" fill="url(#sh)"/><ellipse cx="1000" cy="940" rx="300" ry="44" fill="url(#sh)"/></svg>
<img class="i" src="file://{W}/boss_ember_lord.webp" style="left:700px;top:330px;width:610px">
{card(66, 110, -12, 'icon_frost_spear', '속성', '혹한의 창')}{card(508, 110, 12, 'icon_merc', '동료', '용병 대장')}{card(265, 56, 0, 'icon_slash_wave', '무기', '검기', 1)}
<svg width="1320" height="1000"><defs></defs>{moon(478, 640, .82, -4, .8)}{moon(620, 640, 1.08, 0, .92)}{moon(790, 640, 1.36, 3)}</svg>
<img class="i" src="file://{W}/hero.webp" style="left:20px;top:500px;width:430px">
{num(1010, 232, 128, -5)}{num(1110, 610, 96, 5)}{num(850, 770, 84, -4)}'''
open('/tmp/cover.html', 'w').write(H)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome'); g = b.new_page(viewport={'width': 1320, 'height': 1000}); g.goto('file:///tmp/cover.html'); g.evaluate('document.fonts.ready'); g.wait_for_timeout(500)
    Image.open(io.BytesIO(g.screenshot(omit_background=True))).save('../../idle-augment/img2d/cover.webp', quality=90, method=6); b.close()

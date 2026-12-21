"""표지 아래 "세 가지 가치" 그림 3장(사용자 2026-12-22: 이미지를 이해하기 힘들다 → 큰 장면, 큰 이름표, 비교).
v1 고르기 전과 고른 뒤, v2 같은 궁수의 화염, 냉기, 번개 전투, v3 기존 게임 화면 위에 증강체 카드(적용 예시)"""
import io, os, sys, base64, functools, threading, http.server
from PIL import Image
from playwright.sync_api import sync_playwright
src = open('capture.py').read(); __file__ = os.path.abspath('capture.py'); exec(src[:src.rindex('main()')])
IDLE = os.path.abspath('../../idle-augment'); HK = HOOK + r'''
window.__v = (o) => { __stage({w:'bow', aug:o.aug, wave:4, n:0}, o.seed); S.props = []; S.party = S.party.filter(p => p.main); const h = S.hero; h.x = 1500; h.y = 900; S.cam.x = h.x - W / 2; S.cam.y = h.y - H / 2;
  o.foes.forEach(([x, y]) => { spawnFoe('ember_spirit'); const e = S.enemies[S.enemies.length - 1]; e.x = h.x + x; e.y = h.y + y; e.hp = e.max = 9e6; e.hold = [e.x, e.y]; });
  if (o.t) Object.assign(S.tm, o.t); S.sk = [99, 99]; $('toast').classList.remove('on');
  let done = 0; for (let i = 0; i < 900; i++) { h.retT = 99; h.x = 1500; h.y = 900; S.hp = S.hpMax; S.sk = [99, 99]; S.queue = []; S.enemies.forEach(e => { if (e.hold) [e.x, e.y] = e.hold; }); update(1 / 60);
    if (i < (o.min || 20)) continue; if (o.until === 'arrow') { const q = S.shots.filter(s => s.type === 'arrow' && s.hs !== undefined && !s.st && s.age > .13 && s.age < .19); if (q.length >= o.need) { done = 1; break; } } else if (o.until === 'fx' && (S.fx.some(f => o.fx.includes(f.type) && f.t > .05 && f.t < .2) || (o.fx.includes('bolt') && S.bolts.length > 4))) { done = 1; break; } }
  S.texts = []; S.shake = 0; h.x = 1500; h.y = 900; return done; };
window.__g = (cw, ch, dx, dy) => { const t = S.texts; S.texts = []; const r = __grab(cw, ch, dx, dy); S.texts = t; return r; };
'''
F = [(150, -70), (190, -5), (150, 62), (235, -45), (238, 45)]; R = [(118, -95), (150, -10), (112, 80), (-20, -150), (-105, -80), (-120, 40), (10, 130), (60, -170), (75, 160)]
S_ = {'a0': (dict(aug=[], foes=F, seed=3, until='arrow', need=1), (340, 384, 108, -22)), 'a1': (dict(aug=['bw_fan'], foes=F, seed=3, until='arrow', need=5), (340, 384, 108, -22)),
      'fire': (dict(aug=['el_fire', 'el_meteor', 'el_storm'], foes=R, seed=5, min=150, until='fx', fx=['boom', 'meteor']), (300, 512, 0, -22)), 'frost': (dict(aug=['el_frost', 'el_nova'], foes=R, seed=5, min=40, t={'nova': 1.2}, until='fx', fx=['nova']), (300, 512, 0, -22)),
      'bolt': (dict(aug=['el_bolt', 'el_sky', 'el_judge'], foes=R, seed=5, min=120, until='fx', fx=['bolt']), (300, 512, 0, -22))}
CSS = f'''@font-face{{font-family:P;src:url(file://{os.path.abspath("../../assets/fonts")}/PretendardVariable.woff2);font-weight:100 900}}*{{margin:0;box-sizing:border-box}}body{{width:1056px;height:600px;position:relative;overflow:hidden;font-family:P;background:#fff}}
.p{{position:absolute;top:0;height:600px;background-size:cover;background-position:center}}.l{{position:absolute;left:0;right:0;bottom:0;padding:70px 0 26px;text-align:center;color:#fff;font-weight:800;font-size:46px;background:linear-gradient(transparent,rgba(8,14,34,.86) 62%);letter-spacing:-.02em}}.l small{{display:block;font-size:30px;font-weight:600;opacity:.9;margin-bottom:4px}}
.ar{{position:absolute;left:528px;top:250px;width:92px;height:92px;margin-left:-46px;border-radius:50%;background:#4f7ff5;border:6px solid #fff;display:grid;place-items:center}}
.k{{position:absolute;border-radius:24px;background:linear-gradient(180deg,#2b4483,#141e3a);border:4px solid #5a6fa8;color:#fff;text-align:center;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;font-weight:800;font-size:33px;width:218px;height:290px;box-shadow:0 16px 34px rgba(0,0,0,.5)}}.k small{{font-size:22px;color:#8ec5ff;font-weight:700}}.k img{{width:118px;height:118px;object-fit:contain}}.k.on{{border-color:#ffd34d;box-shadow:0 0 0 5px rgba(255,211,77,.35),0 16px 34px rgba(0,0,0,.5)}}'''
with sync_playwright() as p:
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=SITE)); threading.Thread(target=srv.serve_forever, daemon=True).start()
    js = open(IDLE + '/play2d.js').read(); end = js.rindex('})();'); js = js[:end] + HK + js[end:]; js = js.replace('fg.clearRect(0, 0, W, H)', 'fg.clearRect(0, 0, W * 2, H * 2)')
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome'); pg = b.new_page(viewport={'width': 1280, 'height': 720}, device_scale_factor=2); pg.on('pageerror', lambda e: print('오류', e))
    pg.route('**/play2d.js*', lambda r: r.fulfill(body=js, content_type='text/javascript; charset=utf-8')); pg.goto(f'http://127.0.0.1:{srv.server_port}/idle-augment/play2d.html?sim=1', wait_until='domcontentloaded'); pg.wait_for_timeout(1500)
    for n, (o, c) in S_.items(): print(n, pg.evaluate('o=>__v(o)', o)); open(f'/tmp/cap/v_{n}.png', 'wb').write(base64.b64decode(pg.evaluate('a=>__g(...a)', list(c))))
    P = lambda n, x, w, t: f'<div class="p" style="left:{x}px;width:{w}px;background-image:url(file:///tmp/cap/v_{n}.png)"><div class="l">{t}</div></div>'
    ic = lambda f: f'file://{IDLE}/img2d/web/{f}.webp'
    H = {'v1': P('a0', 0, 525, '<small>고르기 전</small>화살 1발') + P('a1', 531, 525, '<small>부채꼴 사격을 고른 뒤</small>화살 5발') + '<div class="ar"><svg width="46" height="46" viewBox="0 0 46 46" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"><path d="M7 23h31M26 10l13 13-13 13"/></svg></div>',
         'v2': P('fire', 0, 348, '화염') + P('frost', 354, 348, '냉기') + P('bolt', 708, 348, '번개'),
         'v3': f'<div class="p" style="left:0;width:1056px;background-image:linear-gradient(rgba(6,10,24,.28),rgba(6,10,24,.5)),url(file://{IDLE}/img2d/ref/soulstrike.webp)"></div>' + ''.join(f'<div class="k{" on" if i == 1 else ""}" style="left:{x}px;top:{112 if i == 1 else 130}px"><small>{t}</small><img src="{ic(f)}"><span>{n}</span></div>' for i, (x, t, f, n) in enumerate([(174, '속성', 'icon_frost_spear', '혹한의 창'), (419, '무기', 'icon_slash_wave', '검기'), (664, '동료', 'icon_merc', '용병 대장')])) + '<div class="l"><small>적용 예시(소울 스트라이크 화면)</small>기존 게임 + 증강체</div>'}
    g = b.new_page(viewport={'width': 1056, 'height': 600}); os.makedirs(IDLE + '/img2d/value', exist_ok=True)
    for n, h in H.items():
        open('/tmp/v.html', 'w').write(f'<!doctype html><meta charset=utf-8><style>{CSS}</style>{h}'); g.goto('file:///tmp/v.html'); g.evaluate('document.fonts.ready'); g.wait_for_timeout(400); Image.open(io.BytesIO(g.screenshot())).convert('RGB').save(f'{IDLE}/img2d/value/{n}.webp', quality=88, method=6)
    b.close()

"""시스템 명세 챕터의 자료를 프로토타입에서 뽑는다: 카드 45장 수치(cards.json), 전투 화면(img2d/shot/battle.webp).
프로토타입 수치나 화면을 바꾸면 python3 spec_data.py 뒤에 bash build.sh"""
import os, json, re, io, threading, functools, http.server
from PIL import Image
from playwright.sync_api import sync_playwright
H = os.path.dirname(os.path.abspath(__file__)); D = os.path.join(H, '../..')
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=srv.serve_forever, daemon=True).start()
js = open(D + '/idle-augment/play2d.js').read(); e = js.rindex('})();')
js = js[:e] + r'''
window.__cards = () => { const o = []; setChap('forest'); for (const k in CARDS) { const c = CARDS[k]; begin(c.w || 'sword'); o.push({k, t:TNAME[c.t], w:c.w ? WNAME[c.w] : '공통', g:GNAME[c.g], name:c.name, desc:c.desc.replace(/\{E\}/g, '보스 약점 속성의').replace('속성의 폭발', '속성 폭발'), lines:cardLines(k, 1).map(x => { const d = document.createElement('div'); d.innerHTML = x; return d.textContent; })}); } return o; };
''' + js[e:]
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome'); U = f'http://127.0.0.1:{srv.server_port}/idle-augment/play2d.html'
    pg = b.new_page(); pg.route('**/play2d.js*', lambda r: r.fulfill(body=js, content_type='text/javascript; charset=utf-8')); pg.goto(U + '?sim=1'); pg.wait_for_timeout(500)
    json.dump(pg.evaluate('__cards()'), open(H + '/cards.json', 'w'), ensure_ascii=False, indent=1)
    pg = b.new_page(viewport={'width': 1280, 'height': 720}, device_scale_factor=2); pg.goto(U + '?w=bow&flow=r&force=al_merc'); pg.wait_for_timeout(700)
    pg.click('#btnGo'); pg.wait_for_timeout(300)
    pg.evaluate("() => { const S = __S(); S.step = 0; S.queue = []; S.enemies = []; }"); pg.wait_for_timeout(600); pg.click('#btnBoss'); pg.wait_for_timeout(1500)
    pg.evaluate("() => { const S = __S(), b = S.enemies.find(e => e.boss); b.hp = b.max * .4; S.hp = -9999; }"); pg.wait_for_timeout(2200); pg.click('.card[data-i="0"]'); pg.click('#btnPick'); pg.wait_for_timeout(7000)   # 증강체를 고른 뒤 보스 아이콘을 누르기 전
    Image.open(io.BytesIO(pg.screenshot())).convert('RGB').resize((1600, 900), Image.LANCZOS).save(D + '/idle-augment/img2d/shot/battle.webp', quality=85, method=6)
    b.close()

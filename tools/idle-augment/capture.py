"""기획서 본문에 넣는 전투 화면을 프로토타입에서 2배 크기로 찍는다.
쓰는 법: python3 capture.py cand 장면이름   → /tmp/cap/장면이름.jpg 에 후보 화면을 모아 보여 줌
        python3 capture.py pick             → 증강체 선택 화면만 다시 저장
        python3 capture.py save             → PICK 표의 화면을 idle-augment/img2d/shot/*.webp 로 저장
play2d.js 파일은 고치지 않는다. 브라우저에 보낼 때만 시험용 함수를 덧붙인다."""
import io, os, sys, json, functools, threading, http.server
from PIL import Image, ImageDraw
from playwright.sync_api import sync_playwright
HERE = os.path.dirname(os.path.abspath(__file__)); SITE = os.path.join(HERE, '../..'); OUT = os.path.join(SITE, 'idle-augment/img2d/shot')
# 장면: 무기, 고른 증강체(순서대로), 웨이브, 무대 물체, 적 배치, 자를 크기(게임 좌표)
SC = {
 'sword1': dict(w='sword', aug=['sw_wave'], wave=5, n=16),
 'staff1': dict(w='staff', aug=['st_blade'], wave=5, n=16, near=1),
 'bow1': dict(w='bow', aug=['bw_double'], wave=2, n=12),
 'bow2': dict(w='bow', aug=['bw_double', 'el_frost'], wave=5, n=14),
 'bow3': dict(w='bow', aug=['bw_double', 'el_frost', 'bw_fan'], wave=9, n=16),
 'bow4': dict(w='bow', aug=['bw_double', 'el_frost', 'bw_fan', 'el_nova'], wave=12, n=22, ring=1, nova=.62),
 'f_fire': dict(w='sword', aug=['el_fire'], wave=5, n=14, prop='obj_bush', near=1),
 'f_ice': dict(w='bow', aug=['el_frost'], wave=5, n=14, prop='obj_puddle'),
 'f_bolt': dict(w='staff', aug=['el_bolt'], wave=5, n=14, prop='obj_puddle'),
 'boss1': dict(w='bow', aug=['bw_double', 'el_frost', 'bw_fan', 'el_nova'], wave=15, n=8, boss=.9, crop=(800, 500)),
 'boss2': dict(w='bow', aug=['bw_double', 'bw_fan'], wave=15, n=8, boss=.5, prop='obj_bush', off=200, bx=190, crop=(840, 525)),
 'stage': dict(w='sword', aug=['sw_double'], wave=3, n=26, ring=1, crop=(1100, 472), size=(1600, 686)),
}
PICK = json.load(open(os.path.join(HERE, 'capture-pick.json'))) if os.path.exists(os.path.join(HERE, 'capture-pick.json')) else {}
HOOK = r'''
cv.width = W * 2; cv.height = H * 2; fgC.width = W * 2; fgC.height = H * 2; cx.scale(2, 2);
window.__stage = (o, seed) => {
  let s = seed * 7919 + 13; Math.random = () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  setChap('forest'); begin(o.w);
  o.aug.forEach((k, i) => { S.pickIdx = i; S.cardsNow = [{k, g:CARDS[k].g, rr:1}]; choose(0); });
  S.cine = null; S.shake = 0; S.fx = []; S.step = (o.wave > 14 ? 1 : 0) - 1; startWave(); S.queue = [];
  const h = S.hero; let px = h.x, py = h.y;
  if (o.prop) { const c = S.props.filter(p => p.k === o.prop && Math.abs(p.x - WW / 2) < 750 && Math.abs(p.y - WH / 2) < 420), p = c[seed % c.length]; px = p.x; py = p.y; }
  if (o.nova) S.tm.nova = o.nova;
  const off = o.off || (o.boss ? 330 : o.near ? 150 : 250);
  if (o.prop || o.boss) { h.x = px - off; h.y = py + (o.boss ? 40 : 30); }
  h.tgt = {x:h.x, y:h.y}; h.retT = 99; S.party.forEach(p => { if (!p.main) { p.x = h.x + p.ox; p.y = h.y + p.oy; } });
  S.cam.x = Math.max(0, Math.min(WW - W, h.x - W / 2)); S.cam.y = Math.max(0, Math.min(WH - H, h.y - H / 2 - (o.boss ? 130 : 20)));
  for (let i = 0; i < o.n; i++) { spawnFoe(o.wave > 7 && i % 7 === 6 && !o.boss ? 'ash_bat' : 'ember_spirit'); const e = S.enemies[S.enemies.length - 1];
    if (o.ring) { const a = i / o.n * 6.283 + rnd(-.15, .15), r = rnd(240, 400); e.x = h.x + Math.cos(a) * r * 1.25; e.y = h.y + Math.sin(a) * r * .7; }
    else { e.x = h.x + off + rnd(-70, 150); e.y = h.y + rnd(-125, 125); } }
  if (o.boss) { spawnFoe('boss_ember_lord'); const b = S.enemies[S.enemies.length - 1]; b.x = px + (o.bx || 60); b.y = py + 60; b.hp = b.max * (o.boss + .004); }
  $('toast').classList.remove('on');
};
window.__step = n => { for (let i = 0; i < n; i++) { S.hero.retT = 99; S.hp = S.hpMax * .92; S.party.forEach(p => { if (!p.main) p.hp = Math.max(p.hp, p.hpMax * .7); }); S.wave > 0 && update(1 / 30); if (S.state !== 'fight') return S.state; } };
window.__grab = (cw, ch, dx, dy) => { S.shake = 0; draw(); const h = S.hero, x = Math.max(0, Math.min(W - cw, h.x - S.cam.x - cw / 2 + dx)), y = Math.max(0, Math.min(H - ch, h.y - S.cam.y - ch / 2 + dy)); const c = document.createElement('canvas'); c.width = cw * 2; c.height = ch * 2; c.getContext('2d').drawImage(cv, x * 2, y * 2, cw * 2, ch * 2, 0, 0, cw * 2, ch * 2); return c.toDataURL('image/png').split(',')[1]; };
'''
def view(o):
    cw, ch = o.get('crop', (640, 400)); dx = 0 if o.get('ring') else 170 if o.get('boss') else 130
    return cw, ch, dx, -150 if o.get('boss') else -30
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
def main():
    import base64
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=SITE)); threading.Thread(target=srv.serve_forever, daemon=True).start()
    js = open(os.path.join(SITE, 'idle-augment/play2d.js')).read(); end = js.rindex('})();'); js = js[:end] + HOOK + js[end:]
    a = 'fg.clearRect(0, 0, W, H)'; assert js.count(a) == 1; js = js.replace(a, 'fg.clearRect(0, 0, W * 2, H * 2)')   # 이펙트 겹도 2배
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/usr/bin/google-chrome'); pg = b.new_page(viewport={'width': 1280, 'height': 720}, device_scale_factor=2)
        pg.on('pageerror', lambda e: print('오류', e))
        pg.route('**/play2d.js*', lambda r: r.fulfill(body=js, content_type='text/javascript; charset=utf-8'))
        pg.goto(f'http://127.0.0.1:{srv.server_port}/idle-augment/play2d.html?sim=1'); pg.wait_for_load_state('networkidle'); pg.evaluate('document.fonts.ready')
        grab = lambda o: Image.open(io.BytesIO(base64.b64decode(pg.evaluate('a=>__grab(...a)', list(view(o)))))).convert('RGB')
        os.makedirs('/tmp/cap', exist_ok=True)
        if sys.argv[1] == 'cand':
            for n in sys.argv[2:]:
                o = SC[n]; T = 400; H = int(T * view(o)[1] / view(o)[0]); sh = Image.new('RGB', (T * 5, (H + 4) * 4)); d = ImageDraw.Draw(sh)
                for r in range(4):
                    pg.evaluate('a=>__stage(...a)', [o, r + 1]); f = 0
                    for c in range(5):
                        k = 14 if c == 0 else 9; pg.evaluate('n=>__step(n)', k); f += k
                        sh.paste(grab(o).resize((T, H), Image.LANCZOS), (c * T, r * (H + 4))); d.text((c * T + 5, r * (H + 4) + 4), f'{r+1},{f}', fill='white', stroke_width=2, stroke_fill='black')
                sh.save(f'/tmp/cap/{n}.jpg', quality=82)
        else:
            for n, (seed, f) in ({} if sys.argv[1] == 'pick' else PICK).items():
                o = SC[n]; pg.evaluate('a=>__stage(...a)', [o, seed]); f0 = 14; pg.evaluate('n=>__step(n)', f0); grab(o)
                while f0 < f: pg.evaluate('n=>__step(n)', 9); f0 += 9; im = grab(o)
                im = grab(o) if f == 14 else im
                im.resize(o.get('size', (1200, 750)), Image.LANCZOS).save(f'{OUT}/{n}.webp', quality=84, method=6)
            pick(pg)
        b.close()
def pick(pg):
    """증강체 선택 화면: 희귀 3장(활, 용병, 운석)"""
    pg.evaluate("""() => { __stage({w:'bow', aug:['bw_double'], wave:2, n:12}, 2); __step(30); __draw(); __pick(['bw_fan','al_merc','el_meteor']); }""")
    pg.wait_for_timeout(500); pg.screenshot(path='/tmp/cap/pick.png')
    # 명세 그림의 번호 상자 위치(1600×838 기준): 제목, 카드 위쪽, 수치, 다시 뽑기, 설명창, 고르기 버튼
    R = pg.evaluate("() => ['#pickT','#pickS','#cards .card','#cards .card:nth-child(1) ul','#cards .cwrap:nth-child(2) .card','#cards .cwrap:nth-child(2) ul','#cards .cwrap:nth-child(2) .rr','#pickD','#btnPick','#btnAutoP','#pickF'].map(s => { const r = document.querySelector(s).getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; })")
    k = 1600 / 2360; f = lambda r: [round((r[0] * 2 - 100) * k), round((r[1] * 2 - 130) * k), round((r[2] * 2 - 100) * k), round((r[3] * 2 - 130) * k)]
    T, S1, C1, U1, C2, B2, RR, D, G, AU, FP = map(f, R)
    json.dump([[S1[0] - 10, T[1] - 4, S1[2] + 10, S1[3] + 6], [C1[0], C1[1], C1[2], B2[1] - 8], [C2[0], B2[1] - 4, C2[2], C2[3]], RR, [D[0], D[1], D[2], G[1] - 14], G, AU, FP], open(os.path.join(HERE, 'pick-boxes.json'), 'w'))
    Image.open('/tmp/cap/pick.png').convert('RGB').crop((100, 130, 2460, 1366)).resize((1600, 838), Image.LANCZOS).save(f'{OUT}/pick.webp', quality=86, method=6)
HOOK += r'''
window.__pick = ks => { S.pickIdx = 1; S.grant = 2; S.fails = 2; FARM.kills = 0; FARM.gold = 0; S.bg = newFarm(); openPick(); for (let i = 0; i < 420; i++) farmTick(1 / 30); draw(); paintBoss(); S.cardsNow = ks.map(k => ({k, g:CARDS[k].g, rr:1})); S.sel = 0; $('pickS').innerHTML = '보스의 체력을 <b>57%</b> 깎았습니다. 이번 선택은 <b class="g-r">희귀</b> 등급입니다. 고르면 보스에게 다시 도전할 수 있습니다'; renderCards(); };
'''
main()

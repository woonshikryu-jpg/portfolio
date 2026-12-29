"""기획서 PDF(A4 가로). 웹 화면을 그대로 인쇄하지 않고, 정해진 크기의 쪽에 칸을 하나씩 넣어 보고 넘치면 다음 쪽으로 보낸다(사용자 2026-12-22: 잘리지 않게, 쪽마다 정돈되게).
쓰는 법: bash build.sh 뒤에 python3 pdf.py → idle-augment/idle-combat-system.pdf
규칙: 칸(2-1 같은 번호)은 되도록 한 쪽에. 표는 줄과 묶음 단위로만 나누고, 이어지는 쪽에 머리줄과 "이어서"를 다시 붙인다. 마지막 쪽이 거의 비면 글자를 조금 줄여 앞 쪽에 넣는다."""
import os, threading, functools, http.server, io, sys
from PIL import Image
from playwright.sync_api import sync_playwright
H = os.path.dirname(os.path.abspath(__file__)); D = os.path.abspath(os.path.join(H, '../..')); OUTS = {'index': D + '/idle-augment/idle-combat-system.pdf', 'detail': D + '/idle-augment/idle-combat-detail.pdf'}
SITE = 'https://woonshikryu-jpg.github.io/portfolio/idle-augment/'
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=srv.serve_forever, daemon=True).start()
U = f'http://127.0.0.1:{srv.server_port}/idle-augment/'
CSS = open(H + '/pdf.css', encoding='utf8').read(); JS = open(H + '/pdf.js', encoding='utf8').read().replace('__SITE__', SITE)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    g = b.new_page(viewport={'width': 1280, 'height': 720}, device_scale_factor=1.5); g.goto(U + 'play2d.html?embed=1'); g.wait_for_timeout(1500)
    Image.open(io.BytesIO(g.screenshot())).convert('RGB').save(D + '/idle-augment/img2d/shot/start.webp', quality=86, method=6); g.close()
    for doc, OUT in OUTS.items():   # 본 기획서와 상세 문서를 따로 만든다(사용자 2026-12-29)
        g = b.new_page(viewport={'width': 1320, 'height': 933}); er = []; g.on('pageerror', lambda x: er.append(str(x)))
        g.route(lambda u: '127.0.0.1' not in u, lambda r: r.abort()); g.goto(U + doc + '.html', wait_until='domcontentloaded'); g.wait_for_timeout(1200)
        g.emulate_media(media='screen'); g.add_style_tag(content=CSS)
        r = g.evaluate(JS); g.wait_for_timeout(1500)
        print(doc, OUT.split('/')[-1]); print('줄인 쪽', r['shrunk']); print('쪽', r['n'], '| 넘침', r['over'], '| 빠진 글', r['lost'], '| 그림 오류', g.evaluate("()=>[...document.images].filter(i=>!i.naturalWidth).map(i=>i.src)"), er)
        g.pdf(path=OUT, width='1320px', height='933px', print_background=True, margin={k: '0' for k in ('top', 'right', 'bottom', 'left')}, tagged=True, outline=False)
        g.close(); print(round(os.path.getsize(OUT) / 1e6, 1), 'MB')
    b.close()

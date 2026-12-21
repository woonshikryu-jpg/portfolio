"""프로토타입의 증강체, 공격, 스킬 아이콘을 문서에서도 쓰도록 img2d/icon/*.webp로 저장한다"""
import functools, threading, http.server, os, io, base64
from PIL import Image
from playwright.sync_api import sync_playwright
SITE = os.path.abspath('../..'); OUT = SITE + '/idle-augment/img2d/icon'; os.makedirs(OUT, exist_ok=True)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=SITE)); threading.Thread(target=srv.serve_forever, daemon=True).start()
js = open(SITE + '/idle-augment/play2d.js').read(); e = js.rindex('})();')
js = js[:e] + "window.__ic=async()=>{const o=[];for(const k of Object.keys(ICON)){const im=new Image();im.src=ICON[k].src;try{await im.decode()}catch(e){continue}const c=document.createElement('canvas');c.width=c.height=160;c.getContext('2d').drawImage(im,0,0,160,160);o.push([k,c.toDataURL('image/png').split(',')[1]])}return o};\n" + js[e:]
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome'); g = b.new_page(); g.route(lambda u: '127.0.0.1' not in u, lambda r: r.abort()); g.route('**/play2d.js*', lambda r: r.fulfill(body=js, content_type='text/javascript; charset=utf-8'))
    g.goto(f'http://127.0.0.1:{srv.server_port}/idle-augment/play2d.html?sim=1', wait_until='domcontentloaded'); g.wait_for_timeout(1500)
    n = 0
    for k, d in g.evaluate('__ic()'): Image.open(io.BytesIO(base64.b64decode(d))).save(f'{OUT}/{k}.webp', quality=88, method=6); n += 1
    print(n); b.close()

"""능력치별 자동 시험. 파티 전체(주인공과 동료)의 공격력과 체력에 배율을 곱해 보통 난이도로 돌린다.
쓰는 법: python3 sim_growth.py 1.4 1.6 1.8 → sim-growth.json에 저장. 배율마다 90번(무기 3 x 챕터 3 x 고르는 방식 2 x 5번), 140% 이상은 N=10으로 180번
본 기획서의 보스 처치 결과: CH=forest N=50 MAX=15 OUT=sim-boss.json python3 sim_growth.py 0.5 ... 2.0 (배율마다 300번). 쌓는 방식은 OLD=4ce9f61 OUT=sim-boss-stack.json"""
import subprocess, sys, os, re, json, functools, threading, http.server
from concurrent.futures import ProcessPoolExecutor
from playwright.sync_api import sync_playwright
H = os.path.dirname(os.path.abspath(__file__)); D = os.path.abspath(H + '/../../idle-augment'); N = int(os.environ.get("N", 5))
CH = os.environ.get('CH', 'forest,snow,swamp').split(',')   # CH=forest: 보스 처치 챕터만
MAX = int(os.environ.get('MAX', 5))   # 최대 도전 횟수
OLD = os.environ.get('OLD')   # OLD=4ce9f61: 그 커밋의 프로토타입(쌓는 방식)으로 시험
OUTF = H + '/' + os.environ.get('OUT', 'sim-growth.json')
def scaled(p):
    s = subprocess.run(['git', '-C', D, 'show', OLD + ':./play2d.js'], capture_output=True, text=True, check=True).stdout if OLD else open(D + '/play2d.js', encoding='utf8').read()
    for a, b in (('const BASE_ATK = 120;', f'const BASE_ATK = {120 * p};'), ('hp:CLASS[WEAPON].hp, hpMax:CLASS[WEAPON].hp,', f'hp:CLASS[WEAPON].hp * {p}, hpMax:CLASS[WEAPON].hp * {p},'),
                 ('for (const k in al) { al[k].hpMax', f'for (const k in al) {{ al[k].hp *= {p}; al[k].dmg *= {p}; al[k].hpMax')):
        assert s.count(a) == 1, a; s = s.replace(a, b)
    if OLD: s = re.sub(r'NEED = [0-9.]+', 'NEED = .3', s)   # 지급 조건은 지금과 같게 맞춰 비교
    return s
def run(p):
    class Q(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=os.path.dirname(D))); threading.Thread(target=srv.serve_forever, daemon=True).start()
    js = scaled(p); out = []
    with sync_playwright() as pw:
        b = pw.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox']); g = b.new_page(); g.set_default_timeout(0)
        g.route('**/play2d.js*', lambda r: r.fulfill(body=js, content_type='text/javascript; charset=utf-8'))
        g.goto(f'http://127.0.0.1:{srv.server_port}/idle-augment/play2d.html?sim=1'); g.wait_for_timeout(800)
        for w in ('sword', 'bow', 'staff'):
            for c in CH:
                for k in ('rand', 'best'):
                    for _ in range(N): r = g.evaluate(f"__sim('{w}','{k}','{c}',{MAX})"); r.update(c=c, p=k); out.append(r)
        b.close()
    return p, out
def rate(R, i): return round(100 * sum(any(t['won'] for t in r['tries'][:i]) for r in R) / len(R))
if __name__ == '__main__':
    F = OUTF; dry = '--dry' in sys.argv; ps = [float(x) for x in sys.argv[1:] if x[0] != '-']; d = json.load(open(F)) if os.path.exists(F) else {}
    with ProcessPoolExecutor(int(os.environ.get('W', 2))) as ex:
        for p, R in ex.map(run, ps):
            print(p, len(R), [rate(R, i) for i in range(1, MAX + 1)], {c: rate([r for r in R if r['c'] == c], 1) for c in CH}, {w: rate([r for r in R if r['w'] == w], 1) for w in ('sword', 'bow', 'staff')},
                  '도전', round(sum(len(r['tries']) for r in R) / len(R), 2), '시간', round(sum(sum(t['t'] for t in r['tries']) for r in R) / len(R)), flush=True)
            if not dry: d[str(p)] = R; json.dump(d, open(F, 'w'))

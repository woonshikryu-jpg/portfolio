# 포로 경주 프로토타입 · 상세 기획서 빌드: 엔진을 페이지에 넣어 hidden-summoners/poro-race/에 씀
# 버전 기록본은 비공개 저장소(private-portfolio)에만 남김 — 이 저장소 옆에 private-portfolio가 받아져 있으면 그곳 versions/에도 씀
# 사용: python3 tools/poro-race/build.py 14
import os, sys, json
os.chdir(os.path.join(os.path.dirname(__file__), '..', '..'))
v = sys.argv[1] if len(sys.argv) > 1 else '1'
ARCH = os.environ.get('PORTFOLIO_ARCHIVE', os.path.join('..', 'private-portfolio'))
SITE = 'https://woonshikryu-jpg.github.io/portfolio/assets/img/'
eng = open('tools/poro-race/engine.js', encoding='utf-8').read()
os.makedirs('hidden-summoners/poro-race', exist_ok=True)
for src, name in [('play.src.html', 'play'), ('spec.src.html', 'spec')]:
    path = 'tools/poro-race/' + src
    if not os.path.exists(path): continue
    s = open(path, encoding='utf-8').read().replace('__ENGINE__', eng)
    sim = json.load(open('tools/poro-race/sim-result.json', encoding='utf-8'))
    best = max(v for c in sim['circuits'] for k, v in c['win'].items() if '·' in k)
    s = s.replace('__SIM__', json.dumps(sim, ensure_ascii=False)).replace('__BEST__', '%.1f%%' % best)
    out = 'hidden-summoners/poro-race/' + ('play.html' if name == 'play' else 'index.html')
    open(out, 'w', encoding='utf-8').write(s.replace('__IMG__', '../../assets/img/lol/poro-hq.jpg').replace('__IMGDIR__', '../../assets/img/lol/'))
    print('built', name, '->', out)
    if os.path.isdir(ARCH):
        os.makedirs(os.path.join(ARCH, 'versions'), exist_ok=True)
        a = os.path.join(ARCH, 'versions', 'poro-race-%s-v%s.html' % (name, v))
        open(a, 'w', encoding='utf-8').write(s.replace('__IMG__', SITE + 'lol/poro-hq.jpg').replace('__IMGDIR__', SITE + 'lol/'))
        print('  archived ->', a)

# 제안서 원본(스크롤 연출판)은 hidden-summoners/original.html(공개), 기본 주소 index.html은 build_parts.py가 만드는 PART별 보기. 버전 기록본은 비공개 저장소(private-portfolio)에만 둠.
# 새 수정: build_vN.py가 hidden-summoners/original.html을 읽어 고친 뒤 그대로 다시 쓰고, 이 스크립트로 기록본을 남김
# 사용: python3 tools/lol-plan/publish.py 141   → ../private-portfolio/versions/lol-plan-v141.html (보관 저장소가 받아져 있을 때만)
import os, sys
os.chdir(os.path.join(os.path.dirname(__file__), '..', '..'))
n = int(sys.argv[1])
ARCH = os.environ.get('PORTFOLIO_ARCHIVE', os.path.join('..', 'private-portfolio'))
s = open('hidden-summoners/original.html', encoding='utf-8').read()
s = s.replace('../assets/img/', 'https://woonshikryu-jpg.github.io/portfolio/assets/img/')
if os.path.isdir(ARCH):
    os.makedirs(os.path.join(ARCH, 'versions'), exist_ok=True)
    out = os.path.join(ARCH, 'versions', 'lol-plan-v%d.html' % n)
    open(out, 'w', encoding='utf-8').write(s)
    print('archived v%d ->' % n, out)
else:
    print('보관 저장소가 없어 기록본은 남기지 않음:', ARCH)

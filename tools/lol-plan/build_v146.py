"""v146 (2026-12-08): 2-1 두 기둥 카드에 배경 그림(사용자 요청)
- 학회 리그 = demacia-hq.jpg(학회 본단), 광장 = plaza-map3.jpg(광장 지도)
- 그림 위에 어두운 그라데이션을 깔고 글은 밝게
- 2-1 이름 "두 기둥" → "해결 방향", 큰 제목 → "노력한 만큼 돌려받는 학회, 쉬어 가는 광장"(사용자 결정), 본문의 "두 기둥"도 바꿈
- 설명 문구는 그림 카드 밖, 카드 바로 아래 칸(.pl-desc)으로 따로 뺌(사용자 요청). 그림 카드에는 번호, 문제 칩, 이름만
원본 hidden-summoners/original.html 을 고친 뒤 python3 tools/lol-plan/build_parts.py
"""
import pathlib

ROOT = pathlib.Path(__file__).resolve().parents[2]
P = ROOT / 'hidden-summoners' / 'original.html'
s = P.read_text(encoding='utf-8')
assert 'pl-bg' not in s, '이미 v146이 적용된 파일'


def rep(a, b, n=1):
    global s
    c = s.count(a)
    assert c == n, (a[:60], c)
    s = s.replace(a, b)


rep('<div class="card pl-card"><span class="num">1</span>',
    '<div class="card pl-card"><img class="pl-bg" src="../assets/img/lol/demacia-hq.jpg" alt="" loading="lazy"><span class="num">1</span>')
rep('<div class="card pl-card"><span class="num">2</span>',
    '<div class="card pl-card"><img class="pl-bg" src="../assets/img/lol/plaza-map3.jpg" alt="" loading="lazy" style="object-position:50% 60%"><span class="num">2</span>')
rep('#pillars .pl-card{padding:26px 26px 22px;gap:8px}',
    '''#pillars .pl-card{position:relative;overflow:hidden;isolation:isolate;min-height:320px;padding:26px 28px 24px!important;gap:8px;border:0;background:#2A2118!important;box-shadow:0 12px 28px rgba(60,40,10,.2)}
#pillars .pl-bg{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:-2;transition:transform .6s ease}
#pillars .pl-card::after{content:"";position:absolute;inset:0;z-index:-1;background:linear-gradient(180deg,rgba(25,18,8,.25) 0%,rgba(25,18,8,.55) 40%,rgba(25,18,8,.86) 100%)}
#pillars .pl-card:hover .pl-bg{transform:scale(1.04)}
#pillars .pl-card .num{box-shadow:0 2px 8px rgba(0,0,0,.35)}''')
rep("#pillars .pl-card h3{font:800 26px/1.3 'Hahmlet',serif;margin:0;color:#2A2118}",
    "#pillars .pl-card h3{font:800 30px/1.3 'Hahmlet',serif;margin:0;color:#FFF6DE;text-shadow:0 2px 12px rgba(0,0,0,.5)}")
rep("#pillars .pl-card p{font:500 16px/1.65 'Pretendard Variable',Pretendard,sans-serif;color:#4A3E2E;margin:2px 0 0}",
    "#pillars .pl-card p{font:500 16px/1.65 'Pretendard Variable',Pretendard,sans-serif;color:#F4E8CC;margin:2px 0 0;text-shadow:0 1px 6px rgba(0,0,0,.5)}")
rep("#pillars .pl-q{font:700 15px/1.3 'Pretendard Variable',Pretendard,sans-serif;color:#9A6A1E}",
    "#pillars .pl-q{margin-top:auto;align-self:flex-start;font:700 14px/1 'Pretendard Variable',Pretendard,sans-serif;color:#2A1A08;background:#F2C861;border-radius:6px;padding:7px 10px}")
rep("#pillars .pl-at{margin-top:auto;padding-top:10px;font:600 13px/1.4 'Pretendard Variable',Pretendard,sans-serif;color:#8A7A60}",
    "#pillars .pl-at{padding-top:10px;font:600 13px/1.4 'Pretendard Variable',Pretendard,sans-serif;color:#EAD7AC}")

rep('<span class="pl-q">돌아오는 게 적다 → </span>', '<span class="pl-q">문제: 돌아오는 게 적다</span>')
rep('<span class="pl-q">쉴 곳이 없다 → </span>', '<span class="pl-q">문제: 쉴 곳이 없다</span>')
# 설명 문구를 카드 아래 칸으로: 카드와 설명을 한 열(.pl-col)로 묶음
import re as _re
s, n = _re.subn(r'<div class="card pl-card">(.*?)<p>(.*?)</p><span class="pl-at">(.*?)</span></div>',
                lambda m: '<div class="pl-col"><div class="card pl-card">' + m.group(1) + '</div>'
                          + '<div class="pl-desc"><p>' + m.group(2) + '</p><span class="pl-at">' + m.group(3) + '</span></div></div>', s)
assert n == 2, n
rep("min-height:320px;", "min-height:250px;")
rep("#pillars .pl-card p{font:500 16px/1.65 'Pretendard Variable',Pretendard,sans-serif;color:#F4E8CC;margin:2px 0 0;text-shadow:0 1px 6px rgba(0,0,0,.5)}",
    """#pillars .pl-col{display:flex;flex-direction:column;gap:10px;min-width:0}
#pillars .pl-desc{flex:1;background:#FFFCF5;border:1px solid #E6DAC0;border-radius:14px;padding:18px 22px 16px;display:flex;flex-direction:column;gap:8px;box-shadow:0 4px 14px rgba(60,40,10,.06)}
#pillars .pl-desc p{font:500 16px/1.7 'Pretendard Variable',Pretendard,sans-serif;color:#3E3326;margin:0}""")
rep("#pillars .pl-at{padding-top:10px;font:600 13px/1.4 'Pretendard Variable',Pretendard,sans-serif;color:#EAD7AC}",
    "#pillars .pl-at{margin-top:auto;padding-top:4px;font:600 13px/1.4 'Pretendard Variable',Pretendard,sans-serif;color:#8A7A60}")
rep('<span class="hn">2-1</span>두 기둥</div><h2>져도 남는 <em class="kw kp2">학회</em>,<br>쉬어 가는 <em class="kw kp2">광장</em></h2>',
    '<span class="hn">2-1</span>해결 방향</div><h2>노력한 만큼 돌려받는 <em class="kw kp2">학회</em>,<br>쉬어 가는 <em class="kw kp2">광장</em></h2>')
rep('두 기둥은 광장에서 만납니다.', '학회와 광장은 한곳에서 만납니다.')
rep('두 기둥이 함께 덜어 줍니다.', '학회와 광장이 함께 덜어 줍니다.')
rep('/* v145 2-1 두 기둥 */', '/* v145 2-1 해결 방향(옛 이름 두 기둥) */')
P.write_text(s, encoding='utf-8')
print('ok', len(s))

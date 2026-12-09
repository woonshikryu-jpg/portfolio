"""v148 (2026-12-09): 사용자 요청
- 4-2 지도 아래 설명 칸의 번호(① ② …)가 작고 흐려 안 보임 → 지도 위 표시와 같은 금색 동그라미 번호로
- "가운데 광장" → "중앙 광장" (지도 표시, 본문 전부)
- 리그 오브 레전드 줄임말 "롤" → "LoL" (라이엇 공식 표기), "지금 롤" → "현재 LoL"
원본 hidden-summoners/original.html 을 고친 뒤 python3 tools/lol-plan/build_parts.py
"""
import pathlib, re
P = pathlib.Path(__file__).resolve().parents[2] / 'hidden-summoners' / 'original.html'
s = P.read_text(encoding='utf-8')

def nb(n):
    return f'<i class="nb">{n}</i>'

# 1) 설명 칸 번호
legend = [
    ('<span class="k">① 가운데 광장, ④ 학회 본단</span>', f'<span class="k"><span class="g">{nb(1)}중앙 광장</span><span class="g">{nb(4)}학회 본단</span></span>'),
    ('<span class="k">② 포로 서킷, ③ 1:1 결투장</span>', f'<span class="k"><span class="g">{nb(2)}포로 서킷</span><span class="g">{nb(3)}1:1 결투장</span></span>'),
    ('<span class="k">⑤ ⑥ ⑦ 학회 구역</span>', f'<span class="k"><span class="g">{nb(5)}{nb(6)}{nb(7)}학회 구역</span></span>'),
]
for a, b in legend:
    assert s.count(a) == 1, a
    s = s.replace(a, b)
css_anchor = '.pm-legend .cs-fact b{font-size:16.5px}'
assert css_anchor in s
s = s.replace(css_anchor, css_anchor +
    ".pm-legend .cs-fact .k{display:flex;align-items:center;flex-wrap:wrap;gap:6px 14px;color:#3A3F46!important}.pm-legend .k .g{display:inline-flex;align-items:center;gap:6px}"
    ".pm-legend .k .nb{display:inline-grid;place-items:center;width:22px;height:22px;border-radius:50%;"
    "background:#C9A24E;color:#111;font:800 13px/1 'Pretendard Variable',Pretendard,sans-serif;font-style:normal;"
    "box-shadow:0 0 0 1.5px #111418}"
    ".pm-legend .k .nb+.nb{margin-left:-3px}", 1)

# 2) 가운데 광장 → 중앙 광장
assert s.count('가운데 광장') == 9 - 1  # 설명 칸 하나는 위에서 바꿈
s = s.replace('가운데 광장', '중앙 광장')

# 3) 롤 → LoL (앞에 한글이 붙은 "스크롤" 같은 말은 건드리지 않음)
s = s.replace('<span>지금 롤</span>', '<span>현재 LoL</span>')
s = s.replace('지금 롤에는 없는 버튼', '현재 LoL에는 없는 버튼')
s = s.replace('리그 오브 레전드(롤)', '리그 오브 레전드(LoL)')
s, n = re.subn(r'(?<![가-힣A-Za-z])롤(?=[\s가-힣<,.])', 'LoL', s)
print('롤 → LoL', n)
assert not re.search(r'(?<![가-힣])롤', s)

P.write_text(s, encoding='utf-8')
print('ok')

"""v151 (2026-12-09): '져도/지면/져서' 대신 '패배해도/패배하면/패배해'(사용자 요청)
원본 hidden-summoners/original.html 을 고친 뒤 python3 tools/lol-plan/build_parts.py
"""
import pathlib, re
P = pathlib.Path(__file__).resolve().parents[2] / 'hidden-summoners' / 'original.html'
s = P.read_text(encoding='utf-8')
REP = [
    ('이겨도 져도', '승리해도 패배해도'),
    ('이기면 학회 기여 2, 지면 1', '승리하면 학회 기여 2, 패배하면 1'),
    ('열심히 하고도 져서 허탈한', '열심히 하고도 패배해 허탈한'),
]
for a, b in REP:
    assert a in s, a; s = s.replace(a, b)
s, n = re.subn(r'(?<![가-힣])져도(?= )', '패배해도', s)
print('져도', n)
P.write_text(s, encoding='utf-8')

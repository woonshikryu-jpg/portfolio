"""v173 (2026-12-11): 요약의 '~것' 표현 정리(사용자 요청)
- 큰 제목: 지쳐도 쉴 곳, 패배해도 남는 것 -> 지쳐도 쉬어 가고, 패배해도 남는다
- 표 제목: 타깃 유저마다 준비한 것 -> 타깃 유저별 준비, 칸 이름 준비한 것 -> 준비
"""
import pathlib
P = pathlib.Path(__file__).resolve().parents[2] / 'hidden-summoners' / 'original.html'
s = P.read_text(encoding='utf-8')
for a, b in [('<h2>지쳐도 쉴 곳,<br>패배해도 <em class="kw kp0">남는 것</em></h2>', '<h2>지쳐도 쉬어 가고,<br>패배해도 <em class="kw kp0">남는다</em></h2>'),
             ('<span class="who-l">타깃 유저마다 준비한 것</span>', '<span class="who-l">타깃 유저별 준비</span>'),
             ('<th>준비한 것</th>', '<th>준비</th>')]:
    assert s.count(a) == 1, a
    s = s.replace(a, b)
P.write_text(s, encoding='utf-8')
print('v173 done')

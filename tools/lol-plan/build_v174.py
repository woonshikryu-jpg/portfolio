"""v174 (2026-12-11): 큰 제목을 사용자 문장으로 -> 패배할 때 위로받고, 지칠 때 쉬어 가는"""
import pathlib
P = pathlib.Path(__file__).resolve().parents[2] / 'hidden-summoners' / 'original.html'
s = P.read_text(encoding='utf-8')
a = '<h2>지쳐도 쉬어 가고,<br>패배해도 <em class="kw kp0">남는다</em></h2>'
assert s.count(a) == 1
s = s.replace(a, '<h2>패배할 때 <em class="kw kp0">위로받고</em>,<br>지칠 때 쉬어 가는</h2>')
P.write_text(s, encoding='utf-8'); print('v174 done')

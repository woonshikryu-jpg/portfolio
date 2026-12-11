"""v176 (2026-12-11): 표 제목 '같은 광장, 다른 이유로 들어온다' -> '타깃 유저'(사용자 요청)"""
import pathlib
P = pathlib.Path(__file__).resolve().parents[2] / 'hidden-summoners' / 'original.html'
s = P.read_text(encoding='utf-8')
a = '<span class="wo-sum">같은 광장, 다른 이유로 들어온다</span>'
assert s.count(a) == 1
s = s.replace(a, '<span class="wo-sum">타깃 유저</span>')
P.write_text(s, encoding='utf-8'); print('v176 done')

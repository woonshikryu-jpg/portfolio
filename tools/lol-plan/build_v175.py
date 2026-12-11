"""v175 (2026-12-11): 사용자 요청으로 요약의 부제 'LoL에 학회 리그와 광장을 더한다'와 표 이름표 '타깃 유저별 준비' 삭제"""
import pathlib, re
P = pathlib.Path(__file__).resolve().parents[2] / 'hidden-summoners' / 'original.html'
s = P.read_text(encoding='utf-8')
n0 = len(s)
s, k1 = re.subn(r'<p style="[^"]*">LoL에 학회 리그와 광장을 더한다</p>', '', s, count=1)
a = '<span class="who-l">타깃 유저별 준비</span>'
k2 = s.count(a); s = s.replace(a, '')
assert k1 == 1 and k2 == 1, (k1, k2)
P.write_text(s, encoding='utf-8'); print('v175 done')

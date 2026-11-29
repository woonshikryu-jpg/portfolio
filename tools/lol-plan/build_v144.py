# v143 -> v144: 4-1 포로 경주 — 출전표 고르는 시간 60초 → 30초(한 바퀴 4,000m 표기)
import os
os.chdir(os.path.join(os.path.dirname(__file__), '..', '..'))
P = 'hidden-summoners/index.html'
s = open(P, encoding='utf-8').read()
s = s.replace('출전표 공개 · 내 포로 고르기 60초 → 경주 약 80초(서킷 2바퀴)', '출전표 공개 · 내 포로 고르기 30초 → 경주 약 80초(서킷 한 바퀴 4,000m)')
open(P, 'w', encoding='utf-8').write(s)

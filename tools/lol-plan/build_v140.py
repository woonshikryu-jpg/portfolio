# v139 -> v140: 4-1 포로 경주 — 결승 직선 역전 폭 키움: 들어설 때 남은 체력이 끝까지 스퍼트, 바람을 맞아 체력이 빠진 포로는 직선 뒤쪽에서 눈에 띄게 처짐
import os
os.chdir(os.path.join(os.path.dirname(__file__), '..', '..'))
s = open('versions/lol-plan-v139.html', encoding='utf-8').read()
s = s.replace('v139</title>', 'v140</title>')
def rep(a, b):
    global s
    assert s.count(a) == 1, a[:60]
    s = s.replace(a, b)
rep('모든 포로가 남은 기운 · 체력을 결승선에서 0이 되게 다 쏟음. 아껴 둔 포로일수록 빠르고,',
    '모든 포로가 남은 기운 · 체력을 결승선에서 0이 되게 다 쏟음. 아껴 둔 포로일수록 끝까지 빠르고, 앞에서 바람을 맞느라 체력이 빠진 포로는 직선 뒤쪽으로 갈수록 눈에 띄게 처짐(최대 −40%) — 뒤에서 이긴 판의 절반은 1초 넘게 앞서 들어옴.')
s = s.replace('lol-plan-v139', 'lol-plan-v140')
open('versions/lol-plan-v140.html', 'w', encoding='utf-8').write(s)

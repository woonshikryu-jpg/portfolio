# v131 -> v132: 4-1 포로 경주 — 숨참(💦) 표시를 빼고, 기운은 온보드 카메라에서만 보이게(F1 온보드 배터리 잔량처럼)
import os
os.chdir(os.path.join(os.path.dirname(__file__), '..', '..'))
s = open('versions/lol-plan-v131.html', encoding='utf-8').read()
s = s.replace('v131</title>', 'v132</title>')
def rep(a, b):
    global s
    assert s.count(a) == 1, a[:60]
    s = s.replace(a, b)
rep('숫자는 보이지 않고, 기운이 바닥나면 내 포로가 숨차 보임(💦). 그때 줘야 손해가 없고, 힘이 넘칠 때 주면 거의 남김',
    '기운은 <b>온보드 카메라에서만</b> 보임(F1 온보드의 배터리 잔량처럼). 내 포로 온보드로 넘겨 바닥일 때 줘야 손해가 없고, 남아 있을 때 주면 거의 남김')
rep('<b>경주 중에는 기운 · 체력이 보이지 않음</b> — 결과가 미리 읽히면 예상하는 재미가 사라지므로, 누가 얼마나 남겼는지는 결과 화면에서만 공개',
    '<b>경주 중에 체력은 보이지 않고, 기운은 온보드 화면에서만 보임</b> — 결과가 미리 읽히면 예상하는 재미가 사라지므로, 누가 체력을 얼마나 남겼는지는 결과 화면에서만 공개')
s = s.replace('lol-plan-v131', 'lol-plan-v132')
open('versions/lol-plan-v132.html', 'w', encoding='utf-8').write(s)
print('ok')

# v134 -> v135: 4-1 포로 경주 — 뒷심은 선두 그룹 꼬리를 따라가다 막판에 넘음, 체력을 다 쓰면 기운도 못 씀(길막으로만 자리를 지킴)
import os
os.chdir(os.path.join(os.path.dirname(__file__), '..', '..'))
s = open('versions/lol-plan-v134.html', encoding='utf-8').read()
s = s.replace('v134</title>', 'v135</title>')
def rep(a, b):
    global s
    assert s.count(a) == 1, a[:60]
    s = s.replace(a, b)
rep('<b>뒷심</b>(추입): 후미에서 아꼈다가 2바퀴째 따라붙어 결승 직전에 넘음', '<b>뒷심</b>(추입): 선두 그룹 꼬리를 놓치지 않게 따라가다 결승 직전에 한꺼번에 넘음')
rep('앞에서 달린 만큼 대가를 치르니 누가 이겨도 납득됨', '체력은 다시 차지 않고, <b>다 쓰면 기운도 못 써서</b> 좁은 길에서 길막으로만 자리를 지켜야 함. 앞에서 달린 만큼 대가를 치르니 누가 이겨도 납득됨')
rep('2바퀴째 따라붙어 결승 직전에 치고 올라옵니다.', '후반에 따라붙어 결승 직전에 치고 올라옵니다.')
rep('<b>2바퀴째엔 남은 체력이 그대로 속도 차이</b>', '<b>경주 절반이 지난 후반엔 남은 체력이 그대로 속도 차이(최대 ±20%)</b>')
s = s.replace('lol-plan-v134', 'lol-plan-v135')
open('versions/lol-plan-v135.html', 'w', encoding='utf-8').write(s)
print('ok')

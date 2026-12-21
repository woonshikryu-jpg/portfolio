"""시스템 명세의 데이터 표. 열마다 값 하나만 들어가므로 엑셀에 그대로 붙여 쓸 수 있다.
계수는 play2d.js의 R, WPN과 같아야 하고, check()가 cards.json(프로토타입 카드 문구)의 피해와 하나씩 맞춰 본다."""
import json, math, re, os
H = os.path.dirname(os.path.abspath(__file__))
C = {c['k']: c for c in json.load(open(H + '/cards.json', encoding='utf8'))}
B = [1, 1.2, 1.35, 1.5]; ATK = 120; WM = {'검': 1, '활': 1.35, '지팡이': 1.7}
HERO = [('전사', '검', 2450, ATK, 1, .45, 1500, 70, .7), ('궁수', '활', 2250, ATK, 1.35, .5, 1100, 70, .75), ('마법사', '지팡이', 2250, ATK, 1.7, .65, 1000, 95, 1.3)]
rnd = lambda v: math.floor(v + .5 + 1e-9)
F = []   # 효과: 카드, 효과 이름, 분류, 발동 조건, 주기, 지속, 개수, 기준 능력치, 기준값, 무기 배율, 계수, 비고
def d(k, n, kind, when, coef, cyc='', dur='', cnt=1, note='', base='공격력', bv=ATK, wm=None):
    F.append([k, C[k]['name'], n, kind, when, cyc, dur, cnt, base, bv, WM.get(C[k]['w'], 1) if wm is None and C[k]['t'] == '무기' else (wm or 1), coef, note])
def s(k, n, when, note, cyc='', dur='', cnt=''): F.append([k, C[k]['name'], n, '규칙 변경', when, cyc, dur, cnt, '', '', '', '', note])
A = '기본 공격할 때마다'; A3 = '기본 공격 3번째마다'; ON = '항상'; T = '일정 시간마다'; SK = '고유 스킬을 쓸 때'
d('sw_double', '2번째 베기', '피해', A, .8)
d('sw_spin', '회전 베기', '피해', A, 1.15, note='베는 범위가 앞쪽에서 주위 전체로 바뀜')
d('sw_dash', '돌진', '피해', T, 2.3, 1.5, note='길 위의 적 모두')
d('sw_throw', '던진 검', '피해', A3, 1.9, cnt=2, note='날아갈 때와 돌아올 때 한 번씩')
d('sw_quake', '솟는 땅', '피해', A3, 2.6, cnt=5, note='앞쪽으로 5칸 이어짐')
d('sw_clone', '분신 베기', '피해', A, .9, cnt=2, note='분신 2명이 한 번씩')
d('sw_wave', '검기', '피해', A, .8, cnt=3, note='길 위의 적을 모두 꿰뚫음. 벨 때 차는 체력 회복이 없음'); s('sw_wave', '싸움 방식', ON, '근접에서 원거리로 바뀜')
d('sw_giant', '내려찍기', '피해', A, 2.2, note='범위 2배 이상'); s('sw_giant', '받는 피해', ON, '30% 감소. 검기를 함께 가지면 원거리라서 없음')
d('bw_double', '2번째 화살', '피해', A, .8)
d('bw_pierce', '꿰뚫는 화살', '피해', A, 1, note='길 위의 적을 모두 꿰뚫음')
d('bw_bounce', '튕긴 화살', '피해', '화살이 맞을 때', .75, cnt=2, note='옆의 적에게 2번 튕김')
d('bw_fan', '부채꼴 화살', '피해', A, .7, cnt=5, note='화살 1발이 5발로 바뀜')
d('bw_bomb', '폭발', '피해', '화살이 맞을 때', 1.1, note='주위의 적 모두')
d('bw_rain', '화살비', '피해', T, .6, 3, cnt=14, note='적이 몰린 곳')
d('bw_blade', '활대 베기', '피해', A, 1.9, note='주위의 적 모두를 밀어냄'); s('bw_blade', '싸움 방식', ON, '원거리에서 근접으로 바뀜'); s('bw_blade', '받는 피해', ON, '30% 감소')
d('bw_snipe', '거대한 화살', '피해', '힘을 모은 뒤', 7.5, note='약 1.5초 동안 힘을 모음. 모두 꿰뚫음')
d('st_twin', '쌍둥이 구체', '피해', A, .8, cnt=2, note='구체 1개가 2개로 바뀜')
d('st_burst', '구체 폭발', '피해', '구체가 맞을 때', .8, note='주위의 적 모두')
d('st_return', '돌아오는 구체', '피해', A, .9, cnt=2, note='갈 때와 올 때 한 번씩. 적을 꿰뚫음')
d('st_orbit', '맴도는 구체', '피해', '구체에 닿을 때', .75, .2, cnt=4, note='구체 4개가 주위를 돎')
d('st_split', '작은 구체', '피해', '구체가 맞을 때', .7, cnt=6, note='6개로 갈라짐')
d('st_beam', '광선', '피해', A, 1.3, note='구체가 광선으로 바뀜. 길 위의 적 모두')
d('st_blade', '마법 검', '피해', A, 1.7); d('st_blade', '추가 폭발', '피해', A, .9); s('st_blade', '싸움 방식', ON, '원거리에서 근접으로 바뀜'); s('st_blade', '받는 피해', ON, '30% 감소')
d('st_hole', '지나가는 피해', '지속 피해', '구체에 닿을 때', .5, .2, 1.6, note='닿아 있는 동안 0.2초마다'); d('st_hole', '마지막 폭발', '피해', '구체가 사라질 때', 3.4, note='구체 하나에 한 번')
d('sw_counter', '반격', '피해', '맞을 때', 1.1, .6, note='0.6초에 한 번까지. 주위의 적 모두')
d('bw_homing', '쫓는 화살', '피해', A3, .6, cnt=3, note='적을 끝까지 쫓아감')
d('st_chain', '튕긴 구체', '피해', '구체가 맞을 때', .65, cnt=2, note='옆의 적에게 2번 튕김')
def burn(k): d(k, '화상', '지속 피해', '파티의 공격이 맞을 때', .35, 1, 3, note='값은 1초 피해')
def ice(k): s(k, '빙결(일반 적)', '2번 맞을 때', '적이 멈춤', dur=2); s(k, '빙결(보스)', '5번 맞을 때', '보스가 멈춤', dur=1)
def zap(k): d(k, '튄 번개', '피해', '파티의 공격이 맞을 때', .45, cnt=3, base='맞힌 공격의 피해', note='옆의 적 3마리. 기준값은 전사의 기본 공격')
burn('el_fire'); d('el_fire', '불탄 적 폭발', '피해', '불탄 적이 죽을 때', .8)
ice('el_frost'); d('el_frost', '얼음 파편', '피해', '언 적이 죽을 때', .6)
zap('el_bolt')
burn('el_meteor'); d('el_meteor', '운석', '피해', T, 2.2, 4, cnt=4)
ice('el_nova'); d('el_nova', '서리 폭발', '피해', T, 1.3, 5, note='맞은 적 모두 빙결')
zap('el_sky'); d('el_sky', '낙뢰', '피해', T, 1.7, 3, cnt=6)
zap('el_judge'); d('el_judge', '벼락', '피해', T, 2.6, 4, note='화면의 적 모두')
d('el_storm', '회오리', '지속 피해', '회오리에 닿을 때', 2.4, 1, cnt=3, note='값은 1초 피해. 닿은 풀숲에 불이 번짐'); burn('el_storm')
d('el_spear', '얼음 창', '피해', T, 1.6, 3, cnt=8, note='나란히 날아가며 꿰뚫음. 물웅덩이를 얼림'); ice('el_spear')
for n, c, cnt, cy in [('강철 돌격', 2.2, 1, ''), ('회오리 베기', .5, 7, .2), ('후퇴 사격', 1.25, 7, ''), ('마력 탄막', .85, 8, ''), ('별의 낙하', 3.6, 1, '')]:
    d('sk_echo', n + ' 반복', '피해', SK, round(c * .6, 3), cy, cnt=cnt, note='원래 피해의 60%')
s('sk_wide', '스킬 범위', ON, '강철 돌격, 회오리 베기, 별의 낙하의 범위 55% 증가'); s('sk_wide', '후퇴 사격 화살', ON, '7발이 13발로 늘어남', cnt=13); s('sk_wide', '마력 탄막 구체', ON, '8개가 12개로 늘어남', cnt=12)
d('sk_zone', '장판', '지속 피해', SK, .35, .5, 5, note='파티의 속성이 장판에도 붙음')
d('sk_burst', '연쇄 폭발', '피해', '고유 스킬이 맞을 때', 1.2, note='맞은 적마다 한 번. 주위의 적 모두')
d('sk_rage', '솟는 땅', '피해', '강철 돌격이 끝날 때', 3, note='사방의 적 모두'); s('sk_rage', '끌어당김', '회오리 베기를 쓰는 동안', '넓은 곳의 적을 빨아들임')
s('sk_hunt', '속사 추가 화살', '속사가 다 쌓였을 때', '1발이 2발로 늘어남', cnt=2); d('sk_hunt', '화살비', '피해', '속사가 다 쌓인 뒤 3번째 공격마다', .7, cnt=9)
d('sk_star', '추가 별', '피해', '별의 낙하를 쓸 때', 2.6, cnt=2, note='별 1개가 3개로 늘어남'); s('sk_star', '마력 탄막 구체', ON, '8개가 14개로 늘어남', cnt=14)
for k, w, cy, cnt in [('al_follow', '주인공 공격 3번마다', '', 1), ('al_all', T, 5, 6)]:
    for h in HERO: d(k, h[0] + ' 동료 공격', '피해', w, 1, cy, cnt=cnt, base='동료 공격력', bv=h[7])
d('al_thorn', '가시 파동', '피해', T, .8, 4, note='맞은 적을 밀어냄')
for h in HERO: d('al_guard', f'보호막({h[0]})', '보호막', T, .2, 10, base='최대 체력', bv=h[2], note='깨진 뒤 10초가 지나야 다시 생김')
d('al_guard', '보호막 폭발', '피해', '보호막이 깨질 때', 1.6, note='맞은 적을 밀어냄')
for h in HERO:
    d('hp_thorn', f'가시({h[0]})', '피해', '맞을 때', .08, .5, base='최대 체력', bv=h[2], note='0.5초에 한 번까지. 주위의 적 모두')
    d('hp_leech', f'체력 회복({h[0]})', '회복', '적을 쓰러뜨릴 때', .01, base='최대 체력', bv=h[2])
    d('hp_quake', f'땅 울림({h[0]})', '피해', T, .18, 4, base='최대 체력', bv=h[2], note='주위의 적 모두')
    d('hp_revive', f'다시 일어나는 폭발({h[0]})', '피해', '체력이 0이 될 때', .8, base='최대 체력', bv=h[2], note='한 전투에 1번, 체력 50%로 일어남')
    d('hp_titan', f'충격파({h[0]})', '피해', A, .08, base='최대 체력', bv=round(h[2] * 1.6), note='최대 체력이 60% 늘어난 뒤의 값')
d('al_merc', '용병 창', '피해', A, 1.2, .7, note='원거리. 길 위의 적을 모두 꿰뚫음. 보스의 약점 속성')
d('al_king', '용병 대장 창', '피해', A, 1.7, .7, note='원거리. 길 위의 적을 모두 꿰뚫음. 보스의 약점 속성'); d('al_king', '약점 폭발', '피해', T, 1.3, 5, note='보스의 약점 속성')
F.sort(key=lambda r: list(C).index(r[0]))
g = lambda v: v if isinstance(v, str) else f'{v:g}'
def row(r):
    v = [rnd(r[9] * r[10] * r[11] * b) if r[11] != '' else '' for b in B]
    return [str(x) if isinstance(x, str) else g(x) for x in r[:12] + v + r[12:]]
CARD = (['증강체 카드 ID', '증강체 카드 이름', '종류', '무기', '등급', '전투당 최대', '후반 강화', '바뀌는 모습'], [[k, c['name'], c['t'], c['w'], c['g'], '1', '적용' if any(f[0] == k and f[11] != '' for f in F) else '없음', c['desc'].replace('. ', ', ')] for k, c in C.items()])
EFF = (['증강체 카드 ID', '증강체 카드 이름', '효과', '분류', '발동 조건', '주기(초)', '지속(초)', '개수', '기준 능력치', '기준값', '무기 배율', '계수', '값(×1)', '값(×1.2)', '값(×1.35)', '값(×1.5)', '비고'], [row(r) for r in F])
HER = (['캐릭터', '무기', '최대 체력', '공격력', '무기 배율', '공격 간격(초)', '기본 공격 피해', '동료 체력', '동료 공격력', '동료 공격 간격(초)'], [[g(x) for x in (*h[:6], rnd(h[3] * h[4]), *h[6:])] for h in HERO])
PICK = (['선택 번호', '시점', '깬 웨이브', '후반 강화(배)'], [['1', '챕터 시작', '0', '1'], ['2', '초반', '3', '1.2'], ['3', '중반', '7', '1.35'], ['4', '보스 직전', '11', '1.5']])
def check():
    assert set(r[0] for r in F) == set(C)
    for k, c in C.items():
        have = {rnd(r[9] * r[10] * r[11]) for r in F if r[0] == k and r[11] != ''}
        want = {int(x) for l in c['lines'] for x in re.findall(r'(\d+) (?:피해|흡수)', l)}
        assert want <= have, (k, want, have)
    assert all(len(r) == 17 for r in EFF[1])
check()
if __name__ == '__main__': print(len(CARD[1]), len(EFF[1]))

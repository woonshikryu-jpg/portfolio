"""설명 카드 위에 넣는 그림(사용자 2026-12-22: 너무 글이다, 그림이 있으면 설명이 쉬워지고 글을 강조할 필요도 없다).
PICS[칸 번호] = 카드마다 그림 하나. DROP = 그림으로 충분해서 아래 설명 상자를 뺀 칸"""
W, I, S_ = 'img2d/web/', 'img2d/icon/', 'img2d/shot/'
def st(*sp, bg='g', chip='', extra=''):   # 무대: (그림, 왼쪽 %, 아래 %, 높이 %)
    im = ''.join(f'<img src="{W}{f}.webp" alt="" style="left:{x}%;bottom:{y}%;height:{h}%">' for f, x, y, h in sp)
    return f'<div class="pc pc-{bg}">{im}{extra}{f"<span class=pc-c>{chip}</span>" if chip else ""}</div>'
def ph(f, chip='', pos='center', d=S_): return f'<div class="pc"><img class="pc-ph" src="{d}{f}.webp?v=90" alt="" style="object-position:{pos}">{f"<span class=pc-c>{chip}</span>" if chip else ""}</div>'
def ics(*k, chip='', dim=(), cls='', bg='n'): return f'<div class="pc pc-{bg}"><div class="pc-i n{len(k)} {cls}">' + ''.join(f'<img src="{I}{x}.webp" alt="" class="{"dim" if x in dim else ""}">' for x in k) + f'</div>{f"<span class=pc-c>{chip}</span>" if chip else ""}</div>'
def ring(v, u='%', c='b', sub=''): return f'<div class="pc pc-l"><div class="pc-r {c}" style="--v:{v}"><b>{v}{u}</b></div>{f"<span class=pc-c>{sub}</span>" if sub else ""}</div>'
def big(a, b='', c=''): return f'<div class="pc pc-l"><div class="pc-b {c}"><b>{a}</b><small>{b}</small></div></div>'
def bars(*r): return '<div class="pc pc-l"><div class="pc-h">' + ''.join(f'<div class="{c}"><small>{l}</small><i style="width:{w}%"></i><b>{v}</b></div>' for l, w, v, c in r) + '</div></div>'
def cols(*r): return '<div class="pc pc-l"><div class="pc-v">' + ''.join(f'<div><b>{v}</b><i style="height:{h}%" class="{c}"></i><small>{l}</small></div>' for l, h, v, c in r) + '</div></div>'
def gr(*g, sub=''): return '<div class="pc pc-l"><div class="pc-g">' + ''.join(f'<span class="{dict(일반="c",희귀="r",전설="e")[x]}">{x}</span>' for x in g) + f'</div>{f"<span class=pc-c>{sub}</span>" if sub else ""}</div>'
def path(n, on, last=''): return '<div class="pc pc-l"><div class="pc-p">' + '<i></i>'.join(f'<b class="{"on" if j < on else ""}{" bo" if last and j == n - 1 else ""}">{last if last and j == n - 1 else ""}</b>' for j in range(n)) + '</div></div>'
BAN = '<svg class="pc-x" viewBox="0 0 100 100"><circle cx="50" cy="50" r="42"/><path d="M21 21L79 79"/></svg>'
PARTY = (('hero', 30, 12, 62), ('ally_archer', 10, 20, 54), ('ally_mage', 52, 20, 54)); FOE = (('ember_spirit', 78, 40, 26), ('ember_spirit', 84, 14, 26), ('ember_spirit', 72, 8, 22))
PICS = {
 '1-3': [st(('hero', 38, 10, 66), extra='<u class="up" style="left:12%;top:20%">체력 ↑</u><u class="up" style="right:8%;top:14%">공격력 ↑</u><u class="up" style="right:10%;bottom:16%">미니게임</u>'), bars(('올린 수치', 92, '오름', 'g'), ('실제 공격', 58, '그대로', 'r')), ics('cs_volley', 'cs_star', 'hp_leech', chip='매일 숙제', cls='ck') , bars(('다운로드', 38, '30% ↓', 'r'), ('수익', 88, '57% ↑', 'g'))],
 '1-4': [st(*PARTY, *FOE, chip='자동'), ph('bow3'), ph('v2', d='img2d/value/')],
 '2-1': [ph('pick'), ph('bow4')],
 '2-2': ['<div class="pc"><img class="pc-ph" src="img2d/ref/soulstrike_growth.webp?v=2" alt="소울 스트라이크의 성장 화면: 기본 공격력과 기본 생명력을 훈련으로 올립니다"></div>', ph('pick3', d='img2d/value/'), ics('sw_wave', 'el_frost', 'al_merc', 'bw_fan', 'st_beam', 'el_meteor', 'hp_titan', 'sk_star', dim=('st_beam', 'hp_titan', 'sk_star'), chip='도감', cls='sm')],
 '3-5': [gr('일반', '희귀', '전설', sub='모두 33%'), ring(80), gr('일반', '일반', '희귀', '희귀', sub='이 조합에 맞춤'), cols(('시작', 42, '1', 'a'), ('3', 56, '1.2', 'a'), ('7', 72, '1.35', 'a'), ('11', 92, '1.5', 'o'))],
 '3-7': [big('10초', '한 번 고르는 시간'), ics('el_fire', 'el_frost', 'el_bolt'), ph('v1', d='img2d/value/')],
 '3-8': [st(('hero', 8, 14, 58), ('boss_ember_lord', 58, 8, 84), extra='<u class="hit" style="left:38%;top:20%">+50%</u>'), bars(('냉기 전설', 92, '105', 'b'), ('화염 신화', 86, '100', 'r')), bars(('냉기 신화', 96, '150', 'b'), ('냉기 전설', 67, '105', 'b2'))],
 '3-9': [ph('pick', pos='left'), st(*PARTY, *FOE, chip='자동 선택 켜짐'), st(('hero', 38, 12, 62), extra='<svg class="loop" viewBox="0 0 200 110"><path d="M40 78a66 40 0 1 1 26 14"/><path d="M52 104L64 92 52 80"/></svg>', chip='자동 파밍')],
 '3-11': [ring(50, c='o'), ics('el_spear', 'sw_wave', 'bw_fan', chip='챕터마다 따로 저장', cls=''), st(('hero', 14, 10, 66), ('ally_archer', 58, 12, 60), extra='<svg class="loop" viewBox="0 0 200 110"><path d="M84 40h34M106 28l14 12-14 12M118 72H84M96 60L82 72l14 12"/></svg>'), big('↻', '다시 뽑기, 이어 하기')],
 '3-12': [ics('sw_wave', 'bw_fan', 'st_beam', 'el_frost', 'hp_titan', 'al_merc', cls='sm'), st(('merc_fire', 10, 10, 66), ('merc_bolt', 56, 10, 66), extra=BAN, bg='n2')],
 '4-2': [ph('bow3'), ph('f_ice'), ics('cs_whirl', 'cs_star', 'cs_volley'), st(('hero', 6, 10, 46), ('hero', 38, 6, 88), extra='<svg class="loop" viewBox="0 0 200 110"><path d="M54 60h18M64 50l10 10-10 10"/></svg>'), st(('hero', 10, 12, 60), ('merc_ice', 54, 12, 66))],
 '4-4': [ics('sw_wave', 'el_frost', 'al_merc', 'bw_fan', 'st_beam', 'el_meteor', 'hp_titan', 'sk_star', dim=('st_beam', 'hp_titan', 'sk_star'), cls='sm'), st(('merc_ice', 6, 10, 62), ('merc_fire', 36, 8, 72), ('merc_bolt', 68, 10, 62), bg='n2'), f'<div class="pc pc-l"><div class="rec-c"><b>잿불의 숲 클리어</b><div><img src="{I}bw_double.webp"><img src="{I}el_frost.webp"><img src="{I}bw_fan.webp"><img src="{I}el_nova.webp"></div><small>15 / 15 웨이브</small></div></div>'],
 '4-6': [ph('bow4'), ics('bw_double', 'el_frost', 'bw_fan', 'el_nova')],
 '5-1': [st(('ally_archer', 38, 12, 64), chip='자동 선택'), ics('el_frost', 'el_nova', 'el_spear'), ics('sw_wave', 'el_frost', 'al_merc', 'bw_fan', 'st_beam', 'el_meteor', 'hp_titan', 'sk_star', dim=('st_beam', 'hp_titan', 'sk_star'), cls='sm'), st(('ally_archer', 8, 26, 50), ('hero', 37, 40, 56), ('ally_mage', 68, 18, 50), extra='<div class="pod"><i>2</i><i>1</i><i>3</i></div>', bg='n2')],
 '5-2': ['<div class="pc pc-l"><div class="tog"><b>자동 선택</b><i></i></div></div>', ics('at_sword', 'cs_dash', 'cs_whirl', 'al_follow', chip='저장한 세팅')],
 '5-3': [st(('boss_ember_lord', 30, 6, 88), extra=f'<img src="{I}el_frost.webp" style="right:8%;top:12%;height:34%">'), ics('el_frost', 'bw_fan', 'al_merc'), st(('hero', 8, 14, 58), ('boss_ember_lord', 58, 8, 84), extra='<u class="hit" style="left:36%;top:20%">+50%</u>')],
 '5-4': [ics('sw_wave', 'el_frost', 'al_merc', 'bw_fan', 'st_beam', 'el_meteor', 'hp_titan', 'sk_star', dim=('sk_star',), chip='처음 봄', cls='sm nw'), st(('merc_ice', 6, 10, 62), ('merc_fire', 36, 8, 72), ('merc_bolt', 68, 10, 62), bg='n2')],
 '5-5': [st(('hero', 12, 12, 62), ('hero', 58, 12, 62), extra='<u class="eq">=</u>', bg='n2'), ics('cs_dash', 'cs_whirl', 'cs_roll', 'cs_volley', 'cs_star', 'al_follow', 'al_merc', 'al_all', cls='sm'), st(('boss_ember_lord', 2, 8, 70), ('boss_ember_lord_ice', 35, 8, 70), ('boss_ember_lord_water', 68, 8, 70), bg='n2')],
 '6-1': [ics('el_fire', 'el_frost', 'el_bolt'), ph('stage'), path(4, 3, '챕터'), ics('at_sword', 'at_bow', 'at_staff')],
 '6-2': [ring(50), ring(60), ring(50, c='o'), big('=', '과금 전환율 유지')],
 '6-4': [path(4, 1), path(4, 4), path(4, 4, '보스'), big('+', '다른 방치형 RPG에도')],
 'C-2': [st(*[('ember_spirit', x, y, 30) for x, y in ((4, 44), (20, 12), (34, 50), (50, 16), (64, 48), (80, 14))]), st(('fire_golem', 32, 8, 84), ('ember_spirit', 8, 14, 30), ('ember_spirit', 76, 14, 30)), st(('fire_archer', 10, 12, 62), ('ash_bat', 56, 40, 46)), st(('boss_ember_lord', 27, 4, 94))],
 'C-3': [ph('f_fire'), ph('f_ice'), ph('f_bolt')],
 'C-5': [ics('sw_wave', 'bw_fan', 'st_beam'), ics('el_frost', 'cs_star', 'hp_titan', 'al_merc'), ph('pick')],
 'C-7': [ph('stage'), big('1,000판', '자동으로 돌려 확인')],
 'R-1': [st(('hero', 6, 10, 42), ('hero', 27, 10, 56), ('hero', 56, 10, 74), bg='n2'), st(('hero', 10, 12, 60), ('merc_ice', 54, 12, 66), chip='용병 체험'), st(('ally_archer', 40, 12, 64), extra='<svg class="loop" viewBox="0 0 200 110"><path d="M150 30a62 42 0 1 0 8 50"/><path d="M152 10v22h-22"/></svg>'), ics('cs_dash', 'cs_whirl', 'cs_star', chip='기존 스킬 그대로')],
 'R-2': [ph('pick'), ph('bow4')],
}
def im(f, c=''): return f'<img src="{f}.webp" alt="" class="{c}">'
def node(n, t, s='', c='pk', x=''): return f'<div class="nd {c}"><span>{x or n}</span><b>{t}</b><small>{s}</small></div>'
def seg(t, *f): return f'<div class="sg"><div>{"".join(im(W + x) for x in f)}</div><i></i><small>{t}</small></div>'
TRACK = (node('1', '챕터 시작') + seg('1~3웨이브', 'ember_spirit', 'ember_spirit') + node('2', '3웨이브 뒤') + seg('4~7웨이브', 'fire_golem') + node('3', '7웨이브 뒤') + seg('8~11웨이브', 'fire_archer', 'ash_bat')
  + node('4', '11웨이브 뒤') + seg('12~14웨이브', 'fire_golem', 'ember_spirit') + node('', '보스', '', 'bs', im(W + 'boss_ember_lord')))
WIDE = {
 '3-1': f"""<div class="wd"><h5>챕터 공략<small>아직 못 깬 챕터, 증강체 4번을 직접 고릅니다</small></h5><div class="tk">{TRACK}</div></div>
  <div class="wd g2"><h5>자동 파밍<small>이미 깬 챕터, 저장한 빌드로 알아서 돕니다</small></h5><div class="fm"><div><div class="ic4">{im(I + 'bw_fan')}{im(I + 'el_frost')}{im(I + 'el_nova')}{im(I + 'al_merc')}</div><b>저장한 빌드</b></div><s></s><div>{im(S_ + 'bow3', 'pt')}<b>자동으로 반복</b></div><s></s><div><div class="ic4 rw"><em>골드</em><em>경험치</em><em>재화</em></div><b>쌓이는 보상</b></div></div></div>""",
 '3-3': """<div class="wd"><h5>한 전투의 시간<small>고르기는 짧게, 지켜보기는 길게(예시)</small></h5><div class="tm">""" + ''.join(f'<i class="p"><b>10초</b></i><i class="w" style="flex:{f}"><b>{t}</b></i>' for f, t in ((9, '약 2분'), (10, '약 2분'), (10, '약 2분'), (8, '보스까지'))) + """</div><div class="lg"><span class="p"></span>증강체를 고르는 시간, 전투가 멈춥니다<span class="w"></span>달라진 공격을 지켜보는 시간</div></div>""",
 '3-5': '<div class="g3">' + ''.join(f'<section class="{c}">{im(S_ + f)}<div><em>{g}</em><b>{t}</b><small>{d}</small></div></section>' for c, g, f, t, d in (('c', '일반', 'bow1', '동작 하나를 더합니다', '화살이 두 번 날아갑니다'), ('r', '희귀', 'bow3', '범위와 모양을 바꿉니다', '화살 다섯 발이 퍼집니다'), ('e', '전설', 'staff1', '싸움 방식을 바꿉니다', '지팡이가 마법 검이 됩니다'))) + '</div>' +
  '<div class="wd"><h5>등급 운에 따라 보스 앞에서 늘어나는 파티 피해<small>예시, 후반 강화 포함(C-5)</small></h5><div class="lk">' + ''.join(f'<div class="{c}"><small>{l}</small><i style="width:{x / 1.5:.0f}%"></i><b>+{x}%</b></div>' for l, x, c in (('일반만 4번(약 1%)', 40.4, ''), ('난이도 기준: 일반 2, 희귀 2', 63.2, 'o'), ('평균', 87.5, ''), ('전설만 4번(약 1%)', 141.4, 'e'))) + '</div></div>',
 '3-10': f'<div class="wd"><h5>한 전투는 증강체 네 번으로 방향이 바뀝니다<small>15웨이브, 노란 칸이 유저가 고르는 순간입니다</small></h5><div class="tk big">' + node('1', '출발', '약점을 보고 첫 장') + seg('1~3', 'ember_spirit', 'ember_spirit') + node('2', '방향', '쌓을지 섞을지') + seg('4~7', 'fire_golem') + node('3', '굳히기', '고른 방향을 키움') + seg('8~11', 'fire_archer', 'ash_bat') + node('4', '대비', '보스 약점에 맞춤') + seg('12~14', 'fire_golem', 'ember_spirit') + node('', '보스', '이기면 다음 챕터', 'bs', im(W + 'boss_ember_lord')) + '</div></div>',
}
PICS['3-2'] = [path(5, 4, '보스'), ics('sw_wave', 'el_fire', 'cs_star', 'hp_titan', 'al_merc'), st(('hero', 6, 14, 58), ('boss_ember_lord', 58, 8, 84), extra='<u class="up" style="left:34%;top:12%">약점: 냉기</u>'), st(('hero', 14, 10, 66), ('ally_archer', 58, 12, 60), extra='<svg class="loop" viewBox="0 0 200 110"><path d="M84 40h34M106 28l14 12-14 12M118 72H84M96 60L82 72l14 12"/></svg>')]
PICS['3-10'] = [st(('boss_ember_lord', 32, 6, 88), chip='약점: 냉기'), ics('el_frost', 'bw_fan'), ph('bow3'), ics('el_nova', 'al_merc', 'icon_x') if 0 else st(('hero', 8, 14, 58), ('boss_ember_lord', 58, 8, 84), extra=f'<img src="{I}el_nova.webp" style="left:40%;top:14%;height:34%">')]
DROP_W = {'3-10'}
def tile(im, t, x=''): return f'<li class="{x}"><span><img src="{im}.webp" alt=""></span><b>{t}</b></li>'
def board(h, c, s, items): return f'<section class="bd {c}"><h4>{h}<small>{s}</small></h4><ul>{"".join(items)}</ul></section>'
BOARD = {}   # 2-3은 표로 되돌림(사용자 2026-12-22 2시 24분). 아래는 쓰지 않는 그림판
_BOARD_OLD = {'2-3': '<div class="bds">' +
  board('그대로 둡니다', 'k', '6개', [tile(W + 'hero', '자동전투'), tile(W + 'icon_atk', '레벨과 장비'), tile(W + 'ember_spirit', '자동 파밍'), tile(I + 'el_fire', '속성 분류'), tile(S_ + 'stage', '2D 화면', 'f'), tile(W + 'ally_archer', '동료 교체')]) +
  board('더합니다', 'a', '8개', [tile(W + 'boss_ember_lord', '챕터 공략'), tile(I + 'cs_whirl', '캐릭터 고유 스킬'), tile(I + 'bw_snipe', '작전 설정'), tile(I + 'sw_wave', '증강체 카드'), tile(W + 'merc_ice', '용병 카드'), tile(I + 'st_orbit', '빌드 저장'), tile(S_ + 'bow4', '변해 가는 화면', 'f'), tile(W + 'obj_bush_fire', '필드 효과')]) +
  board('넣지 않습니다', 'x', '3개', [tile(I + 'sw_dash', '필수 조작', 'no'), tile(I + 'hp_thorn', '대가를 치르는 카드', 'no'), tile(W + 'icon_merc', '증강체 판매', 'no')]) + '</div>'}
DROP = {'2-1', '2-2', '3-7', '4-4', '5-2', '5-3', '5-4', '6-4', 'R-2'}
TXT = {'2-2': ['능력치, 스킬, 동료는 지금처럼 전투 밖에서 키웁니다(소울 스트라이크 직접 플레이 화면)', '웨이브를 깰 때마다 한 장을 고르고, 고를 때마다 공격이 바뀝니다', '증강체는 전투가 끝나면 사라지고, 처음 본 증강체는 도감에 남습니다'],
 '2-1': ['전투 중에 전략을 바꿀 변수가 적은 문제를 풉니다', '전투 장면만으로는 변화를 알기 어려운 문제를 풉니다'], '3-7': ['카드 3장 중 1장만 고릅니다', '새 캐릭터 없이 있는 속성 위에 얹습니다', '다음 공격부터 바로 달라집니다'],
 '4-4': ['처음 본 증강체도 함께 남습니다', '전투에서 본 장면이 캐릭터 모습으로 이어집니다', '고른 증강체 4개와 도달한 웨이브가 담깁니다'], '5-2': ['고르지 않아도 공격이 바뀌는 장면은 그대로 봅니다', '챕터를 시작할 때 한 번에 불러옵니다'],
 '5-3': ['적의 약점은 시작 화면에 나옵니다', '속성을 모을지, 무기를 키울지 고릅니다', '약점 속성 공격은 피해가 50% 늘어납니다'], '5-4': ['안 써 본 증강체를 골라 볼 이유가 생깁니다', '전투 밖에서도 보이는 보상입니다'],
 '6-4': ['기존 게임의 새 챕터부터 적용합니다', '6-2의 기준을 넘으면 넓힙니다', '관리자의 시험과 보스전에 씁니다', '붙일 수 있는 전투 틀로 정리합니다'], 'R-2': ['전투 중에 전략을 바꿀 변수가 적던 문제', '장면만으로는 변화를 알기 어렵던 문제']}
import re
def apply(page):
    miss = []
    for no in dict.fromkeys(list(PICS) + list(BOARD)):
        i = page.find(f'<span class="sub-no">{no}</span>'); assert i > 0, no
        e = page.index('</article>', i); seg = page[i:e]
        a = seg.index('<ol class="kb-pts'); z = seg.index('</ol>', a) + 5; ol = seg[a:z]
        if no in BOARD: seg = seg[:a] + BOARD[no] + seg[z:]
        else:
            li = ol.split('<li>'); assert len(li) - 1 == len(PICS[no]), (no, len(li) - 1, len(PICS[no]))
            for n, pic in enumerate(PICS[no], 1):
                x = li[n]
                if no in TXT: x = re.sub(r'<small class="kp-d">.*?</small>', '', x).replace('</li>', f'<small class="kp-d">{TXT[no][n - 1]}</small></li>')
                li[n] = '<li class="hp">' + pic + x
            seg = seg[:a] + ''.join(li) + seg[z:]
        if no in DROP:
            d = seg.find('<div class="dt">'); assert d > 0, no
            seg = seg[:d] + '</div>' * (seg[d:].count('</div>') - seg[d:].count('<div'))
        page = page[:i] + seg + page[e:]
    for no, h in WIDE.items():   # 넓은 도표: 핵심 카드 바로 아래
        i = page.find(f'<span class="sub-no">{no}</span>'); a = page.index('<ol class="kb-pts', i); z = page.index('</ol>', a) + 5
        page = page[:z] + '<!--W-->' + page[z:]; e = page.index('</article>', i); k = page.find('<div class="dt">', z)
        page = page.replace('<!--W-->', f'<div class="wds">{h}</div>', 1)
        if no in DROP_W:
            e = page.index('</article>', i); d = page.find('<div class="dt">', i, e)
            if d > 0: seg_ = page[d:e]; page = page[:d] + '</div>' * (seg_.count('</div>') - seg_.count('<div')) + page[e:]
    return page

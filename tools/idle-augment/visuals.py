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
 '2-2': ['<div class="pc"><img class="pc-ph" src="img2d/ref/soulstrike_growth.webp?v=2" alt="소울 스트라이크의 성장 화면: 기본 공격력과 기본 생명력을 훈련으로 올립니다"></div>', ph('pick3', d='img2d/value/'), ics('sw_wave', 'el_frost', 'al_merc', 'bw_fan', 'st_beam', 'el_meteor', 'hp_titan', 'sk_star', dim=('st_beam', 'hp_titan', 'sk_star'), chip='도감', cls='sm')],
}
def im(f, c=''): return f'<img src="{f}.webp" alt="" class="{c}">'
def node(n, t, s='', c='pk', x=''): return f'<div class="nd {c}"><span>{x or n}</span><b>{t}</b><small>{s}</small></div>'
def seg(t, *f): return f'<div class="sg"><div>{"".join(im(W + x) for x in f)}</div><i></i><small>{t}</small></div>'
TRACK = (node('1', '출발', '챕터 시작') + seg('1~3웨이브', 'ember_spirit', 'ember_spirit') + node('2', '방향', '3웨이브 뒤') + seg('4~7웨이브', 'fire_golem') + node('3', '굳히기', '7웨이브 뒤') + seg('8~11웨이브', 'fire_archer', 'ash_bat')
  + node('4', '대비', '11웨이브 뒤') + seg('12~14웨이브', 'fire_golem', 'ember_spirit') + node('', '보스', '15웨이브', 'bs', im(W + 'boss_ember_lord')))
WIDE = {
 '1-2': '<div class="dn"><div><small>방치형 RPG 다운로드</small><b class="r">30%<i>감소</i></b></div><div><small>인앱구매 수익</small><b class="g">57%<i>증가</i></b></div><p>최근 12개월, 전년 대비<br>출처: 센서타워(인벤, 2026년 11월)</p></div>',
 '3-1': f'<div class="wd"><h5>한 전투, 15웨이브<small>노란 칸이 유저가 증강체를 고르는 순간입니다</small></h5><div class="tk big">{TRACK}</div></div>',
 '3-3': '<div class="wd"><h5>등급 운에 따라 보스 앞에서 늘어나는 파티 피해<small>예시, 후반 강화 포함(C-4)</small></h5><div class="lk">' + ''.join(f'<div class="{c}"><small>{l}</small><i style="width:{x / 1.5:.0f}%"></i><b>+{x}%</b></div>' for l, x, c in (('일반만 4번(약 1%)', 40.4, ''), ('난이도 기준: 일반 2, 희귀 2', 63.2, 'o'), ('평균', 87.5, ''), ('전설만 4번(약 1%)', 141.4, 'e'))) + '</div></div>',
}
import re
DROP, DROP_W, BOARD = {'2-2'}, set(), {}
TXT = {'2-2': ['능력치, 스킬, 동료는 지금처럼 전투 밖에서 키웁니다(소울 스트라이크 직접 플레이 화면)', '웨이브를 깰 때마다 한 장을 고르고, 고를 때마다 공격이 바뀝니다', '증강체는 전투가 끝나면 사라지고, 처음 본 증강체는 도감에 남습니다']}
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
        i = page.find(f'<span class="sub-no">{no}</span>'); a = page.index('class="kb-msg', i); z = page.index('</p>', a) + 4
        page = page[:z] + '<!--W-->' + page[z:]; e = page.index('</article>', i); k = page.find('<div class="dt">', z)
        page = page.replace('<!--W-->', f'<div class="wds">{h}</div>', 1)
        if no in DROP_W:
            e = page.index('</article>', i); d = page.find('<div class="dt">', i, e)
            if d > 0: seg_ = page[d:e]; page = page[:d] + '</div>' * (seg_.count('</div>') - seg_.count('<div')) + page[e:]
    return page

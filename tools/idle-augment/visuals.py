"""설명 카드 위에 넣는 그림(사용자 2026-12-22: 너무 글이다, 그림이 있으면 설명이 쉬워지고 글을 강조할 필요도 없다).
PICS[칸 번호] = 카드마다 그림 하나. DROP = 그림으로 충분해서 아래 설명 상자를 뺀 칸"""
W, I, S_ = 'img2d/web/', 'img2d/icon/', 'img2d/shot/'
def st(*sp, bg='g', chip='', extra=''):   # 무대: (그림, 왼쪽 %, 아래 %, 높이 %)
    im = ''.join(f'<img src="{W}{f}.webp" alt="" style="left:{x}%;bottom:{y}%;height:{h}%">' for f, x, y, h in sp)
    return f'<div class="pc pc-{bg}">{im}{extra}{f"<span class=pc-c>{chip}</span>" if chip else ""}</div>'
def ph(f, chip='', pos='center', d=S_): return f'<div class="pc"><img class="pc-ph" src="{d}{f}.webp?v=128" alt="" style="object-position:{pos}">{f"<span class=pc-c>{chip}</span>" if chip else ""}</div>'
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
 '1-2': [ph('auto'), ph('fail', pos='left'), ph('retry')],
}
def im(f, c=''): return f'<img src="{f}.webp" alt="" class="{c}">'
def node(n, t, s='', c='pk', x=''): return f'<div class="nd {c}"><span>{x or n}</span><b>{t}</b><small>{s}</small></div>'
def seg(t, *f): return f'<div class="sg"><div>{"".join(im(W + x) for x in f)}</div><i></i><small>{t}</small></div>'
TRACK = (seg('기존 웨이브', 'ember_spirit', 'fire_golem') + node('', '첫 도전', '증강체 없음', 'bs', im(W + 'boss_ember_lord')) + '<div class="sg"><i></i><small>패배</small></div>'
  + '<div class="sg"><i></i><small>패배</small></div>'.join(node(str(n), f'{n + 1}번째 도전', f'증강체 {n}장') for n in (1, 2, 3, 4)))
WIDE = {
 '2-2': '<div class="dn"><div><small>방치형 RPG 다운로드</small><b class="r">30%<i>감소</i></b></div><div><small>인앱구매 수익</small><b class="g">57%<i>증가</i></b></div><p>최근 12개월, 전년 대비<br>출처: 센서타워(인벤, 2026년 11월)</p></div>',
 '3-1': f'<div class="wd"><h5>질 때마다 고를 수 있는 증강체가 1장씩 늘어납니다<small>어떤 증강체를 쓸지는 도전할 때마다 전부 새로 고릅니다</small></h5><div class="tk big">{TRACK}</div></div>',
 '3-3': '<div class="wd"><h5>증강체가 많을수록 늘어나는 파티 피해<small>세 등급의 평균, 예시(상세 문서 C-4)</small></h5><div class="lk">' + ''.join(f'<div class="{c}"><small>{l}</small><i style="width:{x}%"></i><b>+{x}%</b></div>' for l, x, c in (('증강체 1장', 17, ''), ('증강체 2장', 35, 'o'), ('증강체 3장', 52, 'o'), ('증강체 4장', 69, 'e'))) + '</div></div>',
}
def pf(c, t, s): return f'<div class="pf {c}"><b>{t}</b><small>{s}</small></div>'
AR = '<i class="pf-a">→</i>'
WIDE['3-5'] = ('<div class="wd"><h5>결제한 뒤의 플레이 흐름<small>비율은 프로토타입 시험 결과</small></h5><div class="pfr">' + AR.join((
    pf('x', '보스에 막힘', '능력치 100%, 첫 도전 4%'), pf('p', '결제와 성장', '장비, 동료, 레벨'), pf('g', '첫 도전에 돌파', '능력치 200%, 87%'), pf('', '연속 돌파', '증강체 없이 자동전투'), pf('x', '다시 막힘', '새 보스 기준 140%, 26%'), pf('y', '증강체 1장', '2번째 도전까지 83%')))
  + '</div><p class="pf-n"><b>그다음 선택</b>증강체로 계속 도전하거나, 다시 결제해 첫 도전에 깨는 능력치까지 키웁니다</p></div>')
import re
DROP, DROP_W, BOARD = {'1-2'}, set(), {}
TXT = {'1-2': ['지금처럼 자동 파밍을 하다가, 보스 아이콘을 누르면 보스가 등장합니다', '질 때마다 1장씩 늘어난 증강체를 전부 새로 고릅니다. 고르는 동안에도 자동 파밍은 계속됩니다', '보스 아이콘을 누르면 달라진 공격 방식으로 보스전부터 다시 싸웁니다. 이기면 증강체는 사라집니다']}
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

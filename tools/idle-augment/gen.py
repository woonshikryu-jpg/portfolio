import json
import re, html

MAIN = open('main.md', encoding='utf8').read()
CHAP = open('chapter.md', encoding='utf8').read()

def inline(t):
    t = t.replace('\\~', '~')
    t = html.escape(t, quote=False)
    t = re.sub(r'\[([^\]]+)\]\(&lt;(.+?)&gt;\)', r'<a href="\2" target="_blank" rel="noopener">\1</a>', t)
    t = re.sub(r'\[([^\]]+)\]\(([^)]+)\)', r'<a href="\2" target="_blank" rel="noopener">\1</a>', t)
    t = re.sub(r'\*\*(.+?)\*\*', r'<b>\1</b>', t)
    t = re.sub(r'\*(.+?)\*', r'<i>\1</i>', t)
    return t

BADGE = {
    '일반': 'g-common', '희귀': 'g-rare', '전설': 'g-legend', '희귀 이상': 'g-rare',
    '유지': 'k-keep', '추가': 'k-add', '넣지 않음': 'k-no',
    '실패': 'r-fail', '성공 (목표 시간)': 'r-ok', '여유 있게 성공': 'r-good',
}

def cell(t, head=False):
    raw = t.strip()
    c = inline(raw)
    if not head:
        if raw in BADGE:
            c = f'<span class="badge {BADGE[raw]}">{c}</span>'
        else:
            for k in ('실패', '여유 있게 성공', '성공 (목표 시간)'):
                if raw.startswith(k):
                    c = f'<span class="badge {BADGE[k]}">{inline(k)}</span>' + inline(raw[len(k):])
                    break
    return c

def table(lines):
    rows = [[c for c in l.strip().strip('|').split(' | ')] for l in lines]
    rows = [[c.strip() for c in r] for r in rows]
    head, body = rows[0], rows[2:]
    n = len(head)
    cls = 'tbl' + (' wide' if n >= 5 else '')
    out = [f'<div class="tblwrap"><table class="{cls}"><thead><tr>']
    out += [f'<th>{cell(h, True)}</th>' for h in head]
    out.append('</tr></thead><tbody>')
    for r in body:
        nob = head[0] == '속성'
        out.append('<tr>' + ''.join(f'<td>{inline(c) if nob else cell(c)}</td>' for c in r) + '</tr>')
    out.append('</tbody></table></div>')
    return ''.join(out)

def blocks(text):
    """convert markdown body (no headings) to html blocks"""
    lines = text.split('\n')
    out, i = [], 0
    while i < len(lines):
        l = lines[i]
        if not l.strip():
            i += 1; continue
        if l.startswith('|'):
            tl = []
            while i < len(lines) and lines[i].startswith('|'):
                tl.append(lines[i]); i += 1
            out.append(table(tl)); continue
        if re.match(r'^- ', l):
            items = []
            while i < len(lines) and lines[i].startswith('- '):
                items.append(lines[i][2:]); i += 1
            out.append('<ul class="list">' + ''.join(f'<li>{li(x)}</li>' for x in items) + '</ul>'); continue
        if re.match(r'^\d+\. ', l):
            items = []
            while i < len(lines) and re.match(r'^\d+\. ', lines[i]):
                items.append(re.sub(r'^\d+\. ', '', lines[i])); i += 1
            out.append('<ol class="steps">' + ''.join(f'<li><span>{li(x)}</span></li>' for x in items) + '</ol>'); continue
        if l.endswith('\\') and i + 1 < len(lines):
            m = re.match(r'^\*\*(.+?)\*\*\\$', l)
            body = lines[i + 1]
            if m:
                out.append(f'<div class="callout"><h4>{inline(m.group(1))}</h4><p>{inline(body)}</p></div>')
            else:
                out.append(f'<p>{inline(l[:-1])}<br>{inline(body)}</p>')
            i += 2; continue
        m = re.match(r'^\*\*(.+)\*\*$', l.strip())
        if m:
            out.append(f'<p class="lead"><b>{inline(m.group(1))}</b></p>'); i += 1; continue
        m = re.match(r'^#### (.+?)(?: \| (.+))?$', l)   # 묶음 제목과 한 줄 설명(사용자 2026-12-22: 표가 이어지는데 구분 제목과 설명이 없다)
        if m:
            out.append(f'<div class="bh"><b>{inline(m.group(1))}</b>' + (f'<span>{inline(m.group(2))}</span>' if m.group(2) else '') + '</div>'); i += 1; continue
        if l.startswith('근거('):
            rows = []
            while i < len(lines) and (lines[i].startswith('근거(') or (not lines[i].strip() and i + 1 < len(lines) and lines[i + 1].startswith('근거('))):
                ln = lines[i]; i += 1
                if not ln.strip(): continue
                k, v = ln.split(':', 1)
                kind = re.sub(r'^근거\((.+)\)$', r'\1', k.strip())
                fact, _, ins = v.strip().partition(' 시사점: ')
                ih = f'<div class="ev-i"><b>시사점</b><p>{inline(ins)}</p></div>' if ins else ''
                sub = ' aux' if '경험' in kind else ''
                lab = kind + (' (보조)' if sub else '')
                rows.append(f'<div class="ev-r{sub}"><span class="ev-k">{inline(lab)}</span><div class="ev-b"><p class="ev-q">{inline(fact)}</p>{ih}</div></div>')
            out.append('<div class="evidence"><div class="ev-top">근거</div>' + ''.join(rows) + '</div>'); continue
        out.append(f'<p>{inline(l)}</p>'); i += 1
    return '\n'.join(out)


SHOW_IMG = False  # 12/19: 그림이 들어오기 전까지 빈 이미지 자리 숨김
def msg_(t): return re.sub(r'==(.+?)==', r'<em>\1</em>', inline(t).replace('//', '<br>'))
def keyblock(md, hook=''):
    """핵심 문구(굵은 줄) + 포인트(- 키워드: 내용) → 위에 크게, 나머지는 세부 자료로"""
    lines = md.strip('\n').split('\n')
    i = 0
    while i < len(lines) and not lines[i].strip(): i += 1
    m = re.match(r'^\*\*(.+)\*\*$', lines[i].strip()) if i < len(lines) else None
    if not m:
        return None
    j = i + 1
    while j < len(lines) and not lines[j].strip(): j += 1
    pts = []
    while j < len(lines) and lines[j].startswith('- '):
        pts.append(lines[j][2:]); j += 1
    if not pts:   # 카드 없이 주장만 크게(사용자 2026-12-22: 롤 기획서처럼)
        return f'<p class="kb-msg">{msg_(m.group(1))}</p>', '\n'.join(lines[i + 1:])
    rest = '\n'.join(lines[j:])
    cards = []
    for n, x in enumerate(pts, 1):
        k, _, v = x.partition(': ')
        if not v: k, v = '', x
        v, _, d = v.partition(' | '); sub = f'<small class="kp-d">{inline(d)}</small>' if d else ''
        cards.append(f'<li><em>{n:02d}</em><span class="kp-k">{inline(k)}</span><p>{inline(v)}</p>{sub}</li>')
    has_img = hook and ('class="slot' in hook or 'phone' in hook)
    img = '' if (has_img or not SHOW_IMG) else '<div class="kb-img"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2.5"/><circle cx="9" cy="10" r="2"/><path d="M4 18l5.5-5 4 3.5L17 13l3 3"/></svg><b>이미지 자리</b></div>'
    top = (f'<div class="kb{" noimg" if (has_img or not SHOW_IMG) else ""}"><div class="kb-l"><p class="kb-msg">{msg_(m.group(1))}</p>'
           f'<ol class="kb-pts n{len(cards)}">{"".join(cards)}</ol></div>{img}</div>')
    return top, rest

def qa(md):
    msg = re.search(r'^\*\*(.+)\*\*$', md, flags=re.M).group(1)
    rows = [[c.strip() for c in l.strip().strip('|').split(' | ')] for l in md.split('\n') if l.startswith('| ')][2:]
    assert all(len(x) == 3 for x in rows)
    return f'<p class="kb-msg qa-m">{msg_(msg)}</p><div class="qa">' + ''.join(f'<section><div class="qa-q"><span>Q{n}</span><h4>{inline(q)}</h4></div><div class="qa-a"><h5>{inline(a)}</h5><p>{inline(d)}</p></div></section>' for n, (q, a, d) in enumerate(rows, 1)) + '</div>'

_KN = {c_['name']: c_['k'] for c_ in json.load(open('cards.json', encoding='utf8'))}
_KN.update({'3단 베기': 'at_sword', '조준 사격': 'at_bow', '마력 구체': 'at_staff', '투지': 'tr_sword', '사냥꾼의 표식': 'tr_bow', '마나 충전': 'tr_staff', '강철 돌격': 'cs_dash', '회오리 베기': 'cs_whirl', '후퇴 사격': 'cs_roll', '속사(지속 효과)': 'cs_haste', '마력 탄막': 'cs_volley', '별의 낙하': 'cs_star'})
def _icons(names):
    ks = [_KN[x] for x in names.split(', ') if x in _KN]
    return f'<span class="ii{" m" if len(ks) > 1 else ""}">' + ''.join(f'<img src="img2d/icon/{k}.webp" alt="">' for k in ks) + '</span>' if ks else ''
def readable(h):
    """설명 글을 표처럼 읽히게 한다(사용자 2026-12-22: 설명글이 안 읽히고, 따로 떠 있는 글이 별로).
    떠 있는 문단, 회색 칸, 목록을 모두 같은 틀(왼쪽 굵은 핵심, 오른쪽 설명)로 바꾸고, 표 칸의 '이름: 설명'은 이름을 굵게 위로"""
    from bs4 import BeautifulSoup
    so = BeautifulSoup(f'<div id="r">{h}</div>', 'html.parser'); root = so.find(id='r'); grp = None
    def ok(x): return x.count('<') == 2 * x.count('</') + x.count('<br')
    def cut_(t):
        """글 → (핵심, 설명)"""
        m_ = re.match(r'^<(strong|b)(?:\s[^>]*)?>(.*?)</\1>\s*(?:<br\s*/?>)?\s*:?\s*(.+)$', t, flags=re.S)
        if m_: return m_.group(2), m_.group(3)
        m_ = re.match(r'^([^<:]{2,40}): (.{8,})$', t, flags=re.S)
        if m_ and '다.' not in m_.group(1): return m_.group(1), m_.group(2)
        for q in re.finditer(r'[다)]\.\s+', t):
            if ok(t[:q.end()]): return t[:q.end()].strip(), t[q.end():].strip()
        return None, t
    def row(t, no=''):
        l_, r_ = cut_(t); n_ = f'<i>{no}</i>' if no else ''
        return BeautifulSoup(f'<div class="nt"><b>{n_}{l_}</b><p>{r_}</p></div>' if l_ else f'<div class="nt one"><p>{n_}{r_}</p></div>', 'html.parser')
    for c in list(root.children):
        if getattr(c, 'name', None) is None:
            if str(c).strip(): grp = None
            continue
        cl = c.get('class') or []; rows = None
        if c.name == 'p' and 'lead' not in cl: rows = [row(c.decode_contents().strip())]
        elif c.name == 'div' and 'callout' in cl:
            t = c.decode_contents().strip(); m_ = re.match(r'^<(?:strong|b|p|h\d)[^>]*>(.*?)</(?:strong|b|p|h\d)>\s*(?:<br\s*/?>)?\s*(.+)$', t, flags=re.S)
            if m_: rows = [BeautifulSoup(f'<div class="nt"><b>{re.sub(r"</?(?:strong|b)>", "", m_.group(1))}</b><p>{re.sub(r"^<p[^>]*>|</p>$", "", m_.group(2).strip())}</p></div>', 'html.parser')]
        elif c.name in ('ul', 'ol') and set(cl) & {'list', 'steps'}:
            rows = [row(re.sub(r'^<(?:div|p|span)[^>]*>|</(?:div|p|span)>$', '', x.decode_contents().strip()), str(n) if c.name == 'ol' else '') for n, x in enumerate(c.find_all('li', recursive=False), 1)]
        if not rows: grp = None; continue
        if grp is None or c.name in ('ul', 'ol'): grp = so.new_tag('div', attrs={'class': 'nts'}); c.insert_before(grp)
        for n in rows: grp.append(n)
        c.extract()
    for td in root.select('.tblwrap table.tbl td'):
        if td.find_parent(class_='sht'): continue
        t = td.decode_contents().strip(); L_ = r'([^:<(.]{2,18}(?:\([^)<:]*\))?): (?=.{6})'
        if re.match('^' + L_, t):
            t = re.sub('^' + L_, r'<b class="cl">\1</b>', t); t = re.sub(r'(?<=[가-힣])\. ' + L_, r'<b class="cl more">\1</b>', t)
            t = re.sub(r'<b class="cl( more)?">([^<]*)</b>', lambda m_: f'<b class="cl{m_.group(1) or ""}">{_icons(m_.group(2))}{m_.group(2)}</b>', t)
            td.clear(); td.append(BeautifulSoup(t, 'html.parser'))
    return root.decode_contents()

def detail(h, name=''):   # 이름은 내용에 맞춘다(사용자 2026-12-21: '세부 자료'가 어울리지 않음)
    if not h.strip(): return ''
    name = name or ('반론별 답변' if '<th>예상 반론</th>' in h else '근거 자료' if 'class="evidence"' in h or 'href="http' in h else '자세한 설명')
    return f'<div class="dt"><div class="dt-h"><b>{name}</b></div><div class="dt-b">{readable(h)}</div></div>'

def li(x):
    m = re.match(r'^([^:：]{2,24}): (.+)$', x)
    if m and '(' not in m.group(1) and not x.startswith('['):
        return f'<b>{inline(m.group(1))}</b> {inline(m.group(2))}'
    return inline(x)

def two_line(t):
    if ', ' in t:
        a, b = t.split(', ', 1)
        return f'{html.escape(a)},<br>{html.escape(b)}'
    return html.escape(t)

# ---------- image slot ----------
def shot(name, title, note, ratio='8/5'):
    """프로토타입에서 찍은 실제 전투 화면(idle-augment/img2d/shot)"""
    return (f'<figure class="slot shot" style="--r:{ratio}"><img src="img2d/shot/{name}.webp?v=87" alt="{html.escape(note)}" loading="lazy">'
            f'<figcaption><b>{html.escape(title)}</b>{html.escape(note)}</figcaption></figure>')

def slot(title, note='', ratio='16/9', cls=''):
    return (f'<figure class="slot {cls}" style="--r:{ratio}"><div class="ph"><svg viewBox="0 0 24 24" aria-hidden="true">'
            '<rect x="3" y="4" width="18" height="16" rx="2.5"/><circle cx="9" cy="10" r="2"/><path d="M4 18l5.5-5 4 3.5L17 13l3 3"/></svg>'
            f'<b>이미지 자리</b><span>{html.escape(title)}</span></div>'
            f'<figcaption>{html.escape(note or title)}</figcaption></figure>')

def slots(*items, cols=None):
    n = cols or len(items)
    return f'<div class="slots c{n}">' + ''.join(items) + '</div>'

# ---------- custom visuals ----------
ICON = {
 'ice': '<path d="M12 2v20M3.3 7l17.4 10M20.7 7L3.3 17M12 2l-2.5 2.5M12 2l2.5 2.5M12 22l-2.5-2.5M12 22l2.5-2.5"/>',
 'fire': '<path d="M12 22c4.4 0 7-2.9 7-6.6 0-3.5-2.4-5.4-3.6-8.4-.6 2.2-1.6 3.3-2.9 3.9C12.9 7.6 11.4 4.4 8.6 2c.4 3.6-1.3 5.9-2.6 7.7C4.9 11.3 5 13 5 15.4 5 19.1 7.6 22 12 22z"/>',
 'bolt': '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
 'arrow': '<path d="M3 12h15M13 6l6 6-6 6M3 8l3 4-3 4"/>',
 'shield': '<path d="M12 2l8 3v6c0 5-3.4 9.3-8 11-4.6-1.7-8-6-8-11V5z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>',
 'sword': '<path d="M14.5 3H21v6.5L10 20.5 3.5 14z"/><path d="M5 19l-2 2M7.5 16.5l-3-3"/>',
 'spear': '<path d="M21 3l-3 7-4-4zM14 6L3 17l4 4L18 10"/><path d="M12 2v3M19 12h3"/>',
}
def ic(name, cls='ic'):
    return f'<svg class="{cls}" viewBox="0 0 24 24" aria-hidden="true">{ICON[name]}</svg>'

def card(grade, icon, name, kind, text, rec=False):
    g = {'일반': 'common', '희귀': 'rare', '전설': 'legend'}[grade]
    r = '<span class="rec">추천</span>' if rec else ''
    return (f'<div class="aug {g}">{r}<div class="aug-top"><span class="aug-g">{grade}</span><span class="aug-k">{kind}</span></div>'
            f'<div class="aug-ic">{ic(icon)}</div><div class="aug-n">{name}</div><div class="aug-t">{text}</div></div>')

HERO_CARDS = (card('희귀', 'sword', '검기', '무기', '벨 때마다 검기 3개가 날아갑니다') +
              card('희귀', 'ice', '서리 폭발', '속성', '5초마다 주위를 통째로 얼립니다') +
              card('희귀', 'shield', '수호 결계', '동료', '동료가 6초마다 보호막을 겁니다'))

PHONE_PICK = f'''
<div class="mock-wrap">
 <div class="phone">
  <div class="ph-scene"><div class="ph-hud"><span>잿불의 숲</span><span>웨이브 7 / 15</span></div>
   <div class="ph-icons"><i class="on">{ic('sword')}</i><i class="on">{ic('arrow')}</i><i></i><i></i></div>
   <div class="ph-dim"></div><div class="ph-title">증강체 선택 3 / 4</div>
  </div>
  <div class="ph-cards">{card('희귀', 'arrow', '부채꼴 사격', '무기', '화살 5발이 부채꼴로 퍼집니다')}{card('희귀', 'ice', '서리 폭발', '속성', '5초마다 주위를 얼립니다')}{card('희귀', 'shield', '수호 결계', '동료', '6초마다 보호막을 겁니다')}</div>
  <div class="ph-reroll">다시 뽑기 1번</div>
 </div>
 <div class="mock-note"><span class="mn-k">화면 예시</span><p>증강체 카드는 유저의 엄지가 닿는 화면 아래에서 올라옵니다. 한 화면에 무기, 속성, 동료처럼 서로 다른 종류의 카드가 섞여 나오고, 화면 위쪽에는 유저가 고른 증강체 아이콘 4칸이 쌓입니다.</p></div>
</div>'''

PHONE_START = f'''
<div class="mock-wrap">
 <div class="phone">
  <div class="ph-scene ph-start"><div class="ph-hud"><span>챕터 12</span><span>잿불의 숲</span></div>
   <div class="ps-weak"><span>보스의 약점</span><b>{ic('ice')} 냉기</b></div>
   <div class="ps-field"><span>필드 오브젝트</span><div><em>풀숲</em><em>물웅덩이 3</em></div></div>
  </div>
  <div class="ps-set"><div class="ps-row"><span>저장한 세팅</span><b>냉기 세팅 A</b></div>
   <div class="ps-slots"><i class="ice">{ic('ice')}</i><i class="ice">{ic('ice')}</i><i>{ic('fire')}</i><i>{ic('bolt')}</i><i>{ic('shield')}</i><i>{ic('sword')}</i></div>
   <div class="ps-go">세팅 불러오고 출발</div></div>
 </div>
 <div class="mock-note"><span class="mn-k">화면 예시</span><p>게임은 유저가 챕터에 들어가기 전, 보스의 약점과 필드 오브젝트를 한눈에 보여 줍니다. 유저는 저장해 둔 세팅을 한 번에 불러오므로, 게임은 유저가 챕터 단위로 스킬과 동료를 바꾸도록 이끕니다.</p></div>
</div>'''

def flow_svg():
    W, H = 132, 62
    xs = [96, 246, 396, 546, 696]
    ya, yb = 118, 250
    def box(x, y, t1, t2, hl=False, boss=False):
        cls = 'n hl' if hl else ('n boss' if boss else 'n')
        return (f'<g class="{cls}"><rect x="{x-W/2}" y="{y-H/2}" width="{W}" height="{H}" rx="12"/>'
                f'<text x="{x}" y="{y-3}" class="t1">{t1}</text><text x="{x}" y="{y+17}" class="t2">{t2}</text></g>')
    s = [f'<svg class="flow" viewBox="0 0 792 320" role="img" aria-label="한 전투는 증강체 네 번으로 방향이 바뀝니다">',
         '<defs><marker id="ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z"/></marker></defs>',
         '<text x="30" y="40" class="ft">한 전투는 증강체 네 번으로 방향이 바뀝니다</text>',
         '<text x="30" y="64" class="fs">챕터 하나 15웨이브, 색칠한 칸이 증강체 선택</text><g class="ln">']
    for a, b in zip(xs, xs[1:]):
        s.append(f'<path d="M{a+W/2} {ya}H{b-W/2-2}" marker-end="url(#ar)"/>')
        s.append(f'<path d="M{a+W/2} {yb}H{b-W/2-2}" marker-end="url(#ar)"/>')
    s.append(f'<path d="M{xs[4]} {ya+H/2}V{(ya+yb)/2}H{xs[0]}V{yb-H/2-2}" marker-end="url(#ar)"/></g>')
    s += [box(xs[0], ya, '챕터 시작', '약점 보고 세팅, 증강체 1', True),
          box(xs[1], ya, '웨이브 1~3', '자동 전투'),
          box(xs[2], ya, '증강체 2', '판의 방향 정하기', True),
          box(xs[3], ya, '웨이브 4~7', '자동 전투'),
          box(xs[4], ya, '증강체 3', '방향 굳히기', True),
          box(xs[0], yb, '웨이브 8~11', '자동 전투'),
          box(xs[1], yb, '증강체 4', '보스 대비', True),
          box(xs[2], yb, '웨이브 12~14', '자동 전투'),
          box(xs[3], yb, '챕터 보스', '15웨이브', boss=True),
          box(xs[4], yb, '결과', '다음 챕터 열림'),
          f'<text x="{xs[4]}" y="{yb+H/2+24}" class="fn">증강체는 여기서 사라짐</text></svg>']
    return ''.join(s)

def growth_bars():
    data = [('1~3웨이브', 10), ('4~7웨이브', 20), ('8~11웨이브', 30), ('12~15웨이브', 38)]
    rows = ''.join(f'<div class="gb-row"><span class="gb-l">{l}</span><div class="gb-bar"><i class="out" style="width:{100-v}%"></i><i class="ga" style="width:{v}%"><em>{v if v!=38 else "35~40"}%</em></i></div></div>' for l, v in data)
    return f'<div class="gbars"><div class="gb-legend"><span><i class="out"></i>전투 밖 성장</span><span><i class="ga"></i>증강체(예시)</span></div>{rows}</div>'

def boss_bars():
    data = [('증강체 없이', 190, 'fail'), ('일반만 4개, 약점 없음', 136, 'fail'), ('일반만 4개, 약점 맞춤', 105, 'ok'), ('기준 세팅', 90, 'ok'), ('무대에 맞춘 증강체', 80, 'good'), ('약점 모두 갖춤', 70, 'good')]
    mx = 200
    rows = ''.join(f'<div class="bb-row {c}"><span class="bb-l">{l}</span><div class="bb-track"><i style="width:{v/mx*100:.1f}%"></i><b style="left:{v/mx*100:.1f}%">{v}초</b></div></div>' for l, v, c in data)
    lim = 120 / mx * 100
    return (f'<div class="bbars"><div class="bb-head">보스 처치 시간 (예시 계산)</div>{rows}'
            f'<div class="bb-lim" style="left:calc(var(--lw) + (100% - var(--lw)) * {lim/100:.3f})"><span>제한 120초</span></div></div>')

def refshot():
    """소울 스트라이크 직접 플레이 캡처(12/21 사용자). 닉네임은 흐리게 처리"""
    def bx(n, x0, y0, x1, y1):
        return f'<i style="left:{x0/23.4:.2f}%;top:{y0/10.8:.2f}%;width:{(x1-x0)/23.4:.2f}%;height:{(y1-y0)/10.8:.2f}%"><b>{n}</b></i>'
    return ('<figure class="slot refshot"><div class="rs"><img src="img2d/ref/soulstrike.webp" alt="소울 스트라이크 자동전투 화면. 동료 5명과 스킬 6개가 오른쪽에 보이고, 가운데에서 파티가 싸웁니다">'
            + bx(1, 1050, 335, 1500, 645) + bx(2, 1818, 482, 2290, 598) + bx(3, 1818, 742, 2290, 1050) + '</div>'
            '<figcaption><ol><li><b>자동전투 장면</b>전투 중에 유저가 할 일이 거의 없습니다</li><li><b>유저가 고른 동료 5명</b>전투 전에 정한 조합을 끝까지 씁니다</li>'
            '<li><b>유저가 고른 스킬 6개</b>같은 스킬이 순서대로 반복됩니다</li></ol><small>소울 스트라이크 직접 플레이 화면(2026년 12월). 닉네임은 가렸습니다.</small></figcaption></figure>')

def refcard(name, size, alt, boxes, items, src):
    """참고 게임 화면 한 장: 왼쪽 그림에 번호 표시, 오른쪽에 설명"""
    w, h = size
    bx = ''.join(f'<i style="left:{x0/w*100:.2f}%;top:{y0/h*100:.2f}%;width:{(x1-x0)/w*100:.2f}%;height:{(y1-y0)/h*100:.2f}%"><b>{n}</b></i>' for n, x0, y0, x1, y1 in boxes)
    li = ''.join(f'<li><b>{html.escape(a)}</b>{html.escape(b)}</li>' for a, b in items)
    return (f'<figure class="slot refshot side"><div class="rs"><img src="img2d/ref/{name}.webp" alt="{html.escape(alt)}" loading="lazy">{bx}</div>'
            f'<figcaption><ol>{li}</ol><small>{html.escape(src)}</small></figcaption></figure>')

HOOKS = {
 '1-1': refshot(),
 '1-3': refcard('tft', (1080, 636), 'TFT 증강 선택 화면. 증강 카드 3장이 나란히 있고, 카드마다 아래에 다시 뽑기 버튼이 있습니다',
    [(1, 28, 70, 1050, 556), (2, 130, 566, 942, 618)],
    [('카드 3장 중 1장', '자동전투 사이에 이번 판의 전략을 정합니다'), ('카드마다 다시 뽑기', '마음에 들지 않는 카드 한 장만 바꿀 수 있습니다')],
    'TFT(라이엇 게임즈) 증강 선택 화면'),
 '3-4': growth_bars(),
 '4-1': slots(shot('bow1', '챕터 시작', '이중 사격: 화살이 두 번 날아갑니다'), shot('bow2', '3웨이브 뒤', '서리 칼날: 맞은 적이 얼어붙습니다'), shot('bow3', '7웨이브 뒤', '부채꼴 사격: 얼음 화살이 퍼집니다'), shot('bow4', '11웨이브 뒤', '서리 폭발: 주위를 통째로 얼립니다'), cols=2),
 '4-2': slots(shot('f_fire', '화염과 풀숲', '불길이 번져 적이 탑니다'), shot('f_ice', '냉기와 물웅덩이', '땅이 얼어 적이 느려집니다'), shot('f_bolt', '번개와 물웅덩이', '전기가 물을 타고 퍼집니다')),
}
CHOOKS = {
 '1': shot('stage', '잿불의 숲', '풀숲과 물웅덩이가 흩어져 있고, 적이 사방에서 몰려옵니다', '21/9'),
 '3': slots(shot('boss1', '1단계', '잿불 군주가 불씨 정령을 이끌고 나타납니다'), shot('boss2', '2단계', '풀숲이 모두 불타올라 파티가 계속 피해를 입습니다')),
 '5': boss_bars(),
}

# ---------- parse main ----------
def parse_main(md):
    title = re.search(r'^# (.+)$', md, re.M).group(1)
    parts = re.split(r'^## ', md, flags=re.M)
    cover = parts[1]  # 보기만 하던...
    rest = parts[2:]
    return title, cover, rest

title, cover, rest = parse_main(MAIN)

# cover
cv = cover.split('\n')
cover_head = cv[0]
cover_body = [l for l in cv[1:] if l.strip()]
cover_lead = cover_body[0]
values = []
i = 1
while i < len(cover_body):
    m = re.match(r'^\*\*(\d)\. (.+?) \((.+?)\)\*\*\\$', cover_body[i])
    if m:
        values.append((m.group(1), m.group(2), m.group(3), cover_body[i + 1])); i += 2
    else:
        i += 1


PARTS = []
def refl(h):
    def rep(m):
        refs = m.group(2).split(', ')
        inner = ', '.join(f'<a class="ref" href="#s{r}">{r}</a>' for r in refs)
        return f'({m.group(1) or ""}{inner})'
    h = re.sub(r'\((본문 )?((?:[1-7]-\d{1,2})(?:, [1-7]-\d{1,2})*)\)', rep, h)
    h = re.sub(r'\(PART 0([1-7])\)', lambda m: f'(<a class="ref" href="#p{m.group(1)}">챕터 0{m.group(1)}</a>)', h)
    h = re.sub(r'>PART 0([1-7])\. ', lambda m: f'><a class="ref" href="#p{m.group(1)}">챕터 0{m.group(1)}</a>. ', h)
    return h

for p in rest:
    head, _, body = p.partition('\n')
    head = head.strip()
    m = re.match(r'^PART (\d+)\. (.+)$', head)
    if m:
        no, name = m.group(1), m.group(2)
        k = f'p{int(no)}'
        bl = body.strip('\n').split('\n')
        headline = ''
        while bl and not bl[0].strip(): bl.pop(0)
        if bl and re.match(r'^\*\*.+\*\*$', bl[0]):
            headline = bl.pop(0).strip('*')
        body = '\n'.join(bl)
        subs = re.split(r'^### ', body, flags=re.M)
        pre = blocks(subs[0])
        sub_html, sublist = [], []
        for s_ in subs[1:]:
            sh, _, sb = s_.partition('\n')
            mm = re.match(r'^(\d+-\d+)\. (.+)$', sh.strip())
            key, stitle = (mm.group(1), mm.group(2)) if mm else ('', sh.strip())
            content = sb
            if key == '3-10':
                content = re.sub(r'^\*Diagram:.*\*$', '@@FLOW@@', content, flags=re.M)
            hook = HOOKS.get(key, '')
            fl = lambda h: h.replace('<p>@@FLOW@@</p>', '<div class="flowwrap">' + flow_svg() + '</div>')
            kb = None if key == '7-2' else keyblock(content, hook)
            if key == '7-2':
                msg = re.search(r'\*\*(.+)\*\*', content).group(1)
                bhtml = '<div class="oneline"><span>핵심 메시지</span><p>' + two_line(msg) + '</p></div>'
            elif '| 질문 | 결론 | 설명 |' in content:   # 질문과 답: 요약 칸 없이 바로 읽히게(사용자 2026-12-21)
                bhtml = qa(content)
            elif kb:
                top, rest = kb
                up = 'slot' in hook or 'afig' in hook or key in ('3-1', '4-5', '3-4')
                bhtml = top + (hook if up else '') + detail(fl(blocks(rest)) + ('' if up else hook))
                hook = ''
            else:
                bhtml = fl(blocks(content))
                if key in ('3-1', '4-5'):
                    bhtml = hook + bhtml; hook = ''
            sublist.append(('s' + key, key, stitle))
            sub_html.append(f'<article class="sub" id="s{key}"><div class="sub-h"><span class="sub-no">{key}</span><h3>{inline(stitle)}</h3></div><div class="sub-b">{bhtml}{hook}</div></article>')
        PARTS.append(dict(k=k, label=f'PART {no}', name=name, head=headline, subs=sublist, body=pre + ''.join(sub_html), band='', pre=pre, arts=list(zip([x[1] for x in sublist], sub_html))))
    elif head.startswith('상세 기획서와 프로토타입'):
        b_ = body.replace('샘플 챕터 상세 기획서: 상세 기획서: 샘플 챕터', '@@CHLINK@@')
        bh = blocks(b_).replace('<p>@@CHLINK@@</p>', '<a class="chlink" href="#detail"><span>상세 기획서: 샘플 챕터 「잿불의 숲」</span><b>상세 기획서 보기 →</b></a>')
        PARTS.append(dict(k='proof', label='PROOF', name='상세 기획서와 프로토타입', head='이 기획은 핵심 놀이 하나를 샘플 챕터로 증명합니다',
                          subs=[('proof-b', '', '증명 계획')], body='<article class="sub" id="proof-b"><div class="sub-b">' + bh + '</div></article>', band=''))
    elif head.startswith('출처'):
        sources = blocks(body)

# chapter
cparts = re.split(r'^## ', CHAP, flags=re.M)
ch_intro = cparts[0].split('\n', 1)[1]
ch_sub, ch_list = [], []
for s_ in cparts[1:]:
    sh, _, sb = s_.partition('\n')
    mm = re.match(r'^(\d+)\. (.+)$', sh.strip())
    key, stitle = mm.group(1), mm.group(2)
    hook = CHOOKS.get(key, '')
    kb = keyblock(sb, hook)
    if kb:
        top, rest = kb
        img = 'slot' in hook or 'bbars' in hook   # 결론 그래프는 위로
        bh = top + (hook if img else '') + detail(blocks(rest) + ('' if img else hook)); hook = ''
    else:
        bh = blocks(sb)
        if key == '1':
            bh = hook + bh; hook = ''
    ch_list.append(('c' + key, 'C-' + key, stitle))
    ch_sub.append(f'<article class="sub" id="c{key}"><div class="sub-h"><span class="sub-no">C-{key}</span><h3>{inline(stitle)}</h3></div><div class="sub-b">{bh}{hook}</div></article>')
ci = [l for l in ch_intro.split('\n') if l.strip()]
PARTS.append(dict(k='detail', label='DETAIL', name='상세 기획서: 샘플 챕터', head='증강체를 챕터 하나에 적용해 봤습니다',
                  sub=inline(ci[1]), subs=ch_list, body=''.join(ch_sub), band='ember'))

# ---- 시스템 명세(spec.md, cards.json) ----
def spec_flow():
    W, H, BW, BH = 1080, 510, 208, 76
    X = [24, 300, 576, 852]; Y = [56, 232, 408]
    o = [f'<div class="spflow"><svg viewBox="0 0 {W} {H}" role="img" aria-label="웨이브가 끝난 뒤 증강체를 고르고 적용하기까지의 순서도"><defs><marker id="spa" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="8" markerHeight="8" orient="auto"><path d="M0 0L8 4L0 8z" fill="#5a6680"/></marker></defs>']
    def box(c, r_, t, s='', kind=''):
        x, y = X[c], Y[r_]; cx, cy = x + BW / 2, y + BH / 2
        if kind == 'q': o.append(f'<path class="q" d="M{x} {cy}L{cx} {y-10}L{x+BW} {cy}L{cx} {y+BH+10}z"/>')
        else: o.append(f'<rect class="{kind or "b"}" x="{x}" y="{y}" width="{BW}" height="{BH}" rx="{38 if kind == "e" else 10}"/>')
        o.append(f'<text class="t" x="{cx}" y="{cy + (-4 if s else 6)}">{t}</text>' + (f'<text class="s" x="{cx}" y="{cy+19}">{s}</text>' if s else ''))
    ln = lambda d, dash='': o.append(f'<path class="l{" d" if dash else ""}" d="{d}" marker-end="url(#spa)"/>')
    lab = lambda x, y, t, a='middle': o.append(f'<text class="k" x="{x}" y="{y}" style="text-anchor:{a}">{t}</text>')
    for r_ in range(3):
        for c in range(3): ln(f'M{X[c]+BW} {Y[r_]+38}H{X[c+1]-3}')
    for r_ in range(2):
        m = Y[r_] + BH + 30; ln(f'M{X[3]+BW/2} {Y[r_]+BH + (10 if r_ else 0)}V{m}H{X[0]+BW/2}V{Y[r_+1]-3}')
    box(0, 0, '웨이브 종료', '첫 선택은 챕터 시작', 'e'); box(1, 0, '선택 시점인가?', '시작, 3, 7, 11', 'q'); box(2, 0, '전투 멈춤'); box(3, 0, '등급 정하기', '세 등급 각 3분의 1')
    box(0, 1, '증강체 카드 3장 뽑기', '같은 등급'); box(1, 1, '선택 화면', '다시 뽑기는 한 장에 1번'); box(2, 1, '증강체 카드 누름', '설명 고정'); box(3, 1, '고르기 버튼?', '', 'q')
    box(0, 2, '증강체 적용', '늦게 고를수록 더 강함'); box(1, 2, '체력 회복', '주인공 25%, 동료 전부'); box(2, 2, '연출 1.5초'); box(3, 2, '다음 웨이브 시작', kind='e')
    lab(542, Y[0] + 28, '예'); lab(X[3] + BW / 2 + 12, Y[1] + BH + 28, '예', 'start')
    ln(f'M{X[1]+BW/2} {Y[0]-10}V18H{X[0]+BW/2}V{Y[0]-3}', 1); lab(X[1] - 34, 12, '아니요: 다음 웨이브 진행')
    ln(f'M{X[3]+BW/2} {Y[1]-10}V{Y[1]-26}H{X[2]+BW/2}V{Y[1]-3}', 1); lab(X[2] + BW + 34, Y[1] - 33, '아니요: 다른 증강체 카드를 누름')
    o.append('</svg></div>'); return ''.join(o)
import spec_tables as ST
def spec_data():
    def tb(t):
        G = dict(일반='n', 희귀='r', 전설='l')
        td = lambda x: f'<td{" class=nu" if re.fullmatch(r"-?[0-9.]+", x) else ""}>' + (f'<span class="sg {G[x]}">{x}</span>' if x in G else html.escape(x)) + '</td>'
        return '<div class="tblwrap"><table class="tbl wide dat"><thead><tr>' + ''.join(f'<th>{h}</th>' for h in t[0]) + '</tr></thead><tbody>' + ''.join('<tr>' + ''.join(td(x) for x in r) + '</tr>' for r in t[1]) + '</tbody></table></div>'
    return ''.join(tb(t) for t in (ST.HER, ST.PICK, ST.CARD, ST.EFF))
def spec_ui(name, w, h, alt, boxes):
    bx = ''.join(f'<i style="left:{a/w*100:.2f}%;top:{b/h*100:.2f}%;width:{(c-a)/w*100:.2f}%;height:{(d-b)/h*100:.2f}%"><b>{n}</b></i>' for n, (a, b, c, d) in enumerate(boxes, 1))
    return f'<figure class="slot refshot"><div class="rs"><img src="img2d/shot/{name}.webp?v=87" alt="{alt}" loading="lazy">{bx}</div></figure>'
SPX = {'@@FLOW@@': spec_flow(), '@@DATA@@': spec_data(),
       '@@UI1@@': spec_ui('pick', 1600, 838, '증강체 선택 화면에 번호를 붙인 그림', json.load(open('pick-boxes.json'))),
       '@@UI2@@': spec_ui('battle', 1600, 900, '전투 화면에 번호를 붙인 그림', [(233, 20, 1260, 90), (1272, 20, 1580, 90), (20, 488, 440, 770), (28, 788, 368, 873), (378, 788, 882, 873), (1026, 788, 1202, 873), (1216, 788, 1572, 873)])}
sp_sub, sp_list = [], []
for s_ in re.split(r'^## ', open('spec.md', encoding='utf8').read().replace('@@N@@', str(len(ST.EFF[1]))), flags=re.M)[1:]:
    sh, _, sb = s_.partition('\n'); mm = re.match(r'^(\d+)\. (.+)$', sh.strip()); key, stitle = mm.group(1), mm.group(2)
    fig = next((x for x in ('@@FLOW@@', '@@UI1@@', '@@UI2@@') if x in sb), '')
    top, rest = keyblock(sb.replace(fig, '') if fig else sb)
    bh = top + SPX.get(fig, '') + detail(blocks(rest).replace('<p>@@DATA@@</p>', SPX['@@DATA@@']), '규칙과 수치')
    sp_list.append(('sp' + key, 'S-' + key, stitle))
    sp_sub.append(f'<article class="sub" id="sp{key}"><div class="sub-h"><span class="sub-no">S-{key}</span><h3>{inline(stitle)}</h3></div><div class="sub-b">{bh}</div></article>')
# 표마다 이름과 복사 버튼을 붙이고, 같은 표를 엑셀 파일(spec_xlsx.py)로도 만든다
SPT = iter(['시스템 개요', '수치 기준', '용어', '처리 단계', '상태별 조작', '상태 전환', '등급별 증강체 카드 수', '예외 처리', '주는 피해', '받는 피해', '피해 계산 예시', '캐릭터 기준값', '선택 시점과 후반 강화', '증강체 카드 목록', '증강체 카드 효과', '데이터 항목 정의', '속성 반응', '속성 단계', '선택 화면 요소', '전투 화면 요소', '중단 처리', '저장 항목', 'QA 확인 항목', '시험용 캐릭터', '동료 행동', '작전', '성향', '후퇴', '난이도', '보스 패턴'])
_xl = '<a class="sx-dl" href="augment-spec.xlsx" download="증강체_시스템_명세.xlsx">엑셀 파일 받기</a>'
def _sht(m): return f'<div class="sht"><div class="sht-h"><b>{next(SPT)}</b><button type="button" class="sht-c">표 복사</button></div>{m.group(0)}</div>'
sp_sub = [re.sub(r'<div class="tblwrap">.*?</div>', _sht, a, flags=re.S) for a in sp_sub]
assert next(SPT, None) is None
for n in (0, 4): sp_sub[n] = sp_sub[n].replace('<div class="dt">', f'<div class="sx"><p><b>모든 표를 엑셀 파일 하나로 받을 수 있습니다.</b> 표마다 있는 표 복사 버튼을 누르고 엑셀에 붙여 넣어도 칸이 그대로 나뉩니다.</p>{_xl}</div><div class="dt">', 1)

open('spec_tables.html', 'w', encoding='utf8').write(''.join(sp_sub))
_spec = dict(k='spec', label='CHAPTER 08', name='시스템 명세', head='증강체 시스템의 규칙과 수치입니다', subs=sp_list, body=''.join(sp_sub), band='')

# ---- chapter restructure (site only) ----
_by = {P['k']: P for P in PARTS}
_p6, _p7 = _by['p6'], _by['p7']
_a63 = [h for k_, h in _p6['arts'] if k_ == '6-5'][0]
_p6['arts'] = [(k_, h) for k_, h in _p6['arts'] if k_ != '6-5']
_p6['body'] = _p6['pre'] + ''.join(h for _, h in _p6['arts'])
_s63 = [s for s in _p6['subs'] if s[1] == '6-5']
_p6['subs'] = [s for s in _p6['subs'] if s[1] != '6-5']
_res = dict(k='result', label='RESULT', name='결과: 기대효과와 결론', head='유저는 덜 질리고, 회사는 유저를 지킵니다',
            subs=_s63 + _p7['subs'], body=_a63 + _p7['body'], band='')
for o_, n_ in (('6-5', 'R-1'), ('7-1', 'R-2'), ('7-2', 'R-3')):   # 결과 챕터도 C-, S-, P-처럼 자기 번호를 쓴다
    assert f'<span class="sub-no">{o_}</span>' in _res['body'], o_
    _res['body'] = _res['body'].replace(f'<span class="sub-no">{o_}</span>', f'<span class="sub-no">{n_}</span>'); _res['subs'] = [tuple(n_ if q_ == o_ else q_ for q_ in s_) for s_ in _res['subs']]
for n_ in range(1, 7):
    _by[f'p{n_}']['label'] = f'CHAPTER 0{n_}'
_det = _by['detail']; _det.update(label='CHAPTER 07', name='적용 예시: 잿불의 숲')
_prf = _by['proof']; _prf.update(label='PROTOTYPE', name='프로토타입', head='증강체 시스템을 직접 시험해 보세요',
                                 subs=[('play', 'P-1', '직접 플레이하기'), ('proof-b', 'P-2', '증명 계획')],
                                 body='{{PLAYBOARD}}' + _prf['body'].replace('<article class="sub" id="proof-b"><div class="sub-b">', '<article class="sub" id="proof-b"><div class="sub-h"><span class="sub-no">P-2</span><h3>증명 계획</h3></div><div class="sub-b"><p class="kb-msg">핵심 놀이 하나를,<br><em>세 가지 방법</em>으로 증명합니다</p>'))
# 프로토타입을 맨 앞에(사용자 2026-12-22 3시 20분). 증명 계획(P-2)은 R-2 표와 C-5에 같은 내용이 있어 뺌
_prf['subs'] = [x for x in _prf['subs'] if x[1] == 'P-1']; _prf['body'] = '{{PLAYBOARD}}'
PARTS = [_prf, _by['p1'], _by['p2'], _by['p3'], _by['p4'], _by['p5'], _by['p6'], _det, _spec, _res]
GATE = {}  # 12/18 사용자: 증강체(핵심 카드) 강제 선택 연출 삭제

def short(P):
    return {'detail': '샘플 챕터', 'proof': '프로토타입', 'result': '결과'}.get(P['k'], P['name'])
def big(P):
    m = re.match(r'p(\d)$', P['k'])
    return f'0{m.group(1)}' if m else {'detail': '07', 'spec': '08', 'proof': 'PLAY', 'result': 'END'}[P['k']]
def stlab(P):
    m = re.match(r'p(\d)$', P['k'])
    return f'0{m.group(1)}' if m else {'detail': '07', 'spec': '08', 'proof': 'PLAY', 'result': 'RESULT'}[P['k']]
N = len(PARTS)

views = []
for i, P in enumerate(PARTS):
    nxt = PARTS[i + 1] if i + 1 < N else None
    nexthtml = ''   # 12/21 사용자: 챕터 끝에는 첫 화면의 챕터 선택(#route)을 그대로 띄움(tpl_clean.html)
    seg = ''.join(f'<i class="{"d" if j < i else ("c" if j == i else "")}"></i>' for j in range(N))
    sub = f'<p class="part-sub">{P["sub"]}</p>' if P.get('sub') else ''
    bg = big(P)
    views.append(f'<div class="pv" id="pv-{P["k"]}" data-k="{P["k"]}" data-gate="{GATE.get(P["k"], "")}"><section class="part" id="{P["k"]}">'
                 f'<div class="part-band"><div class="wrap ph-grid"><div class="part-big{"" if bg.isdigit() else " wd"}">{bg}</div><div>'
                 f'<span class="part-no">{P["label"]}</span><span class="part-name">{html.escape(P["name"])}</span>'
                 f'<h2 class="part-h">{two_line(P["head"])}</h2>{sub}'
                 f'<div class="part-meta"><span>{i + 1} / {N}</span><span class="seg">{seg}</span><span>항목 {len([x for x in P["subs"] if x[1]]) or 1}개</span></div></div></div></div>'
                 f'<div class="wrap part-body">{refl(P["body"])}</div></section>{nexthtml}</div>')

tabs = []
for P in PARTS:
    items = ''.join(f'<a href="#{sid}"><span>{no}</span>{html.escape(t)}</a>' for sid, no, t in P['subs'] if no)
    dd = (f'<div class="dd"><a class="dd-h" href="#{P["k"]}"><span>{P["label"]}</span><b>{html.escape(P["name"])}</b><em>챕터 처음부터 보기 →</em></a>'
          f'<div class="dd-l">{items}</div></div>') if items else ''
    tabs.append(f'<div class="st"><a class="st-a" href="#{P["k"]}"><i></i><span>{stlab(P)}</span></a>{dd}</div>')
tabhtml = ''.join(tabs)

drawer = []
for i, P in enumerate(PARTS):
    prv = PARTS[i - 1] if i > 0 else None
    nxt = PARTS[i + 1] if i + 1 < N else None
    items = ''.join(f'<a href="#{sid}" data-s="{sid}"><span>{no}</span>{html.escape(t)}</a>' for sid, no, t in P['subs'] if no)
    nav2 = (f'<a href="#{prv["k"]}">← 이전 챕터</a>' if prv else '<a href="#top">← 처음</a>') + (f'<a href="#{nxt["k"]}">다음 챕터 →</a>' if nxt else '<a href="#route">목록 →</a>')
    drawer.append(f'<div class="dr-in" data-k="{P["k"]}" hidden><a class="dr-pt" href="#{P["k"]}"><span>{P["label"]}</span><b>{html.escape(P["name"])}</b></a><div class="dr-l">{items}</div><div class="dr-nav">{nav2}</div></div>')
drawerhtml = ''.join(drawer)
rail = []
for P in PARTS:
    items = ''.join(f'<a href="#{sid}" data-s="{sid}"><span>{no}</span>{html.escape(t)}</a>' for sid, no, t in P['subs'] if no)
    rail.append(f'<div class="tc-ch" data-k="{P["k"]}"><a class="tc-h" href="#{P["k"]}"><span class="tc-n">{big(P)}</span><span class="tc-t">{html.escape(P["name"])}</span></a><i class="tc-cur"></i><div class="tc-s">{items}</div></div>')
railhtml = '<aside class="toc" aria-label="목차"><div class="toc-in"><p class="toc-k"><span>목차</span></p>' + ''.join(rail) + '<a class="tc-home" href="#route"><span class="tc-n">≡</span><span class="tc-t">챕터 선택으로</span></a></div></aside>'

stops, prevs = [], []
for j, P in enumerate(PARTS):
    bg = big(P)
    gt = GATE.get(P['k'])
    gi = f'<span class="tp-g" title="이 챕터 앞에서 핵심 카드를 고릅니다">카드 {gt}</span>' if gt else ''
    stops.append(f'<button type="button" class="tab-p{" gate" if gt else ""}" data-k="{P["k"]}" data-gate="{gt or ""}">{gi}<span class="tp-n">{stlab(P)}</span>'
                 f'<span class="tp-t">{html.escape(short(P))}</span><em class="tp-b"></em></button>')
    subs = [x_ for x_ in P['subs'] if x_[1]]
    li_ = ''.join(f'<li><a href="#{sid}"><span>{no}</span>{html.escape(t)}</a></li>' for sid, no, t in subs[:6])
    if len(subs) > 6: li_ += f'<li class="more">그 밖에 {len(subs) - 6}개 항목</li>'
    if not subs: li_ = '<li class="more">상세 기획서, 프로토타입, 시뮬레이션으로 증명하는 계획</li>'
    prevs.append(f'<div class="pr" data-k="{P["k"]}"><div class="pr-l"><span class="big{"" if bg.isdigit() else " wd"}">{bg}</span><p class="k">{P["label"]}. {html.escape(P["name"])}</p>'
                 f'<h3>{two_line(P["head"])}</h3><a class="btn" href="#{P["k"]}">이 챕터 열기 <i>→</i></a></div>'
                 f'<div class="pr-r"><p>이 챕터의 항목</p><ol>{li_}</ol></div></div>')
# wave timeline: 0 = chapter start, 1..15 waves
PICK = {0: ('증강체 1', '출발'), 3: ('증강체 2', '방향'), 7: ('증강체 3', '굳히기'), 11: ('증강체 4', '대비')}
cells = []
for w in range(16):
    if w in PICK:
        a, b = PICK[w]
        cells.append(f'<div class="w pick"><b>{a}<em>{b}</em></b><i></i><small>{"시작" if w == 0 else w}</small></div>')
    elif w == 15:
        cells.append('<div class="w boss"><b>보스</b><i></i><small>15</small></div>')
    else:
        cells.append(f'<div class="w"><i></i><small>{w}</small></div>')
timeline = ('<div class="tl"><div class="tl-h"><b>한 전투의 흐름</b><span>유저는 챕터 시작과 3, 7, 11웨이브를 깬 직후, 모두 4번 증강체를 고릅니다</span></div>'
            f'<div class="tl-row">{"".join(cells)}</div></div>')

VIMG = ['bow3', 'pick', 'bow4']  # 프로토타입 화면
VALT = ['고르기 전에는 화살 1발, 부채꼴 사격을 고른 뒤에는 화살 5발이 나가는 비교', '같은 궁수가 화염, 냉기, 번개 증강체로 싸우는 세 장면', '소울 스트라이크 전투 화면 위에 증강체 카드 세 장을 얹은 적용 예시']
vals = ''.join(f'<div class="val"><div class="val-img"><img src="img2d/value/v{n}.webp?v=1" alt="{VALT[int(n) - 1]}"></div><span class="val-k">{k}</span><h3>{html.escape(t)}</h3><p>{inline(d)}</p></div>' for n, t, k, d in values)
TITLE_MAIN, _, TITLE_SUB = title.partition(': ')
keep = open('keep.css', encoding='utf8').read()
page = open('tpl_clean.html', encoding='utf8').read()
page = (page.replace('{{KEEP}}', keep)
            .replace('{{TITLE}}', html.escape(title))
            .replace('{{TMAIN}}', html.escape(TITLE_MAIN))
            .replace('{{TSUB}}', html.escape(TITLE_SUB))
            .replace('{{HEAD}}', two_line(cover_head))
            .replace('{{LEAD}}', inline(cover_lead))
            .replace('{{VALUES}}', vals)
            .replace('{{HEROCARDS}}', HERO_CARDS)
            .replace('{{TIMELINE}}', timeline)
            .replace('{{TABS}}', tabhtml)
            .replace('{{DRAWER}}', drawerhtml)
            .replace('{{RAIL}}', railhtml)
            .replace('{{STOPS}}', ''.join(stops))
            .replace('{{PREVIEWS}}', ''.join(prevs))
            .replace('{{VIEWS}}', '\n'.join(views))
            .replace('{{SOURCES}}', sources)
            .replace('{{PLAYBOARD}}', '<article class="sub" id="play"><div class="sub-h"><span class="sub-no">P-1</span><h3>직접 플레이하기</h3></div><div class="sub-b"><p class="kb-msg">증강체를 <em>직접 골라</em> 보세요</p><div class="pg"><section class="pg-a"><small>이 기획서가 제안하는 부분</small><b>전투 중에 고르는 증강체</b><p>전투가 네 번 멈추고, 카드 3장 중 1장을 고릅니다. 고른 카드가 공격 방식을 바꿉니다</p></section><section class="pg-b"><small>시험을 위해 만든 부분</small><b>캐릭터, 챕터, 보스</b><p>증강체를 실제 전투에서 확인하려고 만든 게임입니다. 제안에는 들어가지 않습니다</p></section></div><div class="pg-box"><div class="pg-bar"><b>하는 방법</b><ol class="pg-s"><li><i>1</i>챕터와 캐릭터를 고릅니다</li><li><i>2</i>전투는 자동으로 진행됩니다</li><li><i>3</i>전투가 멈추면 증강체를 고릅니다</li></ol></div><div class="play-frame"><iframe src="play2d.html?v=103" title="증강체 프로토타입" loading="lazy"></iframe></div></div><a class="play-open" href="play2d.html" target="_blank" rel="noopener">전체 화면으로 열기</a></div></article>')
            .replace('{{KBCSS}}', open('kb.css', encoding='utf8').read())
            .replace('{{BRIGHTCSS}}', open('bright.css', encoding='utf8').read())
            .replace('{{ANIMJS}}', open('anim.js', encoding='utf8').read())
            .replace('{{AUGCSS}}', open('aug.css', encoding='utf8').read() + open('play.css', encoding='utf8').read())
            .replace('{{AUGJS}}', open('aug.js', encoding='utf8').read().replace('{{ICONS_JSON}}', json.dumps(ICON, ensure_ascii=False)) + '\n' + open('proto.js', encoding='utf8').read()))
import visuals, grouping; page = grouping.apply(visuals.apply(page))   # 카드 위 그림
open('out.html', 'w', encoding='utf8').write(page)
print('ok', len(page), 'left:', re.findall(r'\{\{[A-Z]+\}\}', page))
for bad in ('·', '것'):
    print(bad, page.count(bad))

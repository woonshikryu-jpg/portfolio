"""v145 (2026-12-08): 구성 개편 — 사용자 결정
- 문제 정의 핵심 = 한 판에 쏟는 노력 대비 보상이 적다. 1-1을 세 가지(쏟는 게 크다, 돌아오는 게 적다, 쉴 곳이 없다)로
- 한 줄 정체성 = 지쳐도 쉴 곳, 져도 남는 것. PART 02에 2-1 두 기둥(학회 리그, 광장) 추가, 머무는 고리는 2-2
- 학회 리그를 PART 03(보상 체계 확장)으로 올리고, 안의 순서는 3-1 한 판의 보상 → 3-2 학회와 소속 → 3-3 시즌 → 3-4 승리 보상
- 광장 모드 = PART 04(신규 모드 설계), 광장 놀이 = PART 05(콘텐츠 설계), 06 단계별 확장 계획
- 학회 소속은 다음 시즌으로 이어지고(옮기면 연차가 처음부터), 연차와 역대 우승 깃발이 쌓인다
원본 hidden-summoners/original.html 을 읽어 고친 뒤 다시 쓴다. 다음에 python3 tools/lol-plan/build_parts.py
"""
import pathlib, re
from bs4 import BeautifulSoup

ROOT = pathlib.Path(__file__).resolve().parents[2]
P = ROOT / 'hidden-summoners' / 'original.html'
s = P.read_text(encoding='utf-8')
assert '두 기둥' not in s, '이미 v145가 적용된 파일'


def rep(a, b, n=1):
    global s
    c = s.count(a)
    assert c == n, (a[:60], c)
    s = s.replace(a, b)


# ── 1) 섹션 번호 다시 매기기 (본문 참고 번호 포함) ──
MAP = {'2-1': '2-2', '3-1': '4-1', '3-2': '4-2', '3-3': '4-3', '4-1': '5-1', '4-2': '5-2',
       '5-1': '3-2', '5-2': '3-1', '5-3': '3-3', '5-4': '3-4'}
b0 = s.index('<body')
b1 = s.index('<section class="finale')
mid = re.sub(r'(?<![\d.\-#a-zA-Z])([1-8]-[1-9])(?![\d%a-zA-Z])', lambda m: MAP.get(m.group(1), m.group(1)), s[b0:b1])
s = s[:b0] + mid + s[b1:]

# ── 2) 요약 ──
rep('<div><h2>한 판과 한 판 사이,<br><em class="kw kp0">쉬어 갈 광장</em>을 더한다</h2></div>',
    '<div><h2>지쳐도 쉴 곳,<br>져도 <em class="kw kp0">남는 것</em></h2>'
    '<p style="margin:10px 0 0;font:700 18px/1.5 \'Pretendard Variable\',Pretendard,sans-serif;color:#5A4A34">롤에 학회 리그와 광장을 더한다</p></div>')
rep('<h3><span class="dim">지치면, 유저는 롤을 끈다.</span><br>지쳐도, <em>롤을 끄지 않을 이유</em>를 만든다.</h3>',
    '<h3><span class="dim">30분을 쏟아도, 돌아오는 건 적다.<br>지쳐도, 쉴 곳이 없다.</span><br>그래서 져도 남는 <em>학회</em>, 쉬어 갈 <em>광장</em>을 더한다.</h3>')
rep('''      <tr><td>판이 끝난 뒤</td><td>결과 화면에서 바로 “계속하기”</td><td><b>광장에서 쉬며 다음 큐를 기다린다</b></td></tr>
      <tr><td>다음 판의 상태</td><td>피로, 감정이 쌓인 채 입장</td><td><b>감정을 내려놓고 입장</b></td></tr>
      <tr><td>패배의 의미</td><td>랭크 점수만 깎인다</td><td><b>학회 기여로 남는다</b></td></tr>''',
    '''      <tr><td>진 판의 보상</td><td>숙련도 조금, 랭크 점수는 깎인다</td><td><b>학회 기여와 개인 보상이 남는다</b></td></tr>
      <tr><td>판이 끝난 뒤</td><td>결과 화면에서 바로 “계속하기”</td><td><b>광장에서 쉬며 다음 큐를 기다린다</b></td></tr>
      <tr><td>다음 판의 상태</td><td>피로, 감정이 쌓인 채 입장</td><td><b>감정을 내려놓고 입장</b></td></tr>''')
rep('시즌마다 데마시아, 녹서스, 필트오버처럼 롤의 세력 이름을 딴 학회 하나를 고르고, 내 한 판이 그 학회의 점수가 됩니다(PART 05).',
    '데마시아, 녹서스, 필트오버처럼 롤의 세력 이름을 딴 학회 하나를 고르면 다음 시즌에도 이어지고, 내 한 판이 그 학회의 점수가 됩니다(PART 03).')
rep('<span class="chip">쉬지 않고 연속으로 큐를 돌리는 유저</span><span class="chip">열심히 하고도 져서 허탈한 유저</span>',
    '<span class="chip">열심히 하고도 져서 허탈한 유저</span><span class="chip">쉬지 않고 연속으로 큐를 돌리는 유저</span>')
a = '<tr><td>연속으로 큐를 돌리는 유저</td>'
b = '<tr><td>허탈한 유저</td>'
i, j = s.index(a), s.index(b)
k = s.index('</tr>', j) + 5
s = s[:i] + s[j:k] + s[i:j] + s[k:]
rep('''      <div class="card"><span class="num">01</span><h3>판 사이의 휴식</h3><p class="one">결과 화면에서 광장으로, 포로 경주, 1:1 결투장</p></div>
      <div class="card"><span class="num">02</span><h3>패배에도 남는 보상</h3><p class="one">학회 기여, 개인 보상, 잘 싸운 패배 보정</p></div>''',
    '''      <div class="card"><span class="num">01</span><h3>패배에도 남는 보상</h3><p class="one">학회 기여, 개인 보상, 잘 싸운 패배 보정</p></div>
      <div class="card"><span class="num">02</span><h3>판 사이의 휴식</h3><p class="one">결과 화면에서 광장으로, 포로 경주, 1:1 결투장</p></div>''')

# ── 3) 1-1 문제 정의: 세 가지 ──
rep('<div class="hk"><span class="hn">1-1</span>네 가지 문제</div><h2>한 판은 무겁고,<br><em class="kw kp1">쉴 곳</em>은 없다</h2>',
    '<div class="hk"><span class="hn">1-1</span>세 가지 문제</div><h2>쏟는 건 크고,<br><em class="kw kp1">돌아오는 건</em> 적고,<br>쉴 곳은 없다</h2>')
# 그림: 1 = 솔킬(쏟는 게 크다), 2 = S+ −23(돌아오는 게 적다), 3 = 계속하기(쉴 곳이 없다), 4 = 쉬어 가기 구상
i = s.index('<div class="wv" data-k="1"><figure class="illu">')
j = s.index('<div class="wv" data-k="2">')
s = s[:i] + s[j:]
for old, new in [('2', '1'), ('3', '2'), ('4', '3'), ('5', '4')]:
    rep(f'<div class="wv" data-k="{old}">', f'<div class="wv" data-k="{new}">')
i = s.index('<div class="story-steps"><div class="step" data-k="1"><div class="wtxt"><h3>한 판의 피로</h3>')
E = '</h2></div></div></div></div></div></section>'   # wtxt, step, story-steps, story, wrap
j = s.index(E, i) + len(E) - len('</div></div></section>')   # story, wrap 닫힘과 section은 남김
s = s[:i] + ('<div class="story-steps">'
             '<div class="step" data-k="1"><div class="wtxt"><h3>쏟는 게 크다</h3><p>30분 내내 집중해야 하고, 한 번 풀리면 팀 전체가 불리해진다. 팀 게임이라 내 판이 남 때문에 무너지고, 감정까지 상한다</p>'
             '<div class="feel">“조금만 풀려도 바로 티가 난다.”</div><div class="ev">근거, 랭크 한 판 31분 29초, 시작 2분 43초 한 번의 실수로 솔킬 (실제 게임 화면)</div></div></div>'
             '<div class="step" data-k="2"><div class="wtxt"><h3>돌아오는 게 적다</h3><p>롤의 보상은 과정의 재미와 승리다. 과정이 괴로웠고 졌다면, 그 30분에 돌아오는 건 숙련도 점수 조금과 랭크 점수 하락뿐. 쏟은 노력에 비해 너무 적다</p>'
             '<div class="feel">“30분을 버텼는데 남은 게 −23점.”</div><div class="ev">근거, 최고 등급(S+)을 받고도 랭크 점수 −23 (실제 결과 화면)</div></div></div>'
             '<div class="step" data-k="3"><div class="wtxt"><h3>쉴 곳이 없다</h3><p>결과 화면 다음은 바로 “계속하기”. 피로와 감정을 안은 채 다음 판으로, 그 판의 열 명이 함께 손해를 본다</p>'
             '<div class="feel">“한 판만 더… 하다가 기분만 상한 채 끝난다.”</div><div class="ev">근거, 롤 결과 화면의 다음 단계는 계속하기, 큐, 밴픽뿐</div></div></div>'
             '<div class="step" data-k="4"><div class="wtxt"><h2>만약,<br><em class="kw kp1">쏟은 만큼</em> 남고,<br><span class="qdim">계속하기</span> 대신<br><em class="kw kp1">쉬어 가기</em>를 고를 수 있다면?</h2></div></div>'
             '</div>') + s[j:]

# ── 4) PART 02: 2-1 두 기둥 + 문제 → 장치 표 ──
PILLARS = '''<section class="r-ionia" id="pillars">
  <div class="wrap">
    <div class="sec-head kp2">
      <div><div class="hk"><span class="hn">2-1</span>두 기둥</div><h2>져도 남는 <em class="kw kp2">학회</em>,<br>쉬어 가는 <em class="kw kp2">광장</em></h2></div>
    </div>
    <div class="grid g2 pl-grid">
      <div class="card pl-card"><span class="num">1</span><span class="pl-q">돌아오는 게 적다 → </span><h3>학회 리그</h3><p>쏟은 만큼 남는다. 진 판도 우리 학회의 기록이 되고, 잘 싸운 패배는 더 남는다. 같은 양이 내 개인 보상으로도 쌓이고, 학회는 다음 시즌으로 이어진다.</p><span class="pl-at">PART 03. 보상 체계 확장</span></div>
      <div class="card pl-card"><span class="num">2</span><span class="pl-q">쉴 곳이 없다 → </span><h3>광장</h3><p>결과 화면의 “쉬어 가기”로 광장에 나와, 포로 경주와 1:1 결투장으로 열을 식힌다. 큐가 잡히면 언제든 다시 협곡으로.</p><span class="pl-at">PART 04. 신규 모드 설계, PART 05. 콘텐츠 설계</span></div>
    </div>
    <div class="cs-band pl-band">학회는 한 판에 <em>의미</em>를, 광장은 판 사이에 <em>쉼</em>을 준다.</div>
    <p class="pl-note">두 기둥은 광장에서 만납니다. 광장이 곧 학회 본단이라, 쉬러 나온 곳에서 우리 학회의 순위와 풍경을 봅니다. 쏟는 게 크다는 문제는 두 기둥이 함께 덜어 줍니다. 판 사이에 쉬고, 같은 학회원이 팀 안에 보입니다.</p>
  </div>
</section>
'''
PL_CSS = '''
/* v145 2-1 두 기둥 */
#pillars .pl-grid{margin-top:26px;gap:16px}
#pillars .pl-card{padding:26px 26px 22px;gap:8px}
#pillars .pl-card h3{font:800 26px/1.3 'Hahmlet',serif;margin:0;color:#2A2118}
#pillars .pl-card p{font:500 16px/1.65 'Pretendard Variable',Pretendard,sans-serif;color:#4A3E2E;margin:2px 0 0}
#pillars .pl-q{font:700 15px/1.3 'Pretendard Variable',Pretendard,sans-serif;color:#9A6A1E}
#pillars .pl-at{margin-top:auto;padding-top:10px;font:600 13px/1.4 'Pretendard Variable',Pretendard,sans-serif;color:#8A7A60}
#pillars .pl-band em{font-style:normal;color:#2F7A3A}
#pillars .pl-note{margin:14px 2px 0;font:500 15px/1.7 'Pretendard Variable',Pretendard,sans-serif;color:#5A4A34}
@media(max-width:900px){#pillars .pl-grid{grid-template-columns:1fr}}
'''
rep('<section class="r-ionia" id="loop">', PILLARS + '<section class="r-ionia" id="loop">')
first = s.index('</style>')
s = s[:first] + PL_CSS + s[first:]

i = s.index('문제마다 어떤 장치가 대응하나<span class="sum">PART 01의 네 가지 문제 → 해결 장치</span>')
t0 = s.index('<table>', i); t1 = s.index('</table>', t0) + 8
s = s[:t0] + '''<table>
        <tr><th style="width:30%">문제</th><th>장치</th><th>어디서</th></tr>
        <tr><td>쏟는 게 크다</td><td>판 사이에 쉬어 가는 광장, 보기만 해도 되는 포로 경주, 같은 학회원이 보이는 팀</td><td>4-2, 5-2, 3-1</td></tr>
        <tr><td>돌아오는 게 적다</td><td>져도 남는 학회 기여, 잘 싸운 패배 보정, 개인 보상, 다음 시즌으로 이어지는 학회</td><td>3-1, 3-2</td></tr>
        <tr><td>쉴 곳이 없다</td><td>결과 화면에서 바로 광장으로, 쉬고 온 판에 휴식 보너스</td><td>4-3, 3-1</td></tr></table>''' + s[t1:]
rep('PART 01의 네 가지 문제 → 해결 장치', 'PART 01의 세 가지 문제 → 해결 장치')

# ── 5) 학회 리그(PART 03) 내용 ──
rep('<div class="hk"><span class="hn">3-2</span>학회</div><h2>학회는, 시즌마다 고르는<br><em class="kw kp2">나의 팀</em></h2>',
    '<div class="hk"><span class="hn">3-2</span>학회와 소속</div><h2>시즌은 바뀌어도,<br><em class="kw kp2">학회는 이어진다</em></h2>')
rep('<h3>고른다</h3><p class="one">시즌 시작 때 세 학회 중 하나, 시즌 끝까지 함께</p>',
    '<h3>고른다</h3><p class="one">처음 한 번 고르면, 다음 시즌에도 그대로 이어진다</p>')
rep('<h3>남는다</h3><p class="one">학회 순위, 본단 풍경, 개인 보상과 계급</p>',
    '<h3>쌓인다</h3><p class="one">연차, 역대 우승 깃발, 개인 보상과 계급</p>')
rep('<h3 class="cs-sub">시즌마다 아끼는 세력을 고르면, 그 이름의 학회원이 된다</h3>',
    '<h3 class="cs-sub">아끼는 세력을 고르면, 그 이름의 학회원이 된다</h3>')
rep('<li><b>시즌 시작 때 한 번</b> 학회를 고릅니다. 고른 학회의 학회원이 되고, <b>시즌이 끝날 때까지 바꿀 수 없습니다</b>. 한 번 고른 학회와 끝까지 함께하기 때문에 응원할 이유가 흔들리지 않습니다.</li>',
    '<li><b>처음 한 번</b> 학회를 고르면, <b>다음 시즌에도 자동으로 이어집니다</b>. 스포츠 팬이 해마다 팀을 다시 고르지 않듯, 새로 시작하는 건 순위이지 소속이 아닙니다.</li>'
    '\n            <li>옮기고 싶으면 <b>시즌 시작 때만</b> 옮길 수 있습니다. 시즌 중에는 바꿀 수 없고, 옮기면 <b>연차가 처음부터</b> 다시 시작합니다.</li>')
rep('<h4>쏠림 대비</h4>',
    '''<h4>연차</h4>
          <ul>
            <li>같은 학회에 머문 시즌 수가 <b>연차</b>로 쌓입니다. “데마시아 학회 3시즌째”처럼 광장 이름표와 로딩 화면의 학회 문양 옆에 보입니다.</li>
            <li>시즌 계급(견습 → 정회원 → 수석)은 시즌마다 새로 오르고, 연차는 시즌이 바뀌어도 이어집니다. 오래 함께한 학회원이 광장에서 드러납니다.</li>
          </ul>
          <h4>쏠림 대비</h4>''')
rep('<td>시즌 누적 기여로 견습 → 정회원 → 수석. 광장 이름표, 로브 장식으로 보이고, 시즌이 끝나면 기념 테두리로 남는다</td>',
    '<td>시즌 누적 기여로 견습 → 정회원 → 수석. 광장 이름표, 로브 장식으로 보이고, 시즌이 끝나면 기념 테두리로 남는다. 계급과 따로, 같은 학회에 머문 시즌 수가 연차로 이어진다(3-2)</td>')
rep('<b>이기는 학회로 몰려가기</b><p class="ln1">학회는 시즌 시작 때 한 번만 고르고, 시즌 중에는 바꿀 수 없다.</p>',
    '<b>이기는 학회로 몰려가기</b><p class="ln1">시즌 중에는 바꿀 수 없고, 시즌 시작 때 옮기면 연차가 처음부터 다시 시작한다.</p>')
rep('<div class="hk"><span class="hn">3-1</span>학회 기여</div>', '<div class="hk"><span class="hn">3-1</span>한 판의 보상</div>')
rep('지난 시즌 순위는 이어지지 않습니다.</li>',
    '지난 시즌 순위는 이어지지 않습니다. 대신 우승한 시즌마다 그 학회 구역에 <b>우승 깃발</b>이 하나씩 늘어, 학회의 역사로 남습니다.</li>')
rep('결과는 학회의 역대 기록으로 남습니다.</li>', '결과는 우승 깃발과 학회의 역대 기록으로 남습니다.</li>')

# ── 6) 결론 표 ──
i = s.index('<h3 class="sub">문제와 해결, 한눈에</h3>')
t0 = s.index('<table>', i); t1 = s.index('</table>', t0) + 8
s = s[:t0] + '''<table>
      <tr><th style="width:22%">문제 (1-1)</th><th>해결</th><th style="width:14%">어디서</th></tr>
      <tr><td>쏟는 게 크다</td><td>판 사이에 쉬어 가는 광장, 보기만 해도 되는 포로 경주, 같은 학회원이 보이는 팀</td><td>4-2, 5-2, 3-1</td></tr>
      <tr><td>돌아오는 게 적다</td><td>져도 남는 학회 기여, 개인 보상, 잘 싸운 패배 보정, 이어지는 학회 연차</td><td>3-1, 3-2</td></tr>
      <tr><td>쉴 곳이 없다</td><td>결과 화면의 “쉬어 가기”, 쉬고 온 판의 휴식 보너스</td><td>4-3, 3-1</td></tr>
      <tr><td>회사 입장</td><td>판 수가 줄어도 접속은 이어지고, 쉬는 동안에도 스킨이 보인다</td><td>6-5</td></tr>
    </table>''' + s[t1:]

# ── 7) 장면(스크롤판) PART 제목, 왼쪽 목차 ──
rep('PART 03. 광장 모드 설계', 'PART 04. 신규 모드 설계', s.count('PART 03. 광장 모드 설계'))
rep('PART 04. 광장 놀이', 'PART 05. 콘텐츠 설계', s.count('PART 04. 광장 놀이'))
rep('PART 05. 학회 리그', 'PART 03. 보상 체계 확장')
rep('<p>쉬고 나면, 다시 협곡으로<br>우리 학회의 이름을 걸고</p>', '<p>쏟은 만큼, 학회에 남는다<br>우리 학회의 이름을 걸고</p>')
rep('PART 06. 확장 계획', 'PART 06. 단계별 확장 계획', s.count('PART 06. 확장 계획'))
rep('<a href="#" data-go=".scene[data-mode=harbor]"><span><em>03</em><i>광장 모드 설계</i></span></a><a href="#" data-go=".scene[data-mode=snow]"><span><em>04</em><i>광장 놀이</i></span></a><a href="#" data-go=".scene[data-mode=doors]"><span><em>05</em><i>학회 리그</i></span></a><a href="#" data-go=".scene[data-mode=dawn]"><span><em>06</em><i>확장 계획</i></span></a>',
    '<a href="#" data-go=".scene[data-mode=doors]"><span><em>03</em><i>보상 체계 확장</i></span></a><a href="#" data-go=".scene[data-mode=harbor]"><span><em>04</em><i>신규 모드 설계</i></span></a><a href="#" data-go=".scene[data-mode=snow]"><span><em>05</em><i>콘텐츠 설계</i></span></a><a href="#" data-go=".scene[data-mode=dawn]"><span><em>06</em><i>단계별 확장 계획</i></span></a>')

# ── 8) 순서 바꾸기: 학회(세 개의 문 장면 + 설명) → 핵심 콘셉트 다음 ──
soup = BeautifulSoup(s, 'html.parser')
ls = [0]
for n, ch in enumerate(s):
    if ch == '\n': ls.append(n + 1)
def off(t): return ls[t.sourceline - 1] + t.sourcepos
kids = [c for c in soup.body.children if getattr(c, 'name', None)]
st = [off(k) for k in kids]
end = s.rindex('</body>')
chunks = [s[st[n]:(st[n + 1] if n + 1 < len(kids) else end)] for n in range(len(kids))]
def find(pred):
    r = [n for n, k in enumerate(kids) if pred(k)]
    assert len(r) == 1, r
    return r[0]
i_doors = find(lambda k: k.get('data-mode') == 'doors')
i_acad = find(lambda k: 'ex' in (k.get('class') or []) and k.find('section', id='academy'))
i_contrib = find(lambda k: 'ex' in (k.get('class') or []) and k.find('section', id='contrib'))
i_harbor = find(lambda k: k.get('data-mode') == 'harbor')
# academy 섹션을 contrib 섹션 바로 뒤로
ac = chunks[i_acad]
a0 = ac.index('<section class="cs" id="academy">'); a1 = ac.rindex('</section>') + len('</section>')
acad_sec = ac[a0:a1]
ct = chunks[i_contrib]
c0 = ct.index('<section class="r-demacia" id="season">')
chunks[i_contrib] = ct[:c0] + acad_sec + '\n' + ct[c0:]
order = list(range(len(kids)))
order.remove(i_acad); order.remove(i_doors); order.remove(i_contrib)
at = order.index(i_harbor)
order[at:at] = [i_doors, i_contrib]
s = s[:st[0]] + ''.join(chunks[n] for n in order) + s[end:]

rep('PART 03. 데마시아 항구', 'PART 04. 데마시아 항구')
P.write_text(s, encoding='utf-8')
print('ok', len(s))

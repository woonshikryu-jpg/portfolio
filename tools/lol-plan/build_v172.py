"""v172 (2026-12-11): 요약에서 '유저마다 준비한 것'을 핵심으로 드러냄(사용자: 하나의 콘텐츠로 모두를 붙잡지 않고,
유저별로 세분화해 "너를 위해 이걸 준비했어"가 기획의 핵심)
- 요약 첫 문장(whybox h3) 아래에 한 줄: 하나의 콘텐츠로 모두를 붙잡지 않는다 / 유저마다 들를 이유를 따로 준비했다
- 「타깃 유저」 칩 + 접힌 「유저별로 달라지는 것」 표 → 항상 펼친 「타깃 유저마다 준비한 것」 표로 바꾸고,
  주요 용어(gloss)보다 위, 요약 카드 01~03보다 위로 올림. 칸 이름 '이 기획에서' → '준비한 것'
원본 hidden-summoners/original.html 을 고친 뒤 python3 tools/lol-plan/build_parts.py
"""
import pathlib
P = pathlib.Path(__file__).resolve().parents[2] / 'hidden-summoners' / 'original.html'
s = P.read_text(encoding='utf-8')

def rep(a, b):
    global s
    assert s.count(a) == 1, a[:60]
    s = s.replace(a, b)

# 1. 요약 첫 문장 아래 한 줄
rep('그래서 패배해도 남는 <em>학회</em>, 쉬어 갈 <em>광장</em>을 더한다.</h3>',
    '그래서 패배해도 남는 <em>학회</em>, 쉬어 갈 <em>광장</em>을 더한다.</h3>'
    '<p class="core-line">하나의 콘텐츠로 모두를 붙잡지 않는다. <b>유저마다 들를 이유를 따로 준비했다.</b></p>')

# 2. 접힌 표를 꺼내 항상 펼친 표로
a = s.index('    <div class="who"><span class="who-l">타깃 유저</span>')
b = s.index('\n', a) + 1
old = s[a:b]
t0 = old.index('<table>'); t1 = old.index('</table>') + len('</table>')
table = old[t0:t1].replace('<th>이 기획에서</th>', '<th>준비한 것</th>')
note_a = old.index('<span class="note">'); note_b = old.index('</span>', note_a) + len('</span>')
note = '<p class="wo-note">' + old[note_a:note_b][len('<span class="note">'):-len('</span>')] + '</p>'
s = s[:a] + s[b:]
new = ('    <div class="who-open"><div class="wo-h"><span class="who-l">타깃 유저마다 준비한 것</span>'
       '<span class="wo-sum">같은 광장, 다른 이유로 들어온다</span></div>'
       + table + note + '</div>\n')
g = s.index('    <div class="gloss">')
s = s[:g] + new + s[g:]

CSS = '''/* v172 요약: 유저마다 준비한 것 */
.ex .core-line{margin:14px 0 18px;font:600 18px/1.6 'Pretendard Variable',Pretendard,'Noto Sans KR',sans-serif;color:#3A424C}
.ex .core-line b{color:#111418;font-weight:800;box-shadow:inset 0 -.42em 0 rgba(232,181,74,.38)}
.ex .who-open{margin:0 0 26px}
.ex .who-open .wo-h{display:flex;align-items:baseline;flex-wrap:wrap;gap:6px 12px;margin:0 0 10px}
.ex .who-open .wo-sum{font:800 19px/1.4 'Pretendard Variable',Pretendard,'Noto Sans KR',sans-serif;color:#111418}
.ex .who-open table{margin:0 0 10px}
.ex .who-open td:first-child{font-weight:800;color:#111418}
.ex .who-open td:last-child,.ex .who-open th:last-child{color:#0B5FA5}
.ex .who-open td:last-child{font-weight:600}
.ex .who-open .wo-note{margin:0;padding:10px 14px;font:600 14px/1.6 'Pretendard Variable',Pretendard,'Noto Sans KR',sans-serif;background:#F4F6F8;border-left:3px solid var(--accent);border-radius:8px;color:#3A424C}
'''
k = s.index('</style>')
s = s[:k] + CSS + s[k:]
P.write_text(s, encoding='utf-8')
print('v172 done')

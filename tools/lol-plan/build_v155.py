"""v155 (2026-12-09): 5-2 보상 세 칸의 설명을 가로로 맞춤(사용자 요청)
- 1줄: 제목과 한 줄 설명 / 2줄: 핵심 설명(다크호스 문장, 점수표, 포인트 문장) / 3줄: 덧붙임(소신 문장, 주간 순위, 꾸밈 그림)
- 칸마다 h, m, x 세 덩어리로 나누고 subgrid로 세 칸의 줄 높이를 맞춤
원본 hidden-summoners/original.html 을 고친 뒤 python3 tools/lol-plan/build_parts.py
"""
import pathlib, re
P = pathlib.Path(__file__).resolve().parents[2] / 'hidden-summoners' / 'original.html'
s = P.read_text(encoding='utf-8')
i = s.index('<div class="pr-cells c3">'); j = s.index('<span class="pr-note">', i)
blk = s[i:j]
cells = re.findall(r'<div class="pr-cell rw">(.*?)</div>(?=<div class="pr-cell rw">|</div></div></div>)', blk, re.S)
assert len(cells) == 3, len(cells)
def split(c):
    h = re.match(r'(<b>.*?</b><span class="rw-sub">.*?</span>)(.*)', c, re.S)
    head, rest = h.group(1), h.group(2)
    m = re.match(r'(<p class="pr-big">.*?</p>|<div class="pr-pts">.*?</div>)(.*)', rest, re.S)
    return f'<div class="pr-cell rw"><div class="h">{head}</div><div class="m">{m.group(1)}</div><div class="x">{m.group(2)}</div></div>'
new = '<div class="pr-cells c3">' + ''.join(split(c) for c in cells) + '</div></div></div>'
assert blk.endswith('</div></div></div>'), blk[-40:]
s = s[:i] + new + s[j:]
CSS = '''
/* v155 보상: 세 칸의 줄을 가로로 맞춤 */
.pr-c.rwbox .pr-cells.c3{grid-template-rows:auto auto auto;row-gap:0}
.pr-c.rwbox .pr-cell.rw{grid-row:span 3;display:grid;grid-template-rows:subgrid;gap:0}
.pr-c.rwbox .pr-cell.rw .h{padding-bottom:14px}
.pr-c.rwbox .pr-cell.rw .m{padding:14px 0;border-top:1px solid #E7DECA}
.pr-c.rwbox .pr-cell.rw .x{padding-top:14px;border-top:1px solid #E7DECA}
.pr-c.rwbox .pr-cell.rw .m>*,.pr-c.rwbox .pr-cell.rw .x>*:first-child{margin-top:0}
.pr-c.rwbox .pr-cell.rw .x .pr-foot{font-size:16px;line-height:1.6;color:#2E2A24;font-weight:600}
.pr-c.rwbox .pr-cell.rw .x .pr-cap{margin-top:8px}
@media(max-width:900px){.pr-c.rwbox .pr-cell.rw{grid-row:auto;grid-template-rows:auto}}
'''
k = s.index('/* v145 2-1 해결 방향')
s = s[:k] + CSS.strip() + '\n\n' + s[k:]
P.write_text(s, encoding='utf-8'); print('ok')

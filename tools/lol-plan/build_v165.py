"""v165 (2026-12-09): 3-1 「순위 정하기」 「어뷰징 막기」 칸 디자인 수정(사용자 요청: 기획서 테마에 어울리게)
- 칸 안의 칸, 점선, 빨간 왼쪽 띠를 없애고 양피지 판 한 장(기획서의 .acc와 같은 바탕, 금색 테두리) 위에 줄로
- 줄 = 왼쪽 제목(Hahmlet) | 오른쪽 설명, 줄 사이 금색 가는 선, 제목 칸과 설명 칸 사이 금색 세로선
- 어뷰징: 위에 「막아야 할 행동 | 막는 방법」 머리줄, 행동은 짙은 붉은 갈색
원본 hidden-summoners/original.html 을 고친 뒤 python3 tools/lol-plan/build_parts.py
"""
import pathlib, re
P = pathlib.Path(__file__).resolve().parents[2] / 'hidden-summoners' / 'original.html'
s = P.read_text(encoding='utf-8')
a = s.index('<div class="pr-c wide box5" style="margin-top:18px"><div class="pr-t"><b>순위 정하기</b>')
b = s.index('<span class="note">수치는 구조를 보여 주는 예시이며', a)
blk = s[a:b]
boxes = re.findall(r'<div class="pr-c wide box5"[^>]*><div class="pr-t"><b>(.*?)</b><span>(.*?)</span></div><div class="pr-cells c2">(.*?)</div></div>(?=<div class="pr-c|\s*$)', blk, re.S)
assert len(boxes) == 2, len(boxes)
def rows(cells):
    out = ''
    for t, body in re.findall(r'<div class="pr-cell(?: ab)?"><b>(.*?)</b>(.*?)</div>', cells, re.S):
        ps = re.findall(r'<p class="ln1">(.*?)</p>', body, re.S)
        out += '<div class="ld-r"><div class="ld-k">' + t + '</div><div class="ld-v">' + ''.join(f'<p>{x}</p>' for x in ps) + '</div></div>'
    return out
(t1, s1, c1), (t2, s2, c2) = boxes
new = (f'<div class="ld" style="margin-top:18px"><div class="ld-h"><b>{t1}</b><span>{s1}</span></div>{rows(c1)}</div>'
       f'<div class="ld ab" style="margin-top:14px"><div class="ld-h"><b>{t2}</b><span>막아야 할 행동과, 그것을 막는 방법</span></div>'
       f'<div class="ld-r ld-th"><div class="ld-k">막아야 할 행동</div><div class="ld-v">막는 방법</div></div>{rows(c2)}</div>\n          ')
s = s[:a] + new + s[b:]
CSS = '''/* v165 3-1 순위 정하기, 어뷰징 막기: 양피지 판 위의 줄 */
.ld{background:linear-gradient(180deg,#FFFCF4,#FBF3E2);border:1px solid #E3CF9F;border-radius:14px;box-shadow:0 6px 16px rgba(90,60,20,.06);padding:8px 30px 10px}
.ld-h{padding:20px 0 16px;border-bottom:2px solid #C8AA6E}
.ld-h b{display:block;font:800 24px/1.25 'Hahmlet',serif;color:#2A2118;letter-spacing:-.02em}
.ld-h span{display:block;margin-top:6px;font-size:15.5px;font-weight:600;color:#8A5A1E}
.ld-r{display:grid;grid-template-columns:minmax(180px,30%) minmax(0,1fr);border-top:1px solid #EADBB5}
.ld-h+.ld-r{border-top:0}
.ld-k{padding:18px 24px 18px 0;font:800 18px/1.45 'Hahmlet',serif;color:#2A2118;border-right:1px solid #E3CF9F}
.ld-v{padding:18px 0 18px 26px}
.ld-v p{margin:0;font-size:16px;line-height:1.7;color:#3B3226}
.ld-v p+p{margin-top:6px}
.ld-v em{font-style:normal;font-weight:800;color:#B4441C}
.ld.ab .ld-k{color:#9A2B2B}
.ld .ld-th .ld-k,.ld .ld-th .ld-v{padding-top:12px;padding-bottom:10px;font:800 13.5px/1.3 'Pretendard Variable',Pretendard,sans-serif;color:#8A5A1E;letter-spacing:.02em}
@media(max-width:800px){.ld{padding:4px 18px 8px}.ld-r{grid-template-columns:1fr}.ld-k{border-right:0;padding:16px 0 4px}.ld-v{padding:0 0 16px}.ld-th{display:none}}
'''
k = s.index('/* v157 포인트 줄'); s = s[:k] + CSS + s[k:]
P.write_text(s, encoding='utf-8'); print('ok')

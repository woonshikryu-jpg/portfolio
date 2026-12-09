"""v169 (2026-12-10): 2-1 해결 방향 정리(사용자: 숫자 동그라미, 노란 「문제」 꼬리표, 아이보리 설명 칸이 테마와 안 맞고 설명이 대충 쓰임)
- 카드 = 그림(제목만) + 같은 흰 판 안에 「문제 | 해결」 두 줄(3-1 .ld와 같은 줄 구성) + 자세히 볼 PART 링크
- 숫자 동그라미(순서가 아님)와 노란 꼬리표 삭제
- 문구를 PART 01 문제 정의와 맞춰 다시 씀, 띠 문장은 문제 두 개(돌아오는 게 적다, 쉴 곳이 없다)에 대응하게
- 아래 흐린 문단은 「둘이 만나는 곳」 흰 판 두 줄로
원본 hidden-summoners/original.html 을 고친 뒤 python3 tools/lol-plan/build_parts.py
"""
import pathlib
P = pathlib.Path(__file__).resolve().parents[2] / 'hidden-summoners' / 'original.html'
s = P.read_text(encoding='utf-8')
a = s.index('    <div class="grid g2 pl-grid">', s.index('id="pillars"'))
b = s.index('  </div>\n</section>', a)
def col(img, style, title, prob, sol, links):
    st = f' style="{style}"' if style else ''
    lk = ''.join(f'<a href="#{h}">{t}</a>' for h, t in links)
    return (f'<article class="pl2"><div class="pl2-img"><img src="../assets/img/lol/{img}" alt="" loading="lazy"{st}><h3>{title}</h3></div>'
            f'<div class="pl2-r"><div class="k">문제</div><p>{prob}</p></div>'
            f'<div class="pl2-r on"><div class="k">해결</div><p>{sol}</p></div>'
            f'<div class="pl2-at">자세히 {lk}</div></article>')
new = ('    <div class="pl2-grid">'
  + col('demacia-hq.jpg', '', '학회 리그',
        '30분을 쏟고 패배하면 남는 건 랭크 점수 하락뿐. 들인 시간에 비해 돌아오는 게 적다.',
        '한 판마다 학회 기여가 쌓인다. 패배해도 참여한 만큼, 잘 싸운 패배는 더 받고, 같은 만큼 내 개인 보상으로도 남는다. 학회 기록은 다음 시즌으로 이어진다.',
        [('p3', 'PART 03 보상 체계 확장')])
  + col('plaza-map3.jpg', 'object-position:50% 60%', '광장',
        '결과 화면 다음은 바로 “계속하기”. 피로와 감정을 안은 채 다음 판에 들어간다.',
        '결과 화면의 “쉬어 가기”로 광장에 나와, 포로 경주와 1:1 결투장으로 열을 식힌다. 큐는 광장에서도 돌아가, 잡히면 바로 협곡으로 돌아간다.',
        [('p4', 'PART 04 신규 모드 설계'), ('p5', 'PART 05 콘텐츠 설계')])
  + '</div>\n'
  + '    <div class="cs-band pl-band">학회는 한 판에 <em>남는 것</em>을, 광장은 한 판과 한 판 사이에 <em>쉴 곳</em>을 준다.</div>\n'
  + '    <div class="pl2-meet"><div class="h">둘은 한곳에서 만난다</div>'
    '<div class="pl2-r"><div class="k">광장 = 학회 본단</div><p>쉬러 나온 곳에서 우리 학회의 순위와 풍경을 본다. 쉬는 시간도 학회 안에서 보낸다.</p></div>'
    '<div class="pl2-r"><div class="k">쏟는 게 크다</div><p>세 번째 문제는 둘이 함께 덜어 준다. 한 판과 한 판 사이에 쉬고 들어가고, 같은 학회원이 팀 안에 보여 남 때문에 무너진다는 느낌이 줄어든다.</p></div></div>\n')
s = s[:a] + new + s[b:]
CSS = '''/* v169 2-1 해결 방향: 흰 판 + 문제 | 해결 줄 */
#pillars .pl2-grid{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-top:26px}
#pillars .pl2{background:var(--u-bg,rgba(255,255,255,.9));border:1px solid var(--u-bd,#E6E8EB);border-radius:14px;overflow:hidden;display:flex;flex-direction:column}
#pillars .pl2-img{position:relative;height:220px;overflow:hidden}
#pillars .pl2-img img{width:100%;height:100%;object-fit:cover;display:block;transition:transform .6s}
#pillars .pl2:hover .pl2-img img{transform:scale(1.03)}
#pillars .pl2-img::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(17,20,24,0) 40%,rgba(17,20,24,.75))}
#pillars .pl2-img h3{position:absolute;left:24px;bottom:18px;z-index:1;margin:0;font:800 30px/1.2 'Pretendard Variable',Pretendard,'Noto Sans KR',sans-serif;color:#fff;letter-spacing:-.02em}
#pillars .pl2-r{display:grid;grid-template-columns:64px minmax(0,1fr);gap:16px;padding:16px 24px;border-top:1px solid #E6E8EB}
#pillars .pl2-img+.pl2-r{border-top:0}
#pillars .pl2-r .k{font:800 15px/1.7 'Pretendard Variable',Pretendard,sans-serif;color:#5B6470}
#pillars .pl2-r.on .k{color:var(--accent,#2F7A3A)}
#pillars .pl2-r p{margin:0;font:500 16px/1.7 'Pretendard Variable',Pretendard,'Noto Sans KR',sans-serif;color:#2E3440}
#pillars .pl2-r.on p{color:#111418;font-weight:600}
#pillars .pl2-at{margin-top:auto;padding:14px 24px 18px;border-top:1px solid #E6E8EB;font:600 14px/1.5 'Pretendard Variable',Pretendard,sans-serif;color:#5B6470;display:flex;flex-wrap:wrap;gap:6px 14px;align-items:center}
#pillars .pl2-at a{color:#111418;text-decoration:none;border-bottom:1px solid #C9CED6}
#pillars .pl2-at a:hover{border-bottom-color:#111418}
#pillars .pl-band em{color:var(--accent,#2F7A3A);font-weight:800}
#pillars .pl2-meet{margin-top:14px;background:var(--u-bg,rgba(255,255,255,.9));border:1px solid var(--u-bd,#E6E8EB);border-radius:14px;padding:6px 0 4px}
#pillars .pl2-meet .h{padding:14px 24px 10px;font:800 17px/1.4 'Pretendard Variable',Pretendard,sans-serif;color:#111418}
#pillars .pl2-meet .pl2-r{grid-template-columns:150px minmax(0,1fr)}
#pillars .pl2-meet .pl2-r .k{color:#111418}
@media(max-width:800px){#pillars .pl2-grid{grid-template-columns:1fr}#pillars .pl2-meet .pl2-r,#pillars .pl2-r{grid-template-columns:1fr;gap:4px}}
'''
k = s.index('/* v157 포인트 줄'); s = s[:k] + CSS + s[k:]
P.write_text(s, encoding='utf-8'); print('ok')

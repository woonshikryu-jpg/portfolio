"""v166 (2026-12-09): 기획서 본문 칸 테마 통일(사용자 요청: 아이보리 칸이 섞여 테마가 이상함)
- 기준 = 기획서 칸 대부분이 쓰는 모양: 반투명 흰 판 rgba(255,255,255,.9) + 회색 가는 테두리 #E6E8EB, 둥글기 14px, 프리텐다드
- 아이보리, 양피지, 베이지 바탕과 금색 선을 이 기준으로(순위 판 .rk, 보상 .rwbox, 3-1 .ld, 노란 강조 띠 .cs-band, .pl-desc, .card.tint, .racecard, 포로 경주 칸들)
- 판 안의 옅은 띠는 회색 #F4F5F7 하나, 글자색은 본문 #2E3440, 보조 #5B6470, 제목 #111418
- 위 메뉴, 왼쪽 목차, 장면 위 큰 제목(Cinzel, Hahmlet)은 그대로
</head> 바로 앞에 <style id="v166-unify"> 블록을 넣는다(가장 나중이라 앞 규칙을 덮음)
"""
import pathlib
P = pathlib.Path(__file__).resolve().parents[2] / 'hidden-summoners' / 'original.html'
s = P.read_text(encoding='utf-8')
CSS = r'''<style id="v166-unify">
/* v166 본문 칸 테마 통일: 반투명 흰 판 + 회색 가는 테두리 + 프리텐다드 */
:root{--u-bg:rgba(255,255,255,.9);--u-bd:#E6E8EB;--u-tint:#F4F5F7;--u-ink:#111418;--u-body:#2E3440;--u-sub:#5B6470}
.cs-band{background:var(--u-bg)!important;border:1px solid var(--u-bd);color:var(--u-ink)}
.ct-item{border:1px solid var(--u-bd)!important;font-family:'Pretendard Variable',Pretendard,'Noto Sans KR',sans-serif}
#pillars .pl-desc{background:var(--u-bg);border-color:var(--u-bd);box-shadow:none}
.card.tint{background:var(--u-bg)!important;border-color:var(--u-bd)!important}
.racecard{background:#fff;border:1px solid var(--u-bd)}
.rc-row.solo{background:#EEF3FA!important;outline-color:#2F5D8A}
/* 포로 경주 */
.pr{color:var(--u-body)}
.pr-h,.pr-page .pr-h{color:var(--u-ink)}
.pr-h small,.pr-t span,.rw-sub,.pr-foot,.pr-cap,.pr-note{color:var(--u-sub)!important}
.pr-time div{border-color:var(--u-bd)}
.pr-time div.mid{border-color:#2F5D8A}
.pr-c{border-color:var(--u-bd)}
.pr-cell{background:var(--u-tint);border-color:var(--u-bd)}
.pr-cell p,.pr-big,.pr-c ul{color:var(--u-body)}
.pr-chips span,.pr-types div,.pr-deco div,.pr-deco figure,.pr-pts span,.pr-cell .pr-pts span,.pr-c.rwbox .pr-cell .pr-pts span,.pr-c.rwbox .pr-cell.rw:nth-child(3) .pr-deco figure{background:var(--u-tint)!important}
.pr-pts span,.pr-deco span,.pr-deco figure span,.pr-c.rwbox .pr-cell.rw:nth-child(3) .pr-deco figure span{color:var(--u-sub)}
.pr-pts b,.pr-deco b{color:var(--u-ink)}
.pr-q{background:var(--u-bg);border-color:var(--u-bd)}
.pr-q b{color:var(--u-ink)}.pr-q span{color:var(--u-body)}
.rk{background:linear-gradient(90deg,var(--u-bg) calc(23.077% - 1.85px),transparent calc(23.077% - 1.85px),transparent calc(23.077% + 2.15px),var(--u-bg) calc(23.077% + 2.15px));color:var(--u-ink)}
.rk-r+.rk-r>.rk-l,.rk-r+.rk-r>.rk-b{border-top-color:var(--u-bd)}
.rk-l span,.rk-g small,.rk-trk figcaption{color:var(--u-sub)}
.rk-p,.rk-i p,.rk-g p,.rk-dl dd{color:var(--u-body)}
.rk-b>.rk-p{background:var(--u-tint);color:var(--u-body)}
.rk-leg{color:var(--u-body)}
.rk-g svg path[stroke="#D9CFB8"],.rk-pack .ln{stroke:var(--u-bd);background:var(--u-bd)}
.pr-c.rwbox{background:var(--u-bg);border:1px solid var(--u-bd);box-shadow:none;border-radius:14px}
.pr-c.rwbox .pr-t span{color:var(--u-sub)}
.pr-c.rwbox .pr-cell.rw{border-top-color:var(--u-bd)}
.pr-c.rwbox .pr-cell.rw .x .pr-foot{color:var(--u-body)!important}
/* 3-1 순위 정하기, 어뷰징 막기 */
.ld{background:var(--u-bg);border:1px solid var(--u-bd);box-shadow:none}
.ld-h{border-bottom:2px solid #D5D9DF}
.ld-h b{font-family:'Pretendard Variable',Pretendard,'Noto Sans KR',sans-serif;color:var(--u-ink)}
.ld-h span,.ld .ld-th .ld-k,.ld .ld-th .ld-v{color:var(--u-sub)}
.ld-r{border-top-color:var(--u-bd)}
.ld-k{font-family:'Pretendard Variable',Pretendard,'Noto Sans KR',sans-serif;color:var(--u-ink);border-right-color:var(--u-bd)}
.ld.ab .ld-k{color:#B4232A}
.ld-v p{color:var(--u-body)}
@media(max-width:900px){.rk{background:var(--u-bg)}}
</style>
'''
assert 'id="v166-unify"' not in s
k = s.index('</head>'); s = s[:k] + CSS + s[k:]
P.write_text(s, encoding='utf-8'); print('ok')

"""v171 (2026-12-10): 6-4 MMO로 잇기 정리(사용자: 난잡하고 시선이 흩어짐)
- 칸 7개(그림 칸 + 안쪽 카드 3 + 아래 카드 3)를 흰 판 하나로: 그림 → 한 줄 요지 → 「광장 → MMO」 두 줄 → 누구에게 좋은가 세 칸(선으로만 나눔)
- '회사에게'와 '라이엇에게'가 같은 대상이라 헷갈림 → 개발 비용 / MMO 출시 전까지 / 유저 로 나눔
원본 hidden-summoners/original.html 을 고친 뒤 python3 tools/lol-plan/build_parts.py
"""
import pathlib
P = pathlib.Path(__file__).resolve().parents[2] / 'hidden-summoners' / 'original.html'
s = P.read_text(encoding='utf-8')
a = s.index('<div class="hs-map shot-row card"><figure class="shot"><img src="../assets/img/lol/stage3.jpg"')
b = s.index('</div></section>', a)
new = ('<div class="mm">'
 '<figure class="mm-img"><img src="../assets/img/lol/stage3.jpg" alt="MMO 속 소환사들의 도시를 그린 구상 이미지" loading="lazy"><figcaption>MMO 속 소환사들의 도시, 구상 이미지</figcaption></figure>'
 '<p class="mm-lead">라이엇이 개발 중인 LoL MMO가 나올 때, 광장에서 쌓인 것을 <b>그대로 넘겨준다.</b></p>'
 '<div class="mm-map"><div class="mm-th"><span>광장에서</span><span></span><span>MMO에서</span></div>'
 '<div class="mm-row"><div><b>학회의 시즌 기록</b><small>우승 기록, 학회원 연차</small></div><i aria-hidden="true">→</i><div><b>MMO 속 학회의 역사</b><small>처음부터 함께한 소속이 이어진다</small></div></div>'
 '<div class="mm-row"><div><b>광장의 본단 맵과 건물</b><small>시즌마다 우승 학회 양식으로 꾸며진 곳</small></div><i aria-hidden="true">→</i><div><b>MMO의 소환사들의 도시</b><small>본단 풍경 그대로 MMO의 도시가 된다</small></div></div></div>'
 '<div class="mm-who"><div class="h">라이엇이 얻는 것</div><div><span>개발 비용</span><b>한 번 만든 것을 두 번 쓴다</b><p>광장에 들인 비용이 MMO의 기반이 된다</p></div>'
 '<div><span>MMO 출시 전까지</span><b>유저를 붙잡는다</b><p>광장에 모이는 유저로 MMO 수요를 미리 확인한다</p></div>'
 '</div>'
 '</div>')
s = s[:a] + new + s[b:]
CSS = '''/* v171 6-4 MMO로 잇기: 흰 판 하나 */
#ext-mmo .mm{margin-top:26px;background:var(--u-bg,rgba(255,255,255,.9));border:1px solid var(--u-bd,#E6E8EB);border-radius:14px;overflow:hidden}
#ext-mmo .mm-img{margin:0;position:relative;height:min(30vw,340px)}
#ext-mmo .mm-img img{width:100%;height:100%;object-fit:cover;display:block}
#ext-mmo .mm-img figcaption{position:absolute;right:12px;bottom:10px;font:600 12.5px/1 'Pretendard Variable',Pretendard,sans-serif;color:#fff;background:rgba(17,20,24,.55);padding:6px 10px;border-radius:999px}
#ext-mmo .mm-lead{margin:0;padding:22px 28px;font:500 18px/1.6 'Pretendard Variable',Pretendard,'Noto Sans KR',sans-serif;color:#2E3440;border-bottom:1px solid #E6E8EB}
#ext-mmo .mm-lead b{color:#111418;font-weight:800}
#ext-mmo .mm-map{padding:6px 28px 14px}
#ext-mmo .mm-th,#ext-mmo .mm-row{display:grid;grid-template-columns:1fr 48px 1fr;align-items:center}
#ext-mmo .mm-th{padding:12px 0 6px;font:800 13.5px/1 'Pretendard Variable',Pretendard,sans-serif;color:#5B6470}
#ext-mmo .mm-th span:last-child{color:#0A7FD6}
#ext-mmo .mm-row{padding:14px 0;border-top:1px solid #E6E8EB}
#ext-mmo .mm-row b{display:block;font:800 18px/1.4 'Pretendard Variable',Pretendard,sans-serif;color:#111418}
#ext-mmo .mm-row small{display:block;margin-top:3px;font:500 15px/1.5 'Pretendard Variable',Pretendard,sans-serif;color:#5B6470}
#ext-mmo .mm-row>div:last-child b{color:#0A7FD6}
#ext-mmo .mm-row i{font-style:normal;text-align:center;font-size:22px;color:#8A929E}
#ext-mmo .mm-who{display:grid;grid-template-columns:repeat(2,1fr);border-top:1px solid #E6E8EB;background:#F7F8FA}
#ext-mmo .mm-who>div{padding:4px 28px 20px;border-left:1px solid #E6E8EB}
#ext-mmo .mm-who>div.h{grid-column:1/-1;border-left:0;padding:18px 28px 12px;font:800 15px/1 'Pretendard Variable',Pretendard,sans-serif;color:#111418}
#ext-mmo .mm-who>div:nth-child(2){border-left:0}
#ext-mmo .mm-who span{display:block;font:800 13.5px/1 'Pretendard Variable',Pretendard,sans-serif;color:#5B6470}
#ext-mmo .mm-who b{display:block;margin-top:10px;font:800 18px/1.4 'Pretendard Variable',Pretendard,sans-serif;color:#111418}
#ext-mmo .mm-who p{margin:4px 0 0;font:500 15px/1.5 'Pretendard Variable',Pretendard,sans-serif;color:#2E3440}
@media(max-width:800px){#ext-mmo .mm-img{height:220px}#ext-mmo .mm-lead,#ext-mmo .mm-map{padding-left:18px;padding-right:18px}#ext-mmo .mm-th{display:none}#ext-mmo .mm-row{grid-template-columns:1fr;gap:6px}#ext-mmo .mm-row i{text-align:left;transform:rotate(90deg);width:20px}#ext-mmo .mm-who{grid-template-columns:1fr}#ext-mmo .mm-who>div{border-left:0;padding:10px 18px 16px}#ext-mmo .mm-who>div.h{padding:16px 18px 4px}}
'''
k = s.index('/* v157 포인트 줄'); s = s[:k] + CSS + s[k:]
P.write_text(s, encoding='utf-8'); print('ok')

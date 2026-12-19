"""v178 (2026-12-20): 3-1 파란 정수 광장 꾸밈 아래 설명 문단 — 사용자 지적(중요한 문장인데 강조 없이 흘려 씀, 문장이 어눌함)
- 흐린 회색 문단 → 결론 한 줄 + 이유 3칸 상자(.why-box). 결론부터, 주어와 목적어를 분명히"""
import pathlib
P = pathlib.Path(__file__).resolve().parents[2] / 'hidden-summoners' / 'original.html'
s = P.read_text(encoding='utf-8')
old = '<p style="margin:12px 0 0;font-size:15px;line-height:1.65;color:#4A5058">개인 보상으로 받은 파란 정수를 쓸 곳이 광장에 생깁니다. LoL에 이미 있는 아이템, 주문의 모습을 그대로 빌려 와 새로 배울 것도, 새로 그릴 것도 적습니다. 스킨처럼 RP로 파는 상품과는 겹치지 않습니다.</p>'
new = ('<div class="why-box"><p class="wb-h">파란 정수 광장 꾸밈은 개인 보상에 쓸 곳을 만들면서도, 개발 부담과 기존 매출은 건드리지 않습니다</p>'
       '<div class="wb-g">'
       '<div><b>보상에 쓸 곳이 생깁니다</b><p>유저는 학회에 기여해 받은 파란 정수를 광장 꾸밈에 씁니다. 그래서 개인 보상이 쌓이기만 하는 숫자로 끝나지 않습니다.</p></div>'
       '<div><b>배울 것도, 그릴 것도 적습니다</b><p>꾸밈은 강철의 영약, 축소의 영약, 유체화처럼 LoL에 이미 있는 아이템과 소환사 주문의 모습을 빌려 옵니다. 그래서 유저는 효과를 새로 배울 필요가 없고, 개발팀은 그림을 새로 그릴 부담이 적습니다.</p></div>'
       '<div><b>스킨 매출과 겹치지 않습니다</b><p>꾸밈은 광장에서 쓰는 모습이고 파란 정수로 삽니다. 그래서 RP로 파는 스킨과 팔리는 자리가 겹치지 않습니다.</p></div>'
       '</div></div>')
assert old in s, 'old paragraph not found'
s = s.replace(old, new)
css = '''<style id="why-1220">
/* 12/20 3-1 광장 꾸밈의 이유: 결론 한 줄 + 이유 3칸 */
.why-box{margin:16px 0 0;background:#fff;border:1px solid #E3CF9F;border-left:5px solid #1F5E66;border-radius:14px;padding:20px 24px 22px;box-shadow:0 8px 22px rgba(90,60,20,.06)}
.why-box .wb-h{margin:0 0 16px;font-size:19px;line-height:1.5;font-weight:800;color:#111418;word-break:keep-all}
.why-box .wb-g{display:grid;grid-template-columns:repeat(3,1fr);gap:14px}
.why-box .wb-g>div{background:#F6F7FB;border-radius:10px;padding:14px 16px}
.why-box .wb-g b{display:block;font-size:15.5px;color:#1F5E66;margin-bottom:6px;word-break:keep-all}
.why-box .wb-g p{margin:0;font-size:14.5px;line-height:1.65;color:#2E3440;word-break:keep-all}
@media(max-width:860px){.why-box .wb-g{grid-template-columns:1fr}}
</style>
'''
assert 'id="why-1220"' not in s
i = s.rfind('</body>'); s = s[:i] + css + s[i:]
P.write_text(s, encoding='utf-8'); print('v178 done')

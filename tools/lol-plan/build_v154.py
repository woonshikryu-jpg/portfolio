"""v154 (2026-12-09): 5-2 포로 경주 「무엇이 순위를 가르나」 전면 수정(사용자 요청)
- 칸 안의 칸, 점선, 베이지 알약이 AI스럽고 몰입을 해침, 글씨가 잘 안 읽힘
- 상자를 없애고 한 장의 판 위에 줄 4개(서킷, 적성, 성격, 체력과 기운)
- 글 대신 그림: 서킷 3종 모양, 직선과 코너 화살표, 무리 속 자리, 기운과 체력 그래프
- 보상 칸도 같은 판으로(안쪽 상자 없애고 세로줄로 나눔)
원본 hidden-summoners/original.html 을 고친 뒤 python3 tools/lol-plan/build_parts.py
"""
import pathlib
P = pathlib.Path(__file__).resolve().parents[2] / 'hidden-summoners' / 'original.html'
s = P.read_text(encoding='utf-8')

A = '<h4 class="pr-h">무엇이 순위를 가르나</h4>'
B = '<div class="pr-g1"><div class="pr-c wide rwbox">'
i = s.index(A); j = s.index(B, i)

T = 'fill="none" stroke="#1F2A44" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"'
F = 'fill="none" stroke="#E0662B" stroke-width="7" stroke-linecap="round"'
def trk(path, fin):
    return f'<svg viewBox="-6 -6 182 108" aria-hidden="true"><path d="{path}" {T}/><path d="{fin}" {F}/></svg>'

NEW = f'''<h4 class="pr-h">무엇이 순위를 가르나</h4>
<div class="rk">
 <div class="rk-r">
  <div class="rk-l"><b>서킷</b><span>매 판 3종 중 하나가 공개된다</span></div>
  <div class="rk-b">
   <div class="rk-trk">
    <figure>{trk('M38 82 H132 A32 32 0 0 0 132 18 H38 A32 32 0 0 0 38 82 Z','M52 82 H118')}<figcaption><b>고속</b>긴 직선과 완만한 코너</figcaption></figure>
    <figure>{trk('M24 84 H128 Q160 84 156 56 Q152 36 124 40 L96 46 Q78 50 80 30 Q82 12 60 12 H34 Q10 12 10 38 V66 Q10 84 24 84 Z','M46 84 H112')}<figcaption><b>균형</b>직선과 급커브(헤어핀)가 고르게</figcaption></figure>
    <figure>{trk('M22 84 H50 L62 64 L74 84 H124 Q150 84 152 62 L158 32 Q160 12 140 12 H118 L108 34 L96 12 H36 Q12 12 12 36 V70 Q12 84 22 84 Z','M78 84 H120')}<figcaption><b>테크니컬</b>좁은 코너가 연달아</figcaption></figure>
   </div>
   <p class="rk-p">한 바퀴 4,000m. 코너 안쪽은 도는 길이 짧아 자리싸움이 벌어지고, 모든 서킷은 결승 앞 <em>약 700m 긴 직선</em>(주황)에서 끝난다.</p>
  </div>
 </div>
 <div class="rk-r">
  <div class="rk-l"><b>적성</b><span>어디서 힘이 잘 나나</span></div>
  <div class="rk-b rk-two">
   <div class="rk-i"><svg viewBox="0 0 120 40" aria-hidden="true"><path d="M8 20 H104" fill="none" stroke="#2F5D8A" stroke-width="6" stroke-linecap="round"/><path d="M96 9 L112 20 L96 31" fill="none" stroke="#2F5D8A" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg><div><b>직진형</b><p>직선에서 더 빠르다. 기운이 빨리 차고, 쓰면 더 세게 나간다.</p></div></div>
   <div class="rk-i"><svg viewBox="0 0 120 40" aria-hidden="true"><path d="M8 34 Q60 -6 104 30" fill="none" stroke="#2F5D8A" stroke-width="6" stroke-linecap="round"/><path d="M90 30 L108 33 L104 15" fill="none" stroke="#2F5D8A" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg><div><b>코너형</b><p>코너에서 더 빠르다. 바깥으로 돌아도 손해가 적어, 막히면 바깥으로 추월한다.</p></div></div>
   <p class="rk-p rk-full">서킷의 직선과 코너 배치에 따라 유리한 적성이 갈린다.</p>
  </div>
 </div>
 <div class="rk-r">
  <div class="rk-l"><b>성격</b><span>무리 속 어느 자리를 좋아하나</span></div>
  <div class="rk-b">
   <div class="rk-pack" aria-hidden="true">
    <i class="ln"></i><i class="fin">결승 →</i>
    <span style="left:8%" class="d"></span><span style="left:13%" class="d"></span><span style="left:30%" class="d"></span><span style="left:36%" class="d"></span><span style="left:47%" class="d"></span><span style="left:52%" class="d"></span><span style="left:74%" class="d"></span><span style="left:84%" class="d"></span>
    <em style="left:10%">후미</em><em style="left:41%">중위</em><em style="left:74%">추격</em><em style="left:84%" class="up">선두</em>
   </div>
   <dl class="rk-dl">
    <div><dt>선두</dt><dd>맨 앞을 지킨다. 바람을 혼자 맞지만 벌려 둔 거리로 버틴다.</dd></div>
    <div><dt>추격</dt><dd>선두 바로 뒤에 붙어 바람을 피하며 앞지를 틈을 노린다.</dd></div>
    <div><dt>중위</dt><dd>무리 한가운데서 좌우로 빈틈을 찾는다.</dd></div>
    <div><dt>후미</dt><dd>무리 끝에서 힘을 아끼다 막판에 바깥으로 치고 나온다.</dd></div>
   </dl>
   <p class="rk-p">경마의 각질을 포로식으로. 좋아하는 자리가 달라 화면만 봐도 어느 포로가 어떤 성격인지 보인다.</p>
  </div>
 </div>
 <div class="rk-r">
  <div class="rk-l"><b>체력과 기운</b><span>언제, 얼마나 힘을 쓰나</span></div>
  <div class="rk-b rk-two">
   <div class="rk-g"><svg viewBox="0 0 200 70" aria-hidden="true"><path d="M4 66 H196" stroke="#D9CFB8" stroke-width="2"/><path d="M6 60 L40 14 L58 58 L96 12 L112 52 L150 14 L168 50 L194 20" fill="none" stroke="#2F5D8A" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/></svg><div><b>기운 <small>쓰면 빨라지고, 안 쓰면 다시 찬다</small></b><p>배터리처럼 오르내린다. 언제 쓰는지가 성격마다 다르고, 경주 중에는 온보드 화면에서만 보인다.</p></div></div>
   <div class="rk-g"><svg viewBox="0 0 200 70" aria-hidden="true"><path d="M4 66 H196" stroke="#D9CFB8" stroke-width="2"/><path d="M6 8 H44 L56 22 H92 L108 34 H140 L160 50 H194" fill="none" stroke="#E0662B" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/><text x="8" y="32" font-size="13" font-weight="800" fill="#7A6A4A">100</text></svg><div><b>체력 <small>닳기만 하고 다시 차지 않는다</small></b><p>바람을 맞고 기운을 쓸수록 닳는다. 많이 남을수록 기운이 세게 든다. 앞 포로 뒤에 붙으면 덜 닳고, 경주 중에는 보이지 않는다.</p></div></div>
   <p class="rk-p rk-full">그래서 앞에서 거리를 벌린 포로와 뒤에서 힘을 아낀 포로가 결승선까지 엎치락뒤치락한다.</p>
  </div>
 </div>
</div>
'''
s = s[:i] + NEW + s[j:]

CSS = '''
/* v154 무엇이 순위를 가르나: 상자 없는 한 장의 판 */
.rk{background:rgba(255,253,248,.97);border-radius:18px;box-shadow:0 10px 40px rgba(40,30,10,.12);padding:6px 34px;color:#1F2A44}
.rk-r{display:grid;grid-template-columns:200px minmax(0,1fr);gap:36px;padding:30px 0;border-top:1px solid #E7DECA}
.rk-r:first-child{border-top:0}
.rk-l b{display:block;font:800 28px/1.2 'Pretendard Variable',Pretendard,sans-serif;letter-spacing:-.03em}
.rk-l span{display:block;margin-top:8px;font-size:16px;line-height:1.5;color:#6B5E45;font-weight:600}
.rk-p{margin:16px 0 0;font-size:17px;line-height:1.7;color:#2E2A24}
.rk-p em{font-style:normal;font-weight:800;color:#C2410C}
.rk-trk{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:22px}
.rk-trk figure{margin:0}.rk-trk svg{width:100%;height:auto;display:block}
.rk-trk figcaption{margin-top:8px;font-size:15.5px;line-height:1.45;color:#4A4236}
.rk-trk figcaption b{display:block;font-size:19px;color:#1F2A44}
.rk-two{display:grid;grid-template-columns:1fr 1fr;gap:20px 36px}
.rk-full{grid-column:1/-1;margin-top:0}
.rk-i svg{width:110px;height:auto;display:block;margin-bottom:10px}
.rk-i b,.rk-g b{display:block;font-size:20px;margin-bottom:6px}
.rk-i p,.rk-g p{margin:0;font-size:17px;line-height:1.7;color:#2E2A24}
.rk-g svg{width:100%;max-width:260px;height:auto;display:block;margin-bottom:10px}
.rk-g small{display:block;font-size:15px;font-weight:700;color:#6B5E45;margin-top:2px}
.rk-pack{position:relative;height:84px;margin:4px 0 18px}
.rk-pack .ln{position:absolute;left:0;right:0;top:34px;height:2px;background:#D9CFB8}
.rk-pack .fin{position:absolute;right:0;top:4px;font-style:normal;font-size:14px;font-weight:800;color:#C2410C}
.rk-pack .d{position:absolute;top:24px;width:22px;height:22px;margin-left:-11px;border-radius:50%;background:#fff;border:3px solid #1F2A44}
.rk-pack em{position:absolute;top:58px;transform:translateX(-50%);font-style:normal;font-size:15px;font-weight:800;color:#2F5D8A;white-space:nowrap}
.rk-pack em.up{top:0}
.rk-dl{margin:0;display:grid;grid-template-columns:1fr 1fr;gap:12px 36px}
.rk-dl div{display:grid;grid-template-columns:52px 1fr;gap:10px}
.rk-dl dt{font-size:17px;font-weight:800;color:#2F5D8A}
.rk-dl dd{margin:0;font-size:17px;line-height:1.6;color:#2E2A24}
/* 보상도 같은 판으로 */
.pr-c.rwbox{background:rgba(255,253,248,.97);border:0;border-radius:18px;box-shadow:0 10px 40px rgba(40,30,10,.12);padding:30px 34px;margin-top:18px}
.pr-c.rwbox .pr-t{border:0;padding:0}.pr-c.rwbox .pr-t b{font-size:28px}.pr-c.rwbox .pr-t span{font-size:16px;color:#6B5E45}
.pr-c.rwbox .pr-cells.c3{gap:0}
.pr-c.rwbox .pr-cell{background:transparent;border:0;border-left:1px solid #E7DECA;border-radius:0;padding:4px 26px}
.pr-c.rwbox .pr-cell:first-child{border-left:0;padding-left:0}
.pr-c.rwbox .pr-cell .pr-big,.pr-c.rwbox .pr-cell p{font-size:16.5px;line-height:1.7;color:#2E2A24}
.pr-c.rwbox .rw-sub{font-size:15px;color:#6B5E45}
.pr-c.rwbox .pr-cell .pr-pts span{background:#F3EDDF}
@media(max-width:900px){.rk{padding:4px 20px}.rk-r{grid-template-columns:1fr;gap:16px;padding:24px 0}.rk-two,.rk-dl{grid-template-columns:1fr}
 .pr-c.rwbox{padding:24px 20px}.pr-c.rwbox .pr-cell{border-left:0;border-top:1px solid #E7DECA;padding:18px 0}.pr-c.rwbox .pr-cell:first-child{border-top:0;padding-top:0}}
@media(max-width:600px){.rk-pack .fin{top:58px}.rk-trk{grid-template-columns:1fr 1fr 1fr;gap:10px}.rk-trk figcaption{font-size:13.5px}.rk-trk figcaption b{font-size:16px}}
'''
k = s.index('/* v145 2-1 해결 방향')
s = s[:k] + CSS.strip() + '\n\n' + s[k:]
P.write_text(s, encoding='utf-8'); print('ok')

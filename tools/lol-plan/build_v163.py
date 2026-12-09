"""v163 (2026-12-09): 「무엇이 순위를 가르나」 서킷 그림 3개를 상세 기획서(poro-race) 실제 서킷 모양과 색으로(사용자 요청)
- poro-race/index.html이 그리는 서킷 SVG(선분 800개)를 같은 색끼리 이어 path로 줄여 가져옴(/tmp/circ.json, 이 스크립트 실행 전 추출)
- 색: 직선 주황, 코너 초록, 고속 코너 하늘, 검은 막대 = 출발·결승선. 범례 한 줄 추가
- 이름 아래 한 줄 설명은 상세 기획서 설명을 짧게. 수치와 유리/불리 확률은 상세 기획서에 맡김
원본 hidden-summoners/original.html 을 고친 뒤 python3 tools/lol-plan/build_parts.py
"""
import pathlib, re, json
P = pathlib.Path(__file__).resolve().parents[2] / 'hidden-summoners' / 'original.html'
s = P.read_text(encoding='utf-8')
svgs = json.load(open(pathlib.Path(__file__).with_name('circuits_v163.json')))
i = s.index('<div class="rk-trk">'); j = s.index('</div>', i) + 6
caps = [('고속', '아주 긴 결승 직선, 크게 휘어 도는 고속 코너 둘'),
        ('균형', '크게 꺾이는 헤어핀 하나, 직선과 코너가 고루'),
        ('테크니컬', '좌우로 꺾이는 좁은 코너가 연달아')]
figs = ''.join(f'<figure>{sv}<figcaption><b>{a}</b>{b}</figcaption></figure>' for sv, (a, b) in zip(svgs, caps))
leg = ('<div class="rk-leg"><span><i style="background:#E59A3C"></i>직선</span><span><i style="background:#2BA36B"></i>코너</span>'
       '<span><i style="background:#6FB7E8"></i>고속 코너</span><span><i class="bar"></i>출발, 결승선</span></div>')
s = s[:i] + '<div class="rk-trk">' + figs + '</div>' + leg + s[j:]
old = re.search(r'<p class="rk-p">한 바퀴 4,000m\..*?</p>', s).group(0)
s = s.replace(old, '<p class="rk-p">한 바퀴 4,000m. 직선에선 직진형, 코너에선 코너형이 힘을 내고, 모든 서킷은 결승 앞 <em>700m가 넘는 긴 직선</em>에서 끝난다.</p>')
css = '''/* v163 실제 서킷 그림, 범례 */
.rk-trk svg{width:100%;height:auto;display:block}
.rk-leg{display:flex;flex-wrap:wrap;gap:8px 20px;margin-top:18px;font-size:15px;font-weight:700;color:#2A2118}
.rk-leg span{display:inline-flex;align-items:center;gap:8px}
.rk-leg i{display:inline-block;width:26px;height:8px;border-radius:4px}
.rk-leg i.bar{width:5px;height:18px;border-radius:1px;background:#111}
'''
k = s.index('/* v157 포인트 줄'); s = s[:k] + css + s[k:]
P.write_text(s, encoding='utf-8'); print('ok')
# 적성 화살표 색을 서킷 범례와 맞춤: 직진형 주황, 코너형 초록 (original.html에 직접 반영)

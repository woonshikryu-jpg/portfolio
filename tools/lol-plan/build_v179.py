"""v179 (2026-12-31): 1-2 왜 지금인가 — 근거를 한국콘텐츠진흥원 2025년 조사에서 2026년 조사(2026 게임 이용자 조사)로 교체(사용자 결정)
- 2026년 조사는 보기가 바뀌어 "재미가 줄어서"가 없음. 2025년 수치와 견주는 문장을 쓰지 말 것(이용률만 비교 가능)"""
import pathlib
P = pathlib.Path(__file__).resolve().parents[2] / 'hidden-summoners' / 'original.html'
s = P.read_text(encoding='utf-8')
R = [
 ('사람들은 게임을 떠나,<br><em class="kw kp1">영상</em>을 보고 있다', '사람들은 게임을 떠나,<br><em class="kw kp1">보면서 쉬고</em> 있다'),
 ('<span class="to">50.2%</span><p>국내 게임 이용률, 2022 → 2025, 2015년 집계 이래 최저</p>', '<span class="to">48.2%</span><p>국내 게임 이용률, 2022 → 2026, 4년 연속 하락</p>'),
 ('<b>44%</b><span class="what">시간이 없어서</span>', '<b>50.3%</b><span class="what">시간이 없어서</span><span class="more">다시 게임을 하고 싶어지는 조건 1위도<br>10~20분에 즐길 수 있는 게임(41.7%)</span>'),
 ('<b>36%</b><span class="what">재미가 줄어서</span>', '<b>46.2%</b><span class="what">더 흥미로운 여가가 생겨서</span>'),
 ('<b>86.3%</b><span class="what">OTT, 영화, TV 등 영상 시청</span>', '<b>60.7%</b><span class="what">TV, 영상, 음악 등 시청과 청취</span><span class="more">2위는 산책, 낮잠 등 휴식(57.1%)</span>'),
 ('출처, 한국콘텐츠진흥원 “2025 게임이용자 실태조사”(전국 10~69세 1만 명), 그만둔 이유는 여러 개를 고를 수 있는 질문이라 합이 100%를 넘습니다',
  '출처, 한국콘텐츠진흥원 “2026 게임 이용자 조사”(전국 10~69세 10,335명), 이용률 조사 대상은 2023년까지 10~64세입니다. 그만둔 이유와 다시 하고 싶어지는 조건은 게임을 그만둔 4,034명의 1순위와 2순위 응답을 합한 값입니다. 게임 대신 즐기는 여가는 그중 다른 여가가 생겨 그만둔 1,852명이 여러 개를 고른 값입니다'),
]
for a, b in R:
    assert s.count(a) == 1, (s.count(a), a)
    s = s.replace(a, b)
css = '''<style id="whynow-1231">
#whynow .wc .more{font:500 14px/1.5 'Pretendard Variable',Pretendard,sans-serif;color:#5A626C;word-break:keep-all}
#whynow .wc.hot .more{color:#D3E0F2}
#whynow .wc em{margin-top:auto}
@media(max-width:600px){#whynow .why-hero .from{font-size:24px}#whynow .why-hero .arr{font-size:20px;margin:0 8px}#whynow .why-hero .to{font-size:56px}}
</style>
'''
assert 'id="whynow-1231"' not in s
i = s.rfind('</body>'); s = s[:i] + css + s[i:]
P.write_text(s, encoding='utf-8'); print('v179 done')

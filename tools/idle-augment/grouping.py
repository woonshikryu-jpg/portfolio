"""표에서 앞 칸이 같은 줄을 한 묶음으로 보이게 한다(사용자 2026-12-22: 공통되는 사항을 묶어야 한 번에 이해된다).
일반 표는 같은 앞 칸을 하나로 합치고, 명세 표(.sht)는 엑셀 복사를 위해 칸은 두고 색만 나눈다."""
import re
from bs4 import BeautifulSoup
HUE = {'잿불의 숲': 'f', '잿불 군주': 'f', '화염': 'f', '서리 설원': 'c', '서리 군주': 'c', '냉기': 'c', '천둥 늪': 's', '늪의 군주': 's', '번개': 'y',
       '증강체 시스템': 'ka', '기존 게임': 'kb', '시험용': 'kd', '시험용 게임': 'kd', '넣지 않음': 'kb'}
JOIN = {'시작 조건', '늘어나는 피해'}   # 첫 칸과 늘 같이 움직이는 둘째 칸도 합친다
def one(html_, sht):
    so = BeautifulSoup(html_, 'html.parser'); T = so.table
    rs = [r for r in T.find_all('tr') if r.find('td')]; hd = [x.get_text(strip=True) for x in T.find_all('th')]
    if len(rs) < 2 or not hd: return html_
    C = [r.find_all('td') for r in rs]; tx = lambda i, j: C[i][j].get_text(' ', strip=True)
    card = hd[:3] == ['증강체 카드 ID', '증강체 카드 이름', '종류']; eff = hd[:3] == ['증강체 카드 ID', '증강체 카드 이름', '효과']
    key = [tx(i, 2) + tx(i, 3) if card else tx(i, 0) for i in range(len(rs))]
    if not any(key[i] == key[i - 1] for i in range(1, len(rs))): return html_
    T['class'] = T.get('class', []) + ['gt']; cyc = 'ab' if eff else 'abcde'; i = g = 0
    while i < len(rs):
        j = i + 1
        while j < len(rs) and key[j] == key[i]: j += 1
        hue = 'sum' if key[i].startswith('전체') else HUE.get(key[i].split('(')[0].strip()) or 'k' + cyc[g % len(cyc)]; g += 1
        for n in range(i, j): rs[n]['class'] = rs[n].get('class', []) + ['g-' + hue] + (['gs'] if n == i else [])
        if j - i > 1 and not card:
            for q in [0] + ([1] if len(hd) > 1 and hd[1] in JOIN and len({tx(n, 1) for n in range(i, j)}) == 1 else []):
                for n in range(i + 1, j):
                    if sht: C[n][q]['class'] = C[n][q].get('class', []) + ['rep']
                    else: C[n][q].decompose()
                if not sht: C[i][q]['rowspan'] = str(j - i)
        i = j
    return str(so)
def apply(page):
    out, pos = [], 0
    for m in re.finditer(r'<table class="tbl.*?</table>', page, flags=re.S):
        out += [page[pos:m.start()], one(m.group(0), 'class="sht"' in page[max(0, m.start() - 260):m.start()])]; pos = m.end()
    return ''.join(out) + page[pos:]

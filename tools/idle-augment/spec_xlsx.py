"""시스템 명세의 표를 엑셀 파일로 만든다. 표 이름이 시트 이름이다. 증강체 카드 효과의 기준값과 값은 수식이라 기준값 시트를 고치면 모두 다시 계산된다."""
import re
from bs4 import BeautifulSoup
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.utils import get_column_letter as L
import spec_tables as ST
so = BeautifulSoup(open('spec_tables.html', encoding='utf8').read(), 'lxml')
FN = '맑은 고딕'; ln = Side(style='thin', color='C5CDDC'); BD = Border(left=ln, right=ln, top=ln, bottom=ln)
wb = Workbook(); wb.remove(wb.active)
def num(x):
    if re.fullmatch(r'-?\d+', x): return int(x)
    if re.fullmatch(r'-?\d+\.\d+', x): return float(x)
    return x or None
T = [(s.select_one('.sht-h b').text, [[re.sub(r'\s+', ' ', c.get_text()).strip() for c in r.find_all(['th', 'td'])] for r in s.find_all('tr')]) for s in so.select('.sht')]
order = ['증강체 카드 목록', '증강체 카드 효과', '속성 반응', '속성 단계', '캐릭터 기준값', '선택 시점과 후반 강화', '등급별 증강체 카드 수', '예외 처리', '주는 피해', '받는 피해', '피해 계산 예시', '데이터 항목 정의', '처리 단계', '상태별 조작', '상태 전환', '선택 화면 요소', '전투 화면 요소', '시험용 캐릭터', '동료 행동', '작전', '성향', '후퇴', '난이도', '보스 패턴', '중단 처리', '저장 항목', 'QA 확인 항목', '시스템 개요', '수치 기준', '용어']
T.sort(key=lambda t: order.index(t[0])); W = {}
for name, rows in T:
    ws = W[name] = wb.create_sheet(name)
    for i, r in enumerate(rows, 1):
        for j, x in enumerate(r, 1):
            c = ws.cell(i, j, x if i == 1 else num(x)); c.border = BD; c.font = Font(name=FN, size=10, bold=i == 1)
            if i == 1: c.fill = PatternFill('solid', fgColor='DCE3F0')
            c.alignment = Alignment(vertical='center' if i == 1 else 'top', wrap_text=i > 1 and len(x) > 46)
            if x == '33.3%': c.value = '=1/3'; c.number_format = '0.0%'
    for j in range(1, len(rows[0]) + 1):
        w = max(sum(2 if ord(ch) > 0x1100 else 1.1 for ch in r[j - 1]) for r in rows); ws.column_dimensions[L(j)].width = min(62, max(8, w + 3))
    ws.freeze_panes = 'C2' if name.startswith('증강체') else 'A2'; ws.auto_filter.ref = f'A1:{L(len(rows[0]))}{len(rows)}'
BL = Font(name=FN, size=10, color='0000FF'); GR = Font(name=FN, size=10, color='008000'); BK = Font(name=FN, size=10)
h, p, e = W['캐릭터 기준값'], W['선택 시점과 후반 강화'], W['증강체 카드 효과']
for r in range(2, 5):
    for c in 'CDEFHIJ': h[f'{c}{r}'].font = BL
    h[f'G{r}'] = f'=ROUND(D{r}*E{r},0)'; h[f'G{r}'].font = BK
for r in range(2, 6): p[f'D{r}'].font = BL
WR = {'검': 2, '활': 3, '지팡이': 4}; HR = {'전사': 2, '궁수': 3, '마법사': 4}
for i, f in enumerate(ST.F, 2):
    if f[11] == '': continue
    who = next((HR[k] for k in HR if k in f[2]), 2)
    e[f'J{i}'] = {'공격력': f"='캐릭터 기준값'!D{WR.get(ST.C[f[0]]['w'], 2)}", '맞힌 공격의 피해': "='캐릭터 기준값'!G2", '동료 공격력': f"='캐릭터 기준값'!I{who}", '최대 체력': f"='캐릭터 기준값'!C{who}" + ('*1.6' if f[0] == 'hp_titan' else '')}[f[8]]; e[f'J{i}'].font = GR
    if ST.C[f[0]]['t'] == '무기': e[f'K{i}'] = f"='캐릭터 기준값'!E{WR[ST.C[f[0]]['w']]}"; e[f'K{i}'].font = GR
    else: e[f'K{i}'].font = BL
    e[f'L{i}'].font = BL; e[f'K{i}'].number_format = e[f'L{i}'].number_format = '0.00##'
    for n, c in enumerate('MNOP', 2): e[f'{c}{i}'] = f"=ROUND($J{i}*$K{i}*$L{i}*'선택 시점과 후반 강화'!$D${n},0)"; e[f'{c}{i}'].number_format = '#,##0'
g = W['등급별 증강체 카드 수']
for r in range(2, 5): g[f'H{r}'] = f'=SUM(C{r}:G{r})'
ws = wb.create_sheet('읽는 법', 0)
for i, (a, b) in enumerate([('내용', '방치형 RPG 증강체 시스템의 증강체 카드, 수치, 규칙, 화면 요소입니다. 모든 수치는 웹 프로토타입에 들어 있는 값입니다'), ('계산식', '값 = 기준값 × 무기 배율 × 계수 × 후반 강화(반올림)'), ('파란 글자', '직접 고치는 값입니다. 공격력, 체력, 무기 배율, 계수, 후반 강화가 여기에 들어갑니다'), ('초록 글자', '다른 시트에서 가져온 값입니다'), ('검은 글자의 값', '수식입니다. 파란 값을 고치면 다시 계산됩니다'), ('후반 강화', '늦게 고를수록 효과가 강해지는 규칙입니다. 1배, 1.2배, 1.35배, 1.5배입니다'), ('빈칸', '그 효과에 해당하는 값이 없습니다'), ('증강체 카드 ID', '증강체 카드 목록과 증강체 카드 효과를 잇는 번호입니다'), ('맞힌 공격의 피해', '전사의 기본 공격 피해로 계산한 예시입니다'), ('용병', '한 전투에 용병 카드와 용병 대장을 합쳐 1명만 나옵니다')], 1):
    ws.cell(i, 1, a).font = Font(name=FN, size=10, bold=True); c = ws.cell(i, 2, b); c.font = Font(name=FN, size=10); c.alignment = Alignment(wrap_text=True, vertical='top')
ws.column_dimensions['A'].width = 20; ws.column_dimensions['B'].width = 80
wb.save('../../idle-augment/augment-spec.xlsx')

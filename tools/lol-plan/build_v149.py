"""v149 (2026-12-09): 4-2 "현재 LoL / 광장 모드" 비교표에서 +로 펼친 내용이 글 목록이라 읽기 힘듦(사용자 요청)
→ 펼치면 위 표와 같은 칸(항목 | 현재 LoL | 광장 모드)에 맞춘 작은 비교표로, 문장은 짧게
원본 hidden-summoners/original.html 을 고친 뒤 python3 tools/lol-plan/build_parts.py
"""
import pathlib, re
P = pathlib.Path(__file__).resolve().parents[2] / 'hidden-summoners' / 'original.html'
s = P.read_text(encoding='utf-8')

X = '<span class="no">없음</span>'
ROWS = [
    [  # 들어가기
        ('입장', '클라이언트 메뉴에서 모드 선택', '광장도 <b>게임 모드 하나</b>, 내 학회 구역에서 시작'),
        ('맵', X, '협곡의 약 2배. 중앙 광장을 가운데 두고 위 본단, 왼쪽 포로 서킷, 아래 1:1 결투장, 오른쪽 학회 구역 3곳'),
        ('먼 거리 이동', '포탑으로 텔레포트', '곳곳의 <b>이동탑</b>으로 순간 이동, 큐가 잡혀도 걸어 돌아올 필요 없음'),
        ('챔피언', '판마다 밴픽에서 고름', '<b>보유한 챔피언, 스킨</b>으로 입장. 지난번 것이 미리 골라져 있고 시간 제한 없음'),
        ('스킨 바꾸기', '판 중에는 못 바꿈', '중앙 <b>소환진</b>에 서면 바로 바꿈'),
        ('조작', '탑다운, 우클릭 이동, 감정표현, 귀환', '그대로. <b>새로 배울 것 없음</b>'),
        ('다른 유저', '아군 5명, 적 5명', '<b>모두 같은 팀</b>이라 전투 없음, 서버는 걷기와 감정표현만 전달'),
        ('꾸밈', X, '학회 구역을 뺀 본단 전체가 지난 시즌 우승 학회 양식(3-2)'),
    ],
    [  # 판이 끝나면
        ('결과 화면 다음', '계속하기 → 바로 다음 큐', '광장으로 나와 <b>쉬며 기다림</b>'),
        ('큐 버튼', '클라이언트에만, 게임 중엔 막힘', '광장 화면 구석에 큐 버튼, 대기 시간. <b>광장만 예외</b>로 큐 허용'),
        ('매칭 수락', '클라이언트 수락 창', '광장에 수락 창, 수락하면 광장을 닫고 챔피언 선택'),
        ('늘어나는 시간', X, '광장을 닫는 <b>몇 초</b>'),
        ('새로 만드는 것', X, '광장의 큐 신호를 클라이언트로 전하는 <b>연결 하나</b>. 화면은 상점 창처럼 창 하나 더하는 수준'),
    ],
    [  # 할 것
        ('놀이', X, '<b>1:1 결투장</b>(5-1), <b>포로 경주</b>(5-2). 1~3분, 언제 빠져도 남에게 피해 없음'),
        ('내 스킨', '협곡에서 한순간 지나감', '<b>귀환 무대</b>에 서면 카메라가 다가가 귀환 모션을 크게'),
        ('학회 소식', X, '<b>학회 게시판</b>에 이번 주 순위와 내 기여'),
    ],
    [  # 친구
        ('함께 있는 사람', '친구 목록 속 이름', '채널에 <b>친구, 같은 학회원, 처음 보는 소환사</b>'),
        ('다가가기', '목록에서 초대', '누구든 클릭하면 <b>대화, 친구 추가, 파티 초대, 프로필</b>'),
        ('채팅', '판 안의 팀 채팅', '말풍선 <b>광장 채팅</b>, 귓속말(설정에서 끌 수 있음)'),
        ('갈등 대비', '채팅 필터, 차단, 신고, 제재', '<b>그대로</b> 씀'),
    ],
    [  # 사람이 많으면
        ('한 공간 인원', '협곡 10명', '채널당 <b>40~60명</b>(예시, 테스트로 확정)'),
        ('자세히 그리는 사람', '10명 전부', '가까운 <b>10~15명</b>만 스킨 그대로, 나머지는 미니언처럼 가볍게(친구, 파티원 먼저)'),
        ('주고받는 데이터', '전투 계산 전부', '걷기, 감정표현만. <b>협곡 한타보다 적음</b>'),
        ('몰림 막기', X, '서킷 관람석을 트랙 따라 길게, 결투장 여러 개, 붐비면 <b>덜 붐비는 채널</b>로'),
        ('불러오는 스킨', '스킬, 평타, 피격까지', '겉모습, 걷기, 감정표현, 귀환만(도구로 자동 생성)'),
        ('이펙트', '전부 보여 줌', '동시에 터지는 수 제한, <b>귀환 무대에서만 전부</b>'),
    ],
]

blocks = list(re.finditer(r'<div class="cmp-in"><ul>.*?</ul></div>', s, re.S))
assert len(blocks) == 5, len(blocks)
for m, rows in reversed(list(zip(blocks, ROWS))):
    html = '<div class="cmp-in cmp-t">' + ''.join(
        f'<div class="ct-r"><span class="ct-k">{k}</span><span class="ct-a">{a}</span><span class="ct-b">{b}</span></div>'
        for k, a, b in rows) + '</div>'
    s = s[:m.start()] + html + s[m.end():]

css = ("\n.cmp-in.cmp-t{padding:0 0 10px;background:#FAFAF7;border-top:1px dashed #E6E8EB}"
       ".ct-r{display:grid;grid-template-columns:110px 1fr 1.2fr 40px;gap:12px;padding:11px 22px;align-items:baseline;"
       "font:15px/1.55 'Pretendard Variable',Pretendard,sans-serif}"
       ".ct-r+.ct-r{border-top:1px solid #EFEFEA}"
       ".ct-k{font-weight:700;font-size:14px;color:#8A7A5C;letter-spacing:0!important;word-break:keep-all}"
       ".ct-a{color:#6B7380}.ct-a .no{color:#B4B9C0}"
       ".ct-b{color:#111418}.ct-b b{font-weight:800;color:var(--accent)}"
       "@media(max-width:900px){.ct-r{grid-template-columns:1fr;gap:2px}.ct-a::before{content:'현재 LoL  ';color:#B4B9C0;font-size:12.5px}"
       ".ct-b::before{content:'광장 모드  ';color:#C9A24E;font-size:12.5px;font-weight:700}}\n")
a = '.cmp-in ul{margin:0;padding-left:18px}'
assert s.count(a) == 1
s = s.replace(a, a + css)
P.write_text(s, encoding='utf-8')
print('ok')

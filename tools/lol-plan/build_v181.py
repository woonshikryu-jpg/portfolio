"""v181 (2026-12-31): 4-2 비교표 정리(사용자 요청)
- 달라지는 것을 위에, 그대로 이어지는 것을 아래에 모으고 배경색으로 구분. 상황 5개는 따로 떨어진 표로 분리
- 사용자 표시: 먼 거리 이동, 챔피언, 조작 = 그대로 / 큐 버튼, 매칭 수락 = UI 변경 / "큐가 잡혀도 걸어 돌아올 필요 없음"은 이동 칸에서 빼고 매칭 수락 칸으로"""
import pathlib
P = pathlib.Path(__file__).resolve().parents[2] / 'hidden-summoners' / 'original.html'
s = P.read_text(encoding='utf-8')
NO='<span class="no">없음</span>'; UI='<i class="ui">UI 변경</i>'
D=[
('1. 메뉴에서 들어갈 때','메뉴 화면','광장 모드 입장, 내 챔피언과 스킨으로 걷는다',[
 ('맵',NO,'협곡의 약 2배. 중앙 광장을 가운데 두고 위 본단, 왼쪽 포로 서킷, 아래 1:1 결투장, 오른쪽 학회 구역 3곳'),
 ('꾸밈',NO,'학회 구역을 뺀 본단 전체가 지난 시즌 우승 학회 양식(3-2)'),
 ('다른 유저','아군 5명, 적 5명','<b>모두 같은 팀</b>이라 전투 없음, 서버는 걷기와 감정표현만 전달'),
 ('스킨 바꾸기','한 판 도중에는 못 바꿈','중앙 <b>소환진</b>에 서면 바로 바꿈')],[
 ('입장','클라이언트 메뉴에서 모드 선택','광장도 <b>게임 모드 하나</b>. 같은 메뉴에서 고르면 내 학회 구역에서 시작'),
 ('챔피언','보유한 챔피언과 스킨을 골라 입장','<b>보유한 챔피언, 스킨</b> 그대로. 밴픽과 시간 제한이 없고, 지난번에 고른 챔피언이 미리 골라져 있음'),
 ('먼 거리 이동','포탑으로 텔레포트','포탑 텔레포트처럼 곳곳의 <b>이동탑</b>으로 순간 이동'),
 ('조작','탑다운, 우클릭 이동, 감정표현, 귀환','그대로. <b>새로 배울 것 없음</b>')]),
('2. 한 판이 끝났을 때','결과 화면 → 바로 계속하기','광장에서 쉬며 다음 큐를 기다린다',[
 ('결과 화면 다음','계속하기 → 바로 다음 큐','광장으로 나와 <b>쉬며 기다림</b>'),
 ('큐 버튼'+UI,'클라이언트에만, 게임 중엔 막힘','광장 화면 구석에 큐 버튼, 대기 시간. <b>광장만 예외</b>로 큐 허용'),
 ('매칭 수락'+UI,'클라이언트 수락 창','광장 어디에 있든 화면에 수락 창이 뜸. 수락하면 광장을 닫고 챔피언 선택으로'),
 ('늘어나는 시간',NO,'광장을 닫는 <b>몇 초</b>'),
 ('새로 만드는 것',NO,'광장의 큐 신호를 클라이언트로 전하는 <b>연결 하나</b>. 화면은 상점 창처럼 창 하나 더하는 수준')],[
 ('매칭, 챔피언 선택','기존 큐, 매칭, 챔피언 선택','<b>그대로</b> 씀. 수락한 다음부터는 지금의 LoL과 같음')]),
('3. 광장에서 할 것','없음','즉석 놀이, 스킨 무대, 학회 게시판',[
 ('놀이',NO,'<b>1:1 결투장</b>(5-1), <b>포로 경주</b>(5-2). 1~3분, 언제 빠져도 남에게 피해 없음'),
 ('학회 소식',NO,'<b>학회 게시판</b>에 이번 주 순위와 내 기여'),
 ('내 스킨','협곡에서 한순간 지나감','<b>귀환 무대</b>에 서면 카메라가 다가가 귀환 모션을 크게')],[]),
('4. 친구를 만날 때','목록 속 이름 한 줄','친구도, 처음 보는 소환사도, 대화하고 친구가 된다',[
 ('함께 있는 사람','친구 목록 속 이름','채널에 <b>친구, 같은 학회원, 처음 보는 소환사</b>'),
 ('다가가기','목록에서 초대','누구든 클릭하면 <b>대화, 친구 추가, 파티 초대</b>'),
 ('보이는 이름','Riot ID','<b>광장용 별명</b>. 방금 경기한 사람을 만나도 서로 알아보지 못함'),
 ('채팅','한 판 안의 팀 채팅','말풍선 <b>광장 채팅</b>, 귓속말(설정에서 끌 수 있음)')],[
 ('갈등 대비','채팅 필터, 차단, 신고, 제재','<b>그대로</b> 씀. 별명이어도 진짜 계정에 적용')]),
('5. 사람이 많을 때','협곡은 10명','채널 40~60명, 가까운 사람만 자세히',[
 ('한 공간 인원','협곡 10명','채널당 <b>40~60명</b>(예시, 테스트로 확정)'),
 ('자세히 그리는 사람','10명 전부','가까운 <b>10~15명</b>만 스킨 그대로, 나머지는 미니언처럼 가볍게(친구, 파티원 먼저)'),
 ('주고받는 데이터','전투 계산 전부','걷기, 감정표현만. <b>협곡 한타보다 적음</b>'),
 ('몰림 막기',NO,'서킷 관람석을 트랙 따라 길게, 결투장 여러 개, 붐비면 <b>덜 붐비는 채널</b>로'),
 ('불러오는 스킨','스킬, 평타, 피격까지','겉모습, 걷기, 감정표현, 귀환만(도구로 자동 생성)'),
 ('이펙트','전부 보여 줌','동시에 터지는 수 제한, <b>귀환 무대에서만 전부</b>')],[]),
]
def rows(r): return ''.join(f'<div class="ct-r"><span class="ct-k">{k}</span><span class="ct-a">{a}</span><span class="ct-b">{b}</span></div>' for k,a,b in r)
h='<div class="cmp cmp2">\n      <div class="cmp-key"><span class="k-new">달라지는 것</span><span class="k-same">그대로 이어지는 것</span></div>\n'
for n,a,b,new,same in D:
    h+=(f'      <div class="cmp-row"><button aria-expanded="true"><span class="c0">{n}</span><span class="c1"><small>현재 LoL</small>{a}</span><span class="c2"><small>광장 모드</small>{b}</span><span class="pl">+</span></button><div class="cmp-body"><div><div class="cmp-in cmp-t">'
        f'<div class="ct-g new"><p class="ct-h">달라지는 것</p>{rows(new)}</div>'
        +(f'<div class="ct-g same"><p class="ct-h">그대로 이어지는 것</p>{rows(same)}</div>' if same else '')+'</div></div></div></div>\n')
h+='    </div>\n'
assert s.count('<div class="cmp">')==1
i=s.index('<div class="cmp">'); j=s.index('    <div class="cs-band">새로 배울 것은 없습니다.',i)
s=s[:i]+h+s[j:]
css='''<style id="cmp-1231">
/* 12/31 4-2 비교표: 상황마다 따로 떨어진 표, 달라지는 것(연한 청록)이 위, 이어지는 것(회색)이 아래 */
.cmp.cmp2{border:0;border-radius:0;overflow:visible;background:none!important}
.cmp2 .cmp-key{display:flex;gap:18px;margin:0 2px 14px;font:700 14.5px/1.4 'Pretendard Variable',Pretendard,sans-serif;color:#2E3440}
.cmp2 .cmp-key span{display:flex;align-items:center;gap:8px}
.cmp2 .cmp-key span::before{content:'';width:18px;height:18px;border-radius:5px;border:1px solid #9CC9C6;background:#DDF0EE}
.cmp2 .cmp-key .k-same::before{border-color:#CDD2D8;background:#ECEEF1}
.cmp2 .cmp-row{border:1px solid #DfE3E7;border-radius:16px;overflow:hidden;background:#fff}
.cmp2 .cmp-row+.cmp-row{margin-top:36px}
.cmp2 .cmp-row>button,.cmp2 .ct-r{grid-template-columns:170px 1fr 1.35fr;gap:16px}
.cmp2 .cmp-row>button,.cmp2 .cmp-row>button:hover{background:#111418;padding:16px 22px;color:#D5DAE0}
.cmp2 .cmp-row .c0{font-size:17px!important;font-weight:800!important;color:#fff!important;word-break:keep-all}
.cmp2 .cmp-row .c1{color:#C3C9D1!important}
.cmp2 .cmp-row .c2{color:#F2CF84!important}
.cmp2 .cmp-row small{display:block;margin-bottom:2px;font-size:12.5px;font-weight:600;color:#8F98A3}
.cmp2 .cmp-in.cmp-t{padding:0;border:0;background:none}
.cmp2 .ct-g.new{background:#E9F5F3}
.cmp2 .ct-g.same{background:#F1F2F4;border-top:2px solid #fff}
.cmp2 .ct-h{margin:0;padding:13px 22px 5px;font:800 14px/1.4 'Pretendard Variable',Pretendard,sans-serif;color:#1F5E66}
.cmp2 .same .ct-h{color:#68717C}
.cmp2 .ct-r+.ct-r{border-top:1px solid rgba(17,20,24,.07)}
.cmp2 .ct-g .ct-r:last-child{padding-bottom:16px}
.cmp2 .ct-k{color:#2E3440}
.cmp2 .ct-a{color:#5B6470}
.cmp2 .same .ct-b,.cmp2 .same .ct-b b{color:#4A525C}
.cmp2 .ui{display:inline-block;margin-left:7px;padding:1px 7px;border-radius:6px;background:#1F5E66;color:#fff;font:700 11.5px/1.6 'Pretendard Variable',Pretendard,sans-serif;white-space:nowrap}
@media(max-width:900px){
.cmp2 .cmp-row{overflow-x:auto}
.cmp2 .cmp-row>button,.cmp2 .cmp-body{width:760px!important;min-width:760px}
.cmp2 .cmp-row>button,.cmp2 .ct-r{grid-template-columns:150px 1fr 1.35fr!important}
.cmp2 .cmp-row .c0,.cmp2 .cmp-row .c1,.cmp2 .cmp-row .c2{grid-column:auto!important}
.cmp2 .ct-r{gap:16px!important}.cmp2 .ct-a::before,.cmp2 .ct-b::before{content:none!important}
}
</style>
'''
assert 'cmp-1231' not in s
i=s.rfind('</body>'); s=s[:i]+css+s[i:]
P.write_text(s,encoding='utf-8'); print('v181 done')

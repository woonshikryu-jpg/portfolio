"""v180 (2026-12-31): 1-2 왜 지금인가 근거 보강(사용자 지적: 2위 카드, 유튜브 반론, 출처 설명이 빈약함)
- 유튜브 반론의 근거를 "장소를 바꾸는 휴식"에서 "유튜브는 다른 회사, 광장은 유저를 라이엇 안에 남기고 스킨 노출로 구매를 이끈다"로 교체(사용자 논리). 표와 띠도 교체
- 2위 카드에 학회 리그로 이어지는 이유 추가, 출처를 숫자별 표로"""
import pathlib, re
P = pathlib.Path(__file__).resolve().parents[2] / 'hidden-summoners' / 'original.html'
s = P.read_text(encoding='utf-8')
def rep(a, b):
    global s
    assert s.count(a) == 1, (s.count(a), a[:60]); s = s.replace(a, b)
rep('<span class="what">더 흥미로운 여가가 생겨서</span><em>매주 순위가 오르내리는 학회 리그</em>',
    '<span class="what">더 흥미로운 여가가 생겨서</span><span class="more">10대가 다시 게임을 하고 싶어지는 조건 1위는<br>함께 즐길 친구나 커뮤니티(31.3%)</span><em>안 하는 날에도 결과가 궁금한 학회 리그</em>')
i = s.index('<h3 class="sub">“큐 잡는 동안 유튜브 보면 되지 않나?”</h3>')
j = s.index('</p>', s.index('<p class="src">출처, 한국콘텐츠진흥원 “2026 게임 이용자 조사”')) + 4
s = s[:i] + '''<h3 class="sub">“큐 잡는 동안 유튜브 보면 되지 않나?”</h3>
    <div class="why-box yt"><p class="wb-h">유튜브는 다른 회사의 서비스입니다. 광장은 쉬는 유저를 라이엇 안에 남기고, 스킨을 살 이유까지 만듭니다</p>
      <div class="wb-g">
        <div><b>1. 유저가 LoL 안에 남습니다</b><p>유저가 쉬려고 유튜브를 켜면, 그 시간은 다른 회사의 이용 시간이 됩니다. 광장이 있으면 유저는 LoL을 떠나지 않고도 쉴 수 있습니다.</p></div>
        <div><b>2. 스킨이 더 많이 보입니다</b><p>협곡에서는 전투를 하느라 스킨이 한순간 지나갑니다. 광장에서는 가까운 10~15명(예시)의 스킨이 눈앞에 보이고, 귀환 무대에서는 귀환 모션까지 크게 보입니다.</p></div>
        <div><b>3. 스킨을 살 이유가 늘어납니다</b><p>PC 게임에 돈을 쓴 유저의 43.2%, 20대는 54.1%가 내 캐릭터를 더 멋지고 예쁘게 바꾸고 싶어서 아이템을 샀다고 답했습니다. 광장은 그렇게 꾸민 캐릭터를 보여 줄 무대입니다.</p></div>
      </div></div>
    <table class="why-t">
      <tr><th style="width:24%">구분</th><th style="width:32%">유튜브, 쇼츠를 볼 때</th><th>광장에서 쉴 때</th></tr>
      <tr><td>유저가 머무는 곳</td><td>다른 회사의 서비스</td><td><b>라이엇의 LoL 안</b></td></tr>
      <tr><td>다른 유저의 스킨</td><td>LoL 영상을 찾아볼 때만 보인다</td><td><b>광장에 머무는 내내 보인다</b></td></tr>
      <tr><td>내가 산 스킨</td><td>보여 줄 곳이 없다</td><td><b>귀환 무대와 1:1 결투장에서 다른 유저에게 보여 준다</b></td></tr>
      <tr><td>라이엇이 얻는 것</td><td>없다. LoL을 켜 두었어도 유저는 다른 회사의 영상과 광고를 본다</td><td><b>유저의 시간, 스킨 노출, 스킨 구매 기회</b></td></tr>
    </table>
    <div class="cs-band">유저에게는 쉴 곳이, <em>라이엇에는 유저와 스킨 구매 기회가 남는다.</em></div>
    <p class="yt-note">광장이 실제 구매로 이어지는지는 광장을 쓴 유저와 쓰지 않은 유저의 스킨 구매, 착용을 비교해 확인합니다(6-3, 6-5).</p>
    <div class="src-box"><p class="sb-h">출처, 한국콘텐츠진흥원 “2026 게임 이용자 조사”(전국 10~69세 10,335명, 2026년 7~8월 조사)</p>
      <table>
        <tr><th>숫자</th><th>누구에게 물었나</th><th>무엇을 뜻하나</th></tr>
        <tr><td>게임 이용률 48.2%</td><td>전체 응답자 10,335명</td><td>최근 1년 안에 게임을 한 사람의 비율. 조사 나이는 2023년까지 10~64세, 2024년부터 10~69세</td></tr>
        <tr><td>그만둔 이유 50.3%, 46.2%</td><td>예전에 게임을 했지만 최근 1년은 하지 않은 4,034명</td><td>가장 큰 이유와 두 번째 이유로 고른 비율의 합</td></tr>
        <tr><td>다시 하고 싶어지는 조건 41.7%, 31.3%</td><td>위와 같은 4,034명. 31.3%는 그중 10대</td><td>첫 번째와 두 번째 조건으로 고른 비율의 합</td></tr>
        <tr><td>대신 즐기는 여가 60.7%, 57.1%</td><td>더 흥미로운 여가가 생겨 게임을 그만둔 1,852명</td><td>여러 개를 고를 수 있는 질문이라 합이 100%를 넘음</td></tr>
        <tr><td>아이템을 산 이유 43.2%, 54.1%</td><td>PC 게임에서 결제한 1,435명. 54.1%는 그중 20대</td><td>첫 번째와 두 번째 이유로 고른 비율의 합</td></tr>
      </table></div>''' + s[j:]
rep('장소를 바꾸는 휴식입니다(1-2 참고).', '장소를 바꾸는 휴식입니다.')
css = '''<style id="whynow-1231b">
.why-box.yt{margin:0 0 16px;background:#fff}
#whynow .yt-note{margin:10px 2px 0;font-size:14.5px;line-height:1.6;color:#4A5058;word-break:keep-all}
#whynow .src-box{margin-top:26px;padding:18px 20px;background:rgba(255,255,255,.9);border:1px solid #E6E8EB;border-radius:14px;overflow-x:auto}
#whynow .src-box .sb-h{margin:0 0 10px;font-size:14.5px;font-weight:700;line-height:1.5;color:#2E3440;word-break:keep-all}
#whynow .src-box table{width:100%;min-width:640px;border-collapse:collapse;background:none!important;border:0;box-shadow:none;font-size:13.5px}
#whynow .src-box th,#whynow .src-box td{padding:8px 10px;text-align:left;vertical-align:top;line-height:1.5;color:#4A5058;border:0;border-top:1px solid #EEF0F2;word-break:keep-all;background:none}
#whynow .src-box th{font-weight:700;color:#6B737D}
#whynow .src-box td:first-child{font-weight:700;color:#2E3440;width:30%}
#whynow .src-box td:nth-child(2){width:32%}
</style>
'''
assert 'whynow-1231b' not in s
i = s.rfind('</body>'); s = s[:i] + css + s[i:]
P.write_text(s, encoding='utf-8'); print('v180 done')

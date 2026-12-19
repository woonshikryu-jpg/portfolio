F='file:///home/claude/fx/node_modules/@fontsource'
P='file:///home/claude/portfolio/assets/fonts/PretendardVariable.woff2'
from gen import IC,svg
fonts=f"""@font-face{{font-family:'Pre';src:url('{P}') format('woff2');font-weight:100 900}}@import url('{F}/ibm-plex-mono/400.css');@import url('{F}/ibm-plex-mono/500.css');"""
fonts=f"@import url('{F}/ibm-plex-mono/400.css');@import url('{F}/ibm-plex-mono/500.css');@font-face{{font-family:'Pre';src:url('{P}') format('woff2');font-weight:100 900}}"
BASE=f'''{fonts}
:root{{--frame:#D5D9DF;--ice:#D6E6F3;--ink:#0F1217;--body:#2C3340;--mute:#5E6878;--line:rgba(15,18,23,.14);--dark:#090B10;--glow:#7FD3FF}}
*{{box-sizing:border-box;margin:0}}html,body{{height:100%}}body{{background:var(--frame);font-family:'Pre';color:var(--body);word-break:keep-all}}
.frame{{display:grid;grid-template-columns:600px 1fr;gap:8px;padding:8px;height:100vh}}
.L{{background:var(--ice);border-radius:6px;padding:40px 40px 32px;display:flex;flex-direction:column;overflow:hidden}}
.R{{position:relative;background:radial-gradient(700px 520px at 55% 52%,#1A2333 0%,var(--dark) 70%);border-radius:6px;overflow:hidden}}
.mono{{font:500 12.5px/1 'Pre';letter-spacing:0;font-feature-settings:'tnum';color:var(--mute)}}
.L .meta-top{{display:flex;justify-content:space-between}}
.rows{{margin-top:auto}}.row{{display:grid;grid-template-columns:150px 1fr;gap:20px;padding:15px 0;border-top:1px solid var(--line)}}
.row dt{{font:500 13px/1.6 'Pre';color:var(--mute)}}.row dd{{margin:0;font:450 15.5px/1.65 'Pre';color:var(--ink)}}
.foot{{display:flex;justify-content:space-between;margin-top:28px}}
nav{{position:absolute;left:30px;right:30px;top:28px;display:flex;justify-content:space-between;z-index:5}}nav div{{display:flex;gap:26px}}nav a{{font:500 12.5px/1 'Pre';color:#7B8597;text-decoration:none}}nav a.on{{color:#fff}}
.cap{{position:absolute;left:30px;bottom:28px;z-index:5}}.cap b{{display:block;font:600 14px/1.4 'Pre';color:#E8EDF5}}.cap span{{font:400 13.5px/1.5 'Pre';color:#8792A6}}
.idx{{position:absolute;right:30px;bottom:28px;font:500 12px/1 'IBM Plex Mono';color:#7B8597;z-index:5}}
'''
CARDS=[('fire','불씨','모든 공격에 화상, 쌓이면 폭발'),('ice','서리 칼날','냉기가 쌓이면 적이 얼어붙는다'),('arrow','꿰뚫는 화살','투사체가 적을 관통한다')]
def phone():
    cs=''.join(f'<div class="gc{" on" if i==1 else ""}"><span class="gr">희귀</span><div class="gi">{svg(ic)}</div><b>{n}</b><p>{d}</p></div>' for i,(ic,n,d) in enumerate(CARDS))
    return f'''<div class="ph-wrap"><div class="shadow"></div><div class="phone"><div class="side"></div><div class="scr">
<div class="bf"></div><div class="dim"></div>
<div class="hud"><span>챕터 12  잿불의 숲</span><span>웨이브 3 / 15</span></div>
<div class="gt"><small>증강체 선택  2 / 4</small><h4>한 장을 고르세요</h4></div>
<div class="gcs">{cs}</div>
<div class="gb"><span class="rr">리롤 1</span><span class="tm"><i></i>8초</span></div>
<div class="gloss"></div></div><div class="island"></div></div></div>'''
PHCSS='''
.ph-wrap{position:absolute;left:50%;top:50%;width:340px;height:700px;margin:-350px 0 0 -170px;perspective:1800px}
.phone{position:absolute;inset:0;border-radius:56px;background:linear-gradient(135deg,#3A3F48,#15181D 40%,#2B3038 70%,#0E1014);padding:11px;transform:rotateY(-24deg) rotateX(10deg) rotateZ(6deg);transform-style:preserve-3d;
 box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.18),inset 0 0 0 4px #0A0B0E,-18px 30px 60px rgba(0,0,0,.6)}
.phone .side{position:absolute;inset:0;border-radius:56px;transform:translateZ(-14px);background:#05060A;box-shadow:-10px 0 0 #1C2028}
.scr{position:relative;height:100%;border-radius:46px;overflow:hidden;background:#0C1424}
.island{position:absolute;top:24px;left:50%;width:104px;height:30px;margin-left:-52px;background:#000;border-radius:20px}
.bf{position:absolute;inset:0;background:radial-gradient(120% 60% at 50% 100%,#3B1E14 0%,transparent 60%),radial-gradient(80% 50% at 30% 30%,#1F3A5C 0%,transparent 70%),linear-gradient(180deg,#0F2036,#10151F 60%,#1E140F)}
.bf::after{content:'';position:absolute;left:-10%;right:-10%;bottom:0;height:45%;background:repeating-linear-gradient(100deg,rgba(255,140,60,.07) 0 2px,transparent 2px 26px);transform:perspective(300px) rotateX(55deg);transform-origin:bottom}
.dim{position:absolute;inset:0;background:rgba(5,8,14,.55);backdrop-filter:blur(2px)}
.hud{position:absolute;top:70px;left:22px;right:22px;display:flex;justify-content:space-between;font:600 11.5px/1 'Pre';color:#AFC0D8;white-space:pre}
.gt{position:absolute;top:118px;left:0;right:0;text-align:center}.gt small{font:600 11.5px/1 'Pre';color:var(--glow);white-space:pre}.gt h4{margin-top:8px;font:700 22px/1.2 'Pre';color:#fff;letter-spacing:-.02em}
.gcs{position:absolute;top:196px;left:16px;right:16px;display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.gc{position:relative;height:250px;border-radius:12px;background:linear-gradient(180deg,#1B2840,#111A2B);border:1px solid rgba(160,190,230,.18);padding:12px 9px;text-align:center;color:#9FB0CA}
.gc.on{transform:translateY(-14px) scale(1.06);background:linear-gradient(180deg,#1D4A6E,#0F2740);border-color:var(--glow);box-shadow:0 0 0 1px var(--glow),0 0 30px rgba(127,211,255,.55),0 18px 30px rgba(0,0,0,.6)}
.gr{display:inline-block;font:700 10px/1 'Pre';color:#0B1A2C;background:#9FC2FF;padding:4px 7px;border-radius:99px}.gc.on .gr{background:var(--glow)}
.gi{width:54px;height:54px;margin:22px auto 16px;padding:12px;border-radius:50%;background:rgba(255,255,255,.06);color:#fff}.gc.on .gi{background:rgba(127,211,255,.18)}
.gi svg{width:100%;height:100%}.gc b{display:block;font:700 14px/1.25 'Pre';color:#fff}.gc p{margin-top:7px;font:500 10.5px/1.5 'Pre'}
.gb{position:absolute;left:22px;right:22px;bottom:60px;display:flex;justify-content:space-between;align-items:center}
.rr{font:700 12px/1 'Pre';color:#fff;border:1px solid rgba(255,255,255,.3);padding:10px 16px;border-radius:99px}
.tm{display:flex;align-items:center;gap:8px;font:700 12px/1 'Pre';color:var(--glow)}.tm i{width:60px;height:4px;border-radius:2px;background:linear-gradient(90deg,var(--glow) 80%,rgba(255,255,255,.15) 80%)}
.gloss{position:absolute;inset:0;background:linear-gradient(115deg,rgba(255,255,255,.14) 0%,rgba(255,255,255,0) 32%,rgba(255,255,255,0) 70%,rgba(255,255,255,.05));pointer-events:none}
.shadow{position:absolute;left:10%;right:0;bottom:-60px;height:80px;background:radial-gradient(closest-side,rgba(0,0,0,.75),transparent);filter:blur(10px);transform:rotate(-4deg)}
.halo{position:absolute;left:50%;top:50%;width:620px;height:620px;margin:-310px 0 0 -310px;border-radius:50%;background:radial-gradient(closest-side,rgba(127,211,255,.16),transparent);filter:blur(10px)}
'''
def nav(on):
    items=['표지','문제 정의','해결 방향','전투 시스템','보는 재미','유저별 설계','검증과 확장','샘플 챕터','플레이']
    return '<nav><div>'+''.join(f'<a class="{"on" if i==on else ""}">{t}</a>' for i,t in enumerate(items))+'</div><a>PDF</a></nav>'
def cover():
    rows=[('핵심','한 전투 안에서 고르고 변해 가는 자동전투'),('제안','자동전투는 성장 결과를 확인하는 화면이 됐다. 한 전투의 처음과 끝이 같으니, 지켜볼 이유가 없다. 그래서 한 전투 안에서 고르고 변해 가는 자동전투를 제안한다.'),('분야','방치형 RPG, 전투 시스템 기획'),('범위','시스템 설계, 샘플 챕터 1개 레벨 디자인'),('작성','유운식')]
    r=''.join(f'<div class="row"><dt>{a}</dt><dd>{b}</dd></div>' for a,b in rows)
    return f'''<!doctype html><meta charset="utf-8"><style>{BASE}{PHCSS}
h1{{margin-top:72px;font:600 58px/1.12 'Pre';letter-spacing:-.045em;color:var(--ink)}}
</style><div class="frame"><section class="L"><div class="meta-top"><span class="mono">증강체 기획서</span><span class="mono">2026</span></div>
<h1>보기만 하던<br>자동전투가,<br>지켜보고 싶은<br>전투로</h1>
<dl class="rows">{r}</dl><div class="foot"><span class="mono">스크롤해서 문제 정의부터</span><span class="mono">7 챕터, 샘플 챕터, 플레이</span></div></section>
<section class="R">{nav(0)}<div class="halo"></div>{phone()}<div class="cap"><b>증강체 선택 화면 예시</b><span>같은 등급 3장 가운데 1장을 고르면 바로 적용된다</span></div><div class="idx">00 / 09</div></section></div>'''

def chapter():
    # perspective track
    tiles=''
    for w in range(16):
        cls='p' if w in (0,3,7,11) else ('b' if w==15 else '')
        lab='시작' if w==0 else ('보스' if w==15 else str(w))
        tiles+=f'<div class="tile {cls}"><em>{lab}</em></div>'
    labels=''
    rows=[('고르는 시간','한 번에 10초, 카드 3장, 설명은 한 줄'),('지켜보는 시간','선택 사이 약 2분, 3~4웨이브'),('효과 유지','고른 효과는 전투가 끝날 때까지 이어진다'),('근거','고른 효과를 다 보기도 전에 다음 선택이 오면 변화가 체감되지 않는다')]
    r=''.join(f'<div class="row"><dt>{a}</dt><dd>{b}</dd></div>' for a,b in rows)
    return f'''<!doctype html><meta charset="utf-8"><style>{BASE}
.L .kick{{margin-top:64px;display:flex;gap:14px;align-items:baseline}}.kick b{{font:600 15px/1 'Pre';color:var(--ink)}}
h2{{margin-top:22px;font:600 52px/1.15 'Pre';letter-spacing:-.045em;color:var(--ink)}}
.stage{{position:absolute;left:0;right:0;top:0;bottom:0;perspective:1100px;perspective-origin:50% 20%}}
.track{{position:absolute;left:50%;top:54%;width:740px;margin-left:-330px;display:grid;grid-template-columns:repeat(16,1fr);gap:9px;transform:rotateX(58deg) rotateZ(-8deg);transform-style:preserve-3d}}
.tile{{position:relative;height:110px;border-radius:8px;background:linear-gradient(180deg,#1A2232,#121826);box-shadow:0 0 0 1px rgba(140,170,210,.14),0 14px 0 #0A0E16;display:flex;align-items:flex-end;justify-content:center;padding-bottom:12px}}
.tile em{{font:700 19px/1 'Pre';font-style:normal;color:#5E6B82}}
.tile.p{{background:linear-gradient(180deg,#245B84,#123754);box-shadow:0 0 0 1px var(--glow),0 0 40px rgba(127,211,255,.5),0 14px 0 #0B2234}}.tile.p em{{color:#E6F6FF}}
.tile.p::after{{content:'';position:absolute;left:50%;bottom:50%;width:3px;height:170px;margin-left:-1.5px;background:linear-gradient(0deg,var(--glow),transparent);transform-origin:bottom;transform:rotateX(-90deg)}}
.tile.b{{background:linear-gradient(180deg,#7A2230,#3D1018);box-shadow:0 0 0 1px #FF6B7E,0 0 50px rgba(255,90,110,.45),0 14px 0 #240A0F}}.tile.b em{{color:#FFE3E7}}
.tag{{position:absolute;z-index:4;font:600 14px/1.35 'Pre';color:#fff}}.tag span{{display:block;font:500 12px/1.4 'Pre';color:var(--glow)}}
.big{{position:absolute;right:30px;top:90px;text-align:right;z-index:4}}.big b{{display:block;font:600 120px/1 'Pre';letter-spacing:-.05em;color:#fff}}.big span{{font:500 13.5px/1.4 'Pre';color:#8792A6}}
.big2{{position:absolute;right:30px;top:260px;text-align:right;z-index:4}}.big2 b{{display:block;font:600 64px/1 'Pre';letter-spacing:-.04em;color:var(--glow)}}.big2 span{{font:500 13.5px/1.4 'Pre';color:#8792A6}}
</style><div class="frame"><section class="L"><div class="meta-top"><span class="mono">CHAPTER 03  전투 시스템 설계</span><span class="mono">3 / 12</span></div>
<div class="kick"><span class="mono">3-3</span><b>선택 시점과 주기</b></div>
<h2>고르는 시간은 10초,<br>지켜보는 시간은 2분</h2>
<dl class="rows">{r}</dl><div class="foot"><span class="mono">세부 자료 아래로</span><span class="mono">다음  3-4 성장 곡선</span></div></section>
<section class="R">{nav(3)}<div class="stage"><div class="track">{tiles}</div></div>
<div class="big"><b>10초</b><span>한 번 고르는 시간</span></div><div class="big2"><b>약 2분</b><span>고른 뒤 지켜보는 시간</span></div>
<div class="cap"><b>한 전투, 15웨이브</b><span>빛나는 칸에서 증강체를 고르고, 그 사이는 자동전투를 지켜본다</span></div><div class="idx">03 / 09</div></section></div>'''
open('G1.html','w',encoding='utf8').write(cover());open('G2.html','w',encoding='utf8').write(chapter())

from gen import fonts,IC,CARDS,svg,LEAD,META,PICK,VALS
TITLE='보기만 하던 자동전투가,<br>지켜보고 싶은 전투로'
def cards(cls='cd'):
    return ''.join(f'<div class="{cls} k{i}"><div class="cd-t"><span>희귀</span><span>{k}</span></div><div class="cd-i">{svg(ic)}</div><b>{n}</b><p>{d}</p></div>' for i,(ic,n,k,d) in enumerate(CARDS))

# ---------- D: 층층 판 ----------
def D():
    steps=''
    for w in range(16):
        h=40+w*9
        cls=' p' if w in PICK else (' b' if w==15 else '')
        lab='시작' if w==0 else ('보스' if w==15 else str(w))
        top=f'<div class="pt"><b>{PICK[w][0]}</b><span>{PICK[w][1]}</span></div>' if w in PICK else ''
        steps+=f'<div class="st{cls}">{top}<div class="bar" style="height:{h}px"><em>{lab}</em></div></div>'
    meta=''.join(f'<div class="ms"><dt>{a}</dt><dd>{b}</dd></div>' for a,b in META)
    vals=''.join(f'<div class="vs"><small>{a}</small><h3>{b}</h3><p>{c}</p></div>' for a,b,c in VALS)
    return f'''<!doctype html><meta charset="utf-8"><style>{fonts}
:root{{--bg:#D9DFE7;--co:#2441D8;--coE:#182FA8;--ink:#111521;--body:#3B4252;--edge:#B6C0CE;--gold:#F5B638}}
*{{box-sizing:border-box;margin:0}}body{{background:radial-gradient(1200px 700px at 20% 0%,#EEF1F5,var(--bg) 70%);color:var(--body);font:17px/1.8 'IBM Plex Sans KR';word-break:keep-all;padding:0 0 90px}}
.top{{display:flex;justify-content:space-between;padding:22px 56px;font:700 14px/1 'IBM Plex Sans KR';color:var(--ink)}}.top span{{color:#6E7687;font-weight:500}}
.stage{{max-width:1328px;margin:40px auto 0;position:relative}}
.core{{position:relative;z-index:3;background:linear-gradient(160deg,#3150F0,var(--co) 60%);color:#fff;border-radius:6px;padding:64px 60px 70px;width:64%;
 box-shadow:0 1px 0 var(--coE),0 2px 0 var(--coE),0 3px 0 var(--coE),0 4px 0 var(--coE),0 5px 0 var(--coE),0 6px 0 var(--coE),0 7px 0 var(--coE),0 8px 0 var(--coE),0 9px 0 var(--coE),0 10px 0 var(--coE),0 11px 0 var(--coE),0 12px 0 var(--coE),0 40px 60px -10px rgba(20,35,120,.45)}}
.core small{{font:600 15px/1 'IBM Plex Sans KR';color:#BFCBFF}}
h1{{margin-top:20px;font:900 64px/1.15 'Gothic A1';letter-spacing:-.045em}}
.core .sub{{margin-top:28px;display:flex;align-items:center;gap:14px;font:800 22px/1.3 'Gothic A1'}}.core .sub::before{{content:'';width:28px;height:4px;background:var(--gold)}}
.deck{{position:absolute;z-index:4;right:0;top:118px;width:44%;display:grid;grid-template-columns:repeat(3,1fr);gap:14px}}
.cd{{background:#fff;border-radius:6px;padding:20px 18px 24px;color:var(--body);box-shadow:0 1px 0 var(--edge),0 2px 0 var(--edge),0 3px 0 var(--edge),0 4px 0 var(--edge),0 5px 0 var(--edge),0 6px 0 var(--edge),0 24px 40px -8px rgba(17,21,33,.28)}}
.cd.k1{{transform:translateY(-22px);box-shadow:0 0 0 3px var(--gold),0 1px 0 3px var(--gold),0 6px 0 3px #D9982A,0 34px 50px -8px rgba(17,21,33,.38)}}
.cd-t{{display:flex;justify-content:space-between;font:600 12.5px/1 'IBM Plex Sans KR';color:#7A8294}}.cd-t span:first-child{{color:var(--co);font-weight:700}}
.cd-i{{width:40px;height:40px;margin:24px 0 18px;color:var(--co)}}.cd b{{font:900 22px/1.2 'Gothic A1';color:var(--ink);letter-spacing:-.03em}}.cd p{{margin-top:8px;font-size:14px;line-height:1.6}}
.cap{{position:absolute;z-index:4;right:0;top:0;width:34%;padding-left:0}}.cap b{{font:700 16px/1.3 'IBM Plex Sans KR';color:var(--ink)}}.cap p{{font-size:15px}}
.under{{position:relative;z-index:2;margin:-26px 0 0 28px;width:calc(64% - 28px);background:#fff;border-radius:0 0 6px 6px;padding:52px 40px 30px;box-shadow:0 1px 0 var(--edge),0 2px 0 var(--edge),0 3px 0 var(--edge),0 4px 0 var(--edge),0 5px 0 var(--edge),0 6px 0 var(--edge),0 26px 40px -12px rgba(17,21,33,.22)}}
.under .lead{{font-size:17px;line-height:1.85}}
.ms-row{{margin-top:22px;display:grid;grid-template-columns:repeat(4,1fr);border-top:1px solid #E1E5EC}}
.ms{{padding:16px 14px 4px 0}}.ms+.ms{{padding-left:14px;border-left:1px solid #E1E5EC}}dt{{font:600 12.5px/1 'IBM Plex Sans KR';color:#7A8294;margin-bottom:8px}}dd{{margin:0;font:700 15px/1.45 'IBM Plex Sans KR';color:var(--ink)}}
.flow{{max-width:1328px;margin:88px auto 0}}.fh{{display:flex;align-items:baseline;gap:24px}}.fh b{{font:900 30px/1.2 'Gothic A1';color:var(--ink);letter-spacing:-.03em}}.fh span{{font-size:16.5px}}
.steps{{margin-top:30px;display:grid;grid-template-columns:repeat(16,1fr);gap:8px;align-items:end;height:300px}}
.st{{display:flex;flex-direction:column;justify-content:flex-end;height:100%}}
.bar{{position:relative;background:#fff;border-radius:4px 4px 0 0;display:flex;align-items:flex-end;justify-content:center;padding-bottom:10px;box-shadow:inset 0 -1px 0 #E3E7ED,0 1px 0 var(--edge),0 2px 0 var(--edge),0 3px 0 var(--edge),0 4px 0 var(--edge),0 5px 0 var(--edge)}}
.bar em{{font:600 13px/1 'IBM Plex Sans KR';font-style:normal;color:#6E7687}}
.st.p .bar{{background:var(--co);box-shadow:0 1px 0 var(--coE),0 2px 0 var(--coE),0 3px 0 var(--coE),0 4px 0 var(--coE),0 5px 0 var(--coE),0 16px 24px -8px rgba(36,65,216,.5)}}.st.p .bar em{{color:#fff}}
.st.b .bar{{background:var(--ink);box-shadow:0 1px 0 #000,0 2px 0 #000,0 3px 0 #000,0 4px 0 #000,0 5px 0 #000}}.st.b .bar em{{color:#fff;font-weight:800}}
.pt{{margin-bottom:10px}}.pt b{{display:block;font:800 14px/1.3 'Gothic A1';color:var(--ink)}}.pt span{{font-size:12.5px;color:var(--co);font-weight:600}}
.vals{{max-width:1328px;margin:80px auto 0;display:grid;grid-template-columns:repeat(3,1fr);gap:22px}}
.vs{{background:#fff;border-radius:6px;padding:30px 30px 32px;box-shadow:0 1px 0 var(--edge),0 2px 0 var(--edge),0 3px 0 var(--edge),0 4px 0 var(--edge),0 22px 34px -12px rgba(17,21,33,.2)}}.vs small{{font:600 13px/1 'IBM Plex Sans KR';color:var(--co)}}.vs h3{{margin:12px 0 10px;font:900 25px/1.3 'Gothic A1';color:var(--ink);letter-spacing:-.03em}}.vs p{{font-size:16px}}
</style><div class="top"><b>증강체 기획서 <span>방치형 RPG 전투 시스템 개선</span></b><b>유운식</b></div>
<div class="stage"><div class="core"><small>방치형 RPG 전투 시스템 개선 기획서</small><h1>{TITLE}</h1><p class="sub">한 전투 안에서 고르고 변해 가는 자동전투</p></div>
<div class="deck">{cards()}</div><div class="cap"><b>증강체 선택 화면 예시</b><p>같은 등급 3장 가운데 1장을 고르면 바로 적용된다</p></div>
<div class="under"><p class="lead">{LEAD}</p><dl class="ms-row">{meta}</dl></div></div>
<div class="flow"><div class="fh"><b>한 전투의 흐름</b><span>챕터 시작과 3, 7, 11웨이브를 깬 직후, 모두 4번 증강체를 고른다</span></div><div class="steps">{steps}</div></div>
<div class="vals">{vals}</div>'''

# ---------- E: 아이소메트릭 계단 ----------
def E():
    # svg iso staircase
    W,H=1328,420; n=16; s=58; ox=70; oy=360
    import math
    cx=s*math.cos(math.radians(30)); cy=s*math.sin(math.radians(30))
    polys=''
    for w in range(n):
        h=24+w*12
        x=ox+w*(cx*1.0+16); y=oy-w*4
        # top rhombus points
        def P(a,b,z):return (x+(a-b)*cx/2, y+(a+b)*cy/2 - z)
        t=[P(0,0,h),P(1,0,h),P(1,1,h),P(0,1,h)]
        L=[P(0,1,h),P(1,1,h),P(1,1,0),P(0,1,0)]
        R=[P(1,0,h),P(1,1,h),P(1,1,0),P(1,0,0)]
        if w in PICK: ct,cl,cr='#FFD27A','#E2A02E','#B97C17'
        elif w==15: ct,cl,cr='#FF7B8A','#D8455A','#A8303F'
        else:
            k=w/15; ct=f'#{int(0x4A+k*40):02x}{int(0x62+k*30):02x}{int(0x9E+k*30):02x}'; cl='#2A3D6E'; cr='#1E2D55'
        f=lambda pts:' '.join(f'{a:.1f},{b:.1f}' for a,b in pts)
        polys+=f'<polygon points="{f(L)}" fill="{cl}"/><polygon points="{f(R)}" fill="{cr}"/><polygon points="{f(t)}" fill="{ct}"/>'
        bx,by=P(1,1,0)
        lab='시작' if w==0 else ('보스' if w==15 else str(w))
        polys+=f'<text x="{bx:.1f}" y="{by+22:.1f}" text-anchor="middle" class="nl">{lab}</text>'
        if w in PICK or w==15:
            tx,ty=P(.5,.5,h)
            nm,sub=(PICK[w] if w in PICK else ('보스','15웨이브'))
            polys+=f'<line x1="{tx:.1f}" y1="{ty-6:.1f}" x2="{tx:.1f}" y2="{ty-70:.1f}" class="ld"/><text x="{tx:.1f}" y="{ty-96:.1f}" text-anchor="middle" class="pl">{nm}</text><text x="{tx:.1f}" y="{ty-76:.1f}" text-anchor="middle" class="ps">{sub}</text>'
    meta=''.join(f'<div><dt>{a}</dt><dd>{b}</dd></div>' for a,b in META)
    vals=''.join(f'<div class="vs"><small>{a}</small><h3>{b}</h3><p>{c}</p></div>' for a,b,c in VALS)
    return f'''<!doctype html><meta charset="utf-8"><style>{fonts}
:root{{--n1:#0C1630;--n2:#18295A;--gold:#FFC659;--ink:#111521;--body:#3B4252}}
*{{box-sizing:border-box;margin:0}}body{{background:#E4E8EF;color:var(--body);font:17px/1.8 'IBM Plex Sans KR';word-break:keep-all}}
.hero{{background:radial-gradient(900px 500px at 75% 30%,#2A4290 0%,transparent 60%),linear-gradient(180deg,var(--n1),var(--n2));color:#DDE4F5;padding-bottom:0;overflow:hidden}}
.top{{display:flex;justify-content:space-between;padding:22px 56px;font:700 14px/1 'IBM Plex Sans KR';color:#fff}}.top span{{color:#8D9BC4;font-weight:500}}
.g{{max-width:1328px;margin:0 auto;padding:60px 0 0;display:grid;grid-template-columns:1.1fr 1fr;gap:56px;align-items:center}}
h1{{font:900 62px/1.15 'Gothic A1';color:#fff;letter-spacing:-.045em;text-shadow:0 10px 40px rgba(0,0,0,.4)}}
.sub{{margin-top:26px;font:800 22px/1.35 'Gothic A1';color:var(--gold)}}
.lead{{margin-top:14px;font-size:16.5px;line-height:1.85;color:#A9B6DA;max-width:560px}}
.deck{{perspective:1100px;display:grid;grid-template-columns:repeat(3,1fr);gap:14px}}
.cd{{position:relative;padding:20px 18px 24px;border-radius:10px;background:linear-gradient(160deg,rgba(255,255,255,.16),rgba(255,255,255,.04));border:1px solid rgba(255,255,255,.18);backdrop-filter:blur(8px);box-shadow:0 30px 50px -10px rgba(0,0,0,.55);color:#C9D3F0}}
.cd.k0{{transform:rotateY(18deg) translateZ(-20px)}}.cd.k2{{transform:rotateY(-18deg) translateZ(-20px)}}
.cd.k1{{transform:translateY(-18px) translateZ(40px);background:linear-gradient(160deg,#FFE3A3,#F3B13C);color:#3B2A08;border:0;box-shadow:0 40px 60px -10px rgba(0,0,0,.6),0 0 60px rgba(255,198,89,.35)}}
.cd-t{{display:flex;justify-content:space-between;font:600 12.5px/1 'IBM Plex Sans KR';opacity:.85}}
.cd-i{{width:40px;height:40px;margin:24px 0 18px;color:#fff}}.k1 .cd-i{{color:#3B2A08}}.cd b{{font:900 22px/1.2 'Gothic A1';color:#fff;letter-spacing:-.03em}}.k1 b{{color:#1E1504}}.cd p{{margin-top:8px;font-size:14px;line-height:1.6}}
.cap{{margin-bottom:22px}}.cap b{{font:700 16px/1.3 'IBM Plex Sans KR';color:#fff}}.cap p{{font-size:15px;color:#A9B6DA}}
.flowh{{max-width:1328px;margin:70px auto 0;display:flex;align-items:baseline;gap:22px}}.flowh b{{font:900 28px/1.2 'Gothic A1';color:#fff}}.flowh span{{font-size:16px;color:#A9B6DA}}
svg{{display:block;margin:0 auto}}.nl{{font:600 12.5px 'IBM Plex Sans KR';fill:#8D9BC4}}.pl{{font:800 15px 'Gothic A1';fill:#fff}}.ps{{font:600 12.5px 'IBM Plex Sans KR';fill:var(--gold)}}.ld{{stroke:rgba(255,255,255,.4);stroke-width:1;stroke-dasharray:3 3}}
.meta{{max-width:1328px;margin:24px auto 0;display:grid;grid-template-columns:repeat(4,1fr);gap:14px;position:relative;padding-bottom:56px}}
.meta div{{background:#fff;border-radius:10px;padding:20px 22px;box-shadow:0 24px 40px -14px rgba(12,22,48,.45)}}dt{{font:600 12.5px/1 'IBM Plex Sans KR';color:#6E7687;margin-bottom:8px}}dd{{margin:0;font:700 16px/1.45 'IBM Plex Sans KR';color:var(--ink)}}
.vals{{max-width:1328px;margin:56px auto 80px;display:grid;grid-template-columns:repeat(3,1fr);gap:22px}}
.vs{{background:#fff;border-radius:10px;padding:30px;box-shadow:0 18px 34px -16px rgba(12,22,48,.35)}}.vs small{{font:600 13px/1 'IBM Plex Sans KR';color:#2A4290}}.vs h3{{margin:12px 0 10px;font:900 25px/1.3 'Gothic A1';color:var(--ink);letter-spacing:-.03em}}.vs p{{font-size:16px}}
</style><div class="hero"><div class="top"><b>증강체 기획서 <span>방치형 RPG 전투 시스템 개선</span></b><b>유운식</b></div>
<div class="g"><div><h1>{TITLE}</h1><p class="sub">한 전투 안에서 고르고 변해 가는 자동전투</p><p class="lead">{LEAD}</p></div>
<div><div class="cap"><b>증강체 선택 화면 예시</b><p>같은 등급 3장 가운데 1장을 고르면 바로 적용된다</p></div><div class="deck">{cards()}</div></div></div>
<div class="flowh"><b>한 전투의 흐름</b><span>챕터 시작과 3, 7, 11웨이브를 깬 직후, 모두 4번 증강체를 고른다</span></div>
<svg viewBox="0 0 {W} {H}" width="{W}" height="{H}">{polys}</svg>
<dl class="meta">{meta}</dl></div>
<div class="vals">{vals}</div>'''

# ---------- F: 원근 무대 ----------
def F():
    meta=''.join(f'<div><dt>{a}</dt><dd>{b}</dd></div>' for a,b in META)
    vals=''.join(f'<div class="vs"><small>{a}</small><h3>{b}</h3><p>{c}</p></div>' for a,b,c in VALS)
    tl=''
    for w in range(16):
        cls=' p' if w in PICK else (' b' if w==15 else '')
        lab='시작' if w==0 else ('보스' if w==15 else str(w))
        top=f'<b>{PICK[w][0]}</b><span>{PICK[w][1]}</span>' if w in PICK else ''
        tl+=f'<div class="t{cls}"><div class="tt">{top}</div><i></i><em>{lab}</em></div>'
    return f'''<!doctype html><meta charset="utf-8"><style>{fonts}
:root{{--ink:#0F1730;--body:#3A4560;--te:#0B7C86;--te2:#0FA3AE;--sky:#EAF1F7;--floor:#C3D3E2}}
*{{box-sizing:border-box;margin:0}}body{{background:var(--sky);color:var(--body);font:17px/1.8 'IBM Plex Sans KR';word-break:keep-all}}
.hero{{position:relative;overflow:hidden;background:linear-gradient(180deg,#F6F9FC 0%,#E3ECF4 55%,var(--floor) 100%);padding-bottom:60px}}
.floor{{position:absolute;left:-30%;right:-30%;bottom:-140px;height:560px;transform:perspective(700px) rotateX(62deg);transform-origin:50% 100%;background-image:linear-gradient(rgba(15,23,48,.09) 1px,transparent 1px),linear-gradient(90deg,rgba(15,23,48,.09) 1px,transparent 1px);background-size:70px 70px;mask-image:linear-gradient(to top,#000 30%,transparent)}}
.top{{position:relative;display:flex;justify-content:space-between;padding:22px 56px;font:700 14px/1 'IBM Plex Sans KR';color:var(--ink)}}.top span{{color:#6E7891;font-weight:500}}
.head{{position:relative;text-align:center;padding-top:56px}}
h1{{font:900 64px/1.15 'Gothic A1';color:var(--ink);letter-spacing:-.045em}}
.sub{{margin-top:22px;display:inline-block;font:800 21px/1 'Gothic A1';color:#fff;background:var(--te);padding:12px 18px;border-radius:6px;box-shadow:0 4px 0 #075F67,0 14px 24px -8px rgba(11,124,134,.6)}}
.deckw{{position:relative;margin:70px auto 0;width:860px;perspective:1300px;perspective-origin:50% 0%}}
.deck{{display:grid;grid-template-columns:repeat(3,1fr);gap:26px;transform-style:preserve-3d}}
.cd{{position:relative;background:#fff;border-radius:12px;padding:24px 22px 28px;box-shadow:0 2px 0 #D2DCE6,0 4px 0 #C3CFDB,0 6px 0 #B6C3D1,0 50px 50px -20px rgba(15,23,48,.35)}}
.cd.k0{{transform:rotateY(22deg) translateZ(-60px) translateX(18px)}}.cd.k2{{transform:rotateY(-22deg) translateZ(-60px) translateX(-18px)}}
.cd.k1{{transform:translateZ(90px) translateY(-20px);background:linear-gradient(170deg,var(--te2),var(--te));color:#E3FAFB;box-shadow:0 3px 0 #08646C,0 6px 0 #075A61,0 9px 0 #064F55,0 70px 60px -20px rgba(11,124,134,.55)}}
.cd-t{{display:flex;justify-content:space-between;font:600 12.5px/1 'IBM Plex Sans KR';color:#6E7891}}.k1 .cd-t{{color:#BFF1F3}}
.cd-i{{width:42px;height:42px;margin:26px 0 18px;color:var(--te)}}.k1 .cd-i{{color:#fff}}.cd b{{font:900 23px/1.2 'Gothic A1';color:var(--ink);letter-spacing:-.03em}}.k1 b{{color:#fff}}.cd p{{margin-top:8px;font-size:14px;line-height:1.6}}
.cap{{position:relative;text-align:center;margin-top:46px}}.cap b{{font:700 16px/1.3 'IBM Plex Sans KR';color:var(--ink)}}.cap p{{font-size:15px}}
.lead{{position:relative;max-width:760px;margin:26px auto 0;text-align:center;font-size:17px;line-height:1.85}}
.meta{{position:relative;max-width:1100px;margin:34px auto 0;display:grid;grid-template-columns:repeat(4,1fr);background:rgba(255,255,255,.75);backdrop-filter:blur(8px);border-radius:12px;box-shadow:0 20px 40px -20px rgba(15,23,48,.35)}}
.meta div{{padding:18px 22px}}.meta div+div{{border-left:1px solid #DCE3EB}}dt{{font:600 12.5px/1 'IBM Plex Sans KR';color:#6E7891;margin-bottom:8px}}dd{{margin:0;font:700 15.5px/1.45 'IBM Plex Sans KR';color:var(--ink)}}
.flow{{max-width:1240px;margin:70px auto 0;background:#fff;border-radius:14px;padding:40px 44px;box-shadow:0 2px 0 #D7E0E9,0 30px 50px -26px rgba(15,23,48,.35)}}
.fh b{{display:block;font:900 28px/1.2 'Gothic A1';color:var(--ink)}}.fh span{{display:block;margin-top:6px;font-size:16px}}
.tl{{margin-top:30px;display:grid;grid-template-columns:repeat(16,1fr);position:relative}}.tl::before{{content:'';position:absolute;left:3%;right:3%;top:58px;height:6px;border-radius:3px;background:linear-gradient(90deg,#DCE7EF,var(--te))}}
.t{{display:flex;flex-direction:column;align-items:center;gap:10px}}.tt{{height:44px;text-align:center;display:flex;flex-direction:column;justify-content:flex-end}}.tt b{{font:800 14px/1.3 'Gothic A1';color:var(--ink)}}.tt span{{font-size:12.5px;color:var(--te);font-weight:600}}
.t i{{position:relative;z-index:1;width:12px;height:12px;border-radius:50%;background:#fff;border:2px solid #B7C6D3;margin-top:3px}}.t.p i{{width:24px;height:24px;margin-top:-3px;background:var(--te);border:0;box-shadow:0 3px 0 #075F67,0 8px 14px -4px rgba(11,124,134,.6)}}.t.b i{{width:26px;height:26px;margin-top:-4px;background:var(--ink);border:0;box-shadow:0 3px 0 #000}}
.t em{{font:600 13px/1 'IBM Plex Sans KR';font-style:normal;color:#6E7891}}
.vals{{max-width:1240px;margin:40px auto 80px;display:grid;grid-template-columns:repeat(3,1fr);gap:22px}}.vs{{background:#fff;border-radius:14px;padding:30px;box-shadow:0 2px 0 #D7E0E9,0 24px 40px -24px rgba(15,23,48,.35)}}.vs small{{font:600 13px/1 'IBM Plex Sans KR';color:var(--te)}}.vs h3{{margin:12px 0 10px;font:900 25px/1.3 'Gothic A1';color:var(--ink);letter-spacing:-.03em}}.vs p{{font-size:16px}}
</style><div class="hero"><div class="floor"></div><div class="top"><b>증강체 기획서 <span>방치형 RPG 전투 시스템 개선</span></b><b>유운식</b></div>
<div class="head"><h1>{TITLE}</h1><p class="sub">한 전투 안에서 고르고 변해 가는 자동전투</p></div>
<div class="deckw"><div class="deck">{cards()}</div></div>
<div class="cap"><b>증강체 선택 화면 예시</b><p>같은 등급 3장 가운데 1장을 고르면 바로 적용된다</p></div>
<p class="lead">{LEAD}</p><dl class="meta">{meta}</dl></div>
<div class="flow"><div class="fh"><b>한 전투의 흐름</b><span>챕터 시작과 3, 7, 11웨이브를 깬 직후, 모두 4번 증강체를 고른다</span></div><div class="tl">{tl}</div></div>
<div class="vals">{vals}</div>'''
for n,f in [('D',D),('E',E),('F',F)]:open(f'{n}.html','w',encoding='utf8').write(f())

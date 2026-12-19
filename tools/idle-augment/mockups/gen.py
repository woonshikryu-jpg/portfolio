F='file:///home/claude/fx/node_modules/@fontsource'
fonts=f"""@import url('{F}/black-han-sans/400.css');@import url('{F}/ibm-plex-sans-kr/400.css');@import url('{F}/ibm-plex-sans-kr/500.css');@import url('{F}/ibm-plex-sans-kr/600.css');@import url('{F}/ibm-plex-sans-kr/700.css');@import url('{F}/gothic-a1/400.css');@import url('{F}/gothic-a1/600.css');@import url('{F}/gothic-a1/800.css');@import url('{F}/gothic-a1/900.css');"""
IC={'fire':'<path d="M12 22c4.4 0 7-2.9 7-6.6 0-3.5-2.4-5.4-3.6-8.4-.6 2.2-1.6 3.3-2.9 3.9C12.9 7.6 11.4 4.4 8.6 2c.4 3.6-1.3 5.9-2.6 7.7C4.9 11.3 5 13 5 15.4 5 19.1 7.6 22 12 22z"/>',
'ice':'<path d="M12 2v20M3.3 7l17.4 10M20.7 7L3.3 17M12 2l-2.5 2.5M12 2l2.5 2.5M12 22l-2.5-2.5M12 22l2.5-2.5"/>',
'arrow':'<path d="M3 12h16M13 6l6 6-6 6M3 7l4 5-4 5"/>'}
CARDS=[('fire','불씨','속성 효과','모든 공격에 화상, 쌓이면 폭발'),('ice','서리 칼날','속성 효과','공격에 냉기가 쌓이면 적이 얼어붙는다'),('arrow','꿰뚫는 화살','공격 모양','투사체가 적을 관통한다')]
def svg(k,c='currentColor'):return f'<svg viewBox="0 0 24 24" fill="none" stroke="{c}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">{IC[k]}</svg>'
LEAD='자동전투는 성장 결과를 확인하는 화면이 됐다. 한 전투의 처음과 끝이 같으니, 지켜볼 이유가 없다. 그래서 한 전투 안에서 고르고 변해 가는 자동전투를 제안한다.'
META=[('분야','방치형 RPG, 전투 시스템 기획'),('핵심','한 전투 안에서 고르고 변해 가는 자동전투'),('범위','시스템 설계, 샘플 챕터 1개 레벨 디자인'),('작성','유운식')]
PICK={0:('증강체 1','출발'),3:('증강체 2','방향'),7:('증강체 3','굳히기'),11:('증강체 4','대비')}
VALS=[('유저 가치','전투마다 다른 전략','같은 캐릭터도 한 전투에 고른 증강체에 따라 전투마다 다른 방식으로 싸운다.'),('유저 가치','끝까지 보고 싶은 전투','1웨이브와 보스 앞의 전투 모습이 달라, 변해 가는 과정 자체가 볼거리가 된다.'),('회사 가치','방치형 RPG의 새 무기','자동전투의 편함은 그대로 두고 재미를 더해, 기존 게임에 붙여 쓸 수 있다.')]

# ---------- A: 웨이브 띠 ----------
def A():
    cols=''
    for w in range(16):
        t=w/15
        def mix(a,b):return '#%02x%02x%02x'%tuple(int(a[i]+(b[i]-a[i])*t) for i in range(3))
        bg=mix((226,230,240),(28,36,92))
        fg='#1B2150' if t<.45 else '#E6E9F7'
        lab='시작' if w==0 else ('보스' if w==15 else str(w))
        mk=''
        if w in PICK: mk=f'<div class="pk"><b>{PICK[w][0]}</b><span>{PICK[w][1]}</span></div>'
        cols+=f'<div class="c{" on" if w in PICK else ""}{" boss" if w==15 else ""}" style="background:{bg};color:{fg};height:{120+int(t*150)}px">{mk}<em>{lab}</em></div>'
    cards=''.join(f'<div class="cd{" rec" if i==1 else ""}"><div class="cd-t"><span>희귀</span><span>{k}</span></div><div class="cd-i">{svg(ic)}</div><b>{n}</b><p>{d}</p></div>' for i,(ic,n,k,d) in enumerate(CARDS))
    meta=''.join(f'<div><dt>{a}</dt><dd>{b}</dd></div>' for a,b in META)
    return f'''<!doctype html><meta charset="utf-8"><style>{fonts}
:root{{--paper:#EEF0F4;--ink:#14161C;--body:#3A3F4B;--ind:#1C245C;--gold:#E3A72F}}
*{{box-sizing:border-box;margin:0}}body{{background:var(--paper);color:var(--body);font:17px/1.8 'IBM Plex Sans KR';word-break:keep-all}}
.top{{display:flex;justify-content:space-between;padding:22px 56px;font:600 14px/1 'IBM Plex Sans KR';color:var(--ink)}}.top span{{color:#7A808C;font-weight:500}}
.hd{{display:grid;grid-template-columns:1.6fr 1fr;gap:64px;padding:64px 56px 56px;max-width:1440px;margin:0 auto;align-items:end}}
h1{{font:400 80px/1.08 'Black Han Sans';color:var(--ind);letter-spacing:-.01em}}
.sub{{margin-top:26px;font:700 22px/1.4 'IBM Plex Sans KR';color:var(--ink)}}
.lead{{font-size:18px;line-height:1.85;color:var(--body)}}
dl{{margin-top:34px;display:grid;grid-template-columns:1fr 1fr;border-top:2px solid var(--ind)}}
dl div{{padding:16px 16px 18px 0;border-bottom:1px solid #C9CEDA}}dl div:nth-child(even){{padding-left:18px;border-left:1px solid #C9CEDA}}
dt{{font:600 13px/1 'IBM Plex Sans KR';color:#6B7282;margin-bottom:8px}}dd{{margin:0;font:700 16.5px/1.45 'IBM Plex Sans KR';color:var(--ink)}}
.band{{position:relative;display:grid;grid-template-columns:repeat(16,1fr);align-items:end;gap:3px;padding:0 0 0;margin-top:30px}}
.c{{position:relative;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;padding-bottom:14px}}
.c em{{font:600 13px/1 'IBM Plex Sans KR';font-style:normal;opacity:.85}}
.c.on::before{{content:'';position:absolute;top:0;left:0;right:0;height:6px;background:var(--gold)}}
.pk{{position:absolute;bottom:100%;left:0;padding:0 0 12px 8px;white-space:nowrap;color:var(--ind);border-left:2px solid var(--gold);margin-left:-1px}}
.pk b{{display:block;font:700 15px/1.3 'IBM Plex Sans KR'}}.pk span{{font:500 13px/1.3 'IBM Plex Sans KR';color:#6B7282}}
.c.boss em{{font:400 20px/1 'Black Han Sans';opacity:1}}
.choose{{position:absolute;left:56px;top:-250px;display:flex;gap:12px;align-items:flex-end}}
.lbl{{max-width:1440px;margin:0 auto;padding:0 56px;display:flex;justify-content:space-between;align-items:baseline}}
.lbl b{{font:400 30px/1.2 'Black Han Sans';color:var(--ind)}}.lbl span{{font-size:16px;color:var(--body)}}
.pick3{{max-width:1440px;margin:40px auto 0;padding:0 56px;display:grid;grid-template-columns:300px 1fr;gap:56px;align-items:center}}
.pick3 h3{{font:700 20px/1.4 'IBM Plex Sans KR';color:var(--ink)}}.pick3 p{{margin-top:8px;font-size:16px}}
.cds{{display:grid;grid-template-columns:repeat(3,1fr);gap:16px}}
.cd{{background:var(--ind);color:#E9ECFA;padding:20px 20px 24px;border-top:6px solid var(--gold)}}
.cd.rec{{outline:3px solid var(--gold);outline-offset:4px}}
.cd-t{{display:flex;justify-content:space-between;font:600 13px/1 'IBM Plex Sans KR';color:#AEB6E3}}.cd-t span:first-child{{color:var(--gold)}}
.cd-i{{width:44px;height:44px;margin:26px 0 18px;color:#fff}}.cd b{{font:400 26px/1.2 'Black Han Sans';color:#fff}}.cd p{{margin-top:8px;font-size:14.5px;line-height:1.6;color:#C9CEEB}}
.vals{{max-width:1440px;margin:96px auto 80px;padding:0 56px;display:grid;grid-template-columns:repeat(3,1fr);gap:48px}}
.vals div{{border-top:2px solid var(--ind);padding-top:18px}}.vals small{{font:600 13px/1 'IBM Plex Sans KR';color:#6B7282}}.vals h3{{margin:12px 0 10px;font:400 30px/1.2 'Black Han Sans';color:var(--ind)}}.vals p{{font-size:16px}}
</style><div class="top"><b>증강체 기획서 <span>방치형 RPG 전투 시스템 개선</span></b><b>유운식</b></div>
<div class="hd"><div><h1>보기만 하던 자동전투가,<br>지켜보고 싶은 전투로</h1><p class="sub">전투 중에 성장하는 자동전투</p></div><div><p class="lead">{LEAD}</p><dl>{meta}</dl></div></div>
<div class="lbl"><b>한 전투의 흐름</b><span>챕터 시작과 3, 7, 11웨이브를 깬 직후, 모두 4번 증강체를 고른다</span></div>
<div class="band" style="margin-top:80px">{cols}</div>
<div class="pick3"><div><h3>증강체 선택 화면 예시</h3><p>같은 등급 3장 가운데 1장을 고르면 바로 적용된다.</p></div><div class="cds">{cards}</div></div>
<div class="vals">{''.join(f'<div><small>{a}</small><h3>{b}</h3><p>{c}</p></div>' for a,b,c in VALS)}</div>'''

# ---------- B: 전투 보고서 (어두운 표지 + 밝은 본문) ----------
def B():
    cards=''.join(f'<div class="cd{" rec" if i==1 else ""}"><div class="cd-t"><span>희귀</span><span>{k}</span></div><div class="cd-i">{svg(ic)}</div><b>{n}</b><p>{d}</p>{"<i>추천</i>" if i==1 else ""}</div>' for i,(ic,n,k,d) in enumerate(CARDS))
    meta=''.join(f'<div><dt>{a}</dt><dd>{b}</dd></div>' for a,b in META)
    tl=''
    for w in range(16):
        lab='시작' if w==0 else str(w)
        cls='p' if w in PICK else ('b' if w==15 else '')
        top=f'<b>{PICK[w][0]}</b><span>{PICK[w][1]}</span>' if w in PICK else ('<b>보스</b><span>15웨이브</span>' if w==15 else '')
        tl+=f'<div class="w {cls}"><div class="wt">{top}</div><i></i><em>{lab}</em></div>'
    return f'''<!doctype html><meta charset="utf-8"><style>{fonts}
:root{{--sl:#16252B;--sl2:#1E333A;--amb:#F1B443;--ink:#13181B;--paper:#E8EDEC;--body:#3A4548}}
*{{box-sizing:border-box;margin:0}}body{{background:var(--paper);color:var(--body);font:17px/1.8 'Gothic A1';word-break:keep-all}}
.hero{{background:var(--sl);color:#DCE6E8;padding:0 0 64px;background-image:linear-gradient(rgba(255,255,255,.04) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.04) 1px,transparent 1px);background-size:48px 48px}}
.top{{display:flex;justify-content:space-between;padding:22px 56px;font:800 14px/1 'Gothic A1';color:#fff}}.top span{{color:#8FA4A9;font-weight:600}}
.g{{max-width:1328px;margin:0 auto;padding:72px 0 0;display:grid;grid-template-columns:1fr 1fr;gap:64px;align-items:center}}
h1{{font:900 66px/1.14 'Gothic A1';color:#fff;letter-spacing:-.045em}}
.sub{{margin-top:26px;display:inline-block;font:800 19px/1 'Gothic A1';color:var(--sl);background:var(--amb);padding:10px 14px}}
.lead{{margin-top:22px;font-size:17.5px;line-height:1.9;color:#B9C8CC;max-width:560px}}
.ex h3{{font:800 17px/1.3 'Gothic A1';color:#fff}}.ex p{{margin:6px 0 26px;font-size:15px;color:#9FB2B6}}
.cds{{display:grid;grid-template-columns:repeat(3,1fr);gap:14px}}
.cd{{position:relative;background:var(--sl2);border:1px solid #33505A;padding:20px 18px 24px}}
.cd.rec{{border-color:var(--amb);box-shadow:0 0 0 1px var(--amb),0 0 40px rgba(241,180,67,.18)}}
.cd i{{position:absolute;top:-12px;right:14px;font:800 12px/1 'Gothic A1';font-style:normal;background:var(--amb);color:var(--sl);padding:6px 8px}}
.cd-t{{display:flex;justify-content:space-between;font:700 12.5px/1 'Gothic A1';color:#8FA4A9}}.cd-t span:first-child{{color:var(--amb)}}
.cd-i{{width:40px;height:40px;margin:24px 0 18px;color:var(--amb)}}.cd b{{font:900 22px/1.2 'Gothic A1';color:#fff;letter-spacing:-.03em}}.cd p{{margin-top:8px;font-size:14px;line-height:1.6;color:#AFC0C4}}
.meta{{max-width:1328px;margin:64px auto 0;display:grid;grid-template-columns:repeat(4,1fr);border-top:1px solid #3A565F}}
.meta div{{padding:20px 20px 0 0}}.meta div+div{{padding-left:20px;border-left:1px solid #3A565F}}
dt{{font:700 13px/1 'Gothic A1';color:var(--amb);margin-bottom:10px}}dd{{margin:0;font:800 17px/1.5 'Gothic A1';color:#fff}}
.flow{{max-width:1328px;margin:-1px auto 0;background:#fff;padding:44px 48px 40px;position:relative;top:-0px}}
.flow-h{{display:flex;gap:28px;align-items:baseline}}.flow-h b{{font:900 26px/1.2 'Gothic A1';color:var(--ink);letter-spacing:-.03em}}.flow-h span{{font-size:16px}}
.tl{{margin-top:34px;display:grid;grid-template-columns:repeat(16,1fr);position:relative}}
.tl::before{{content:'';position:absolute;left:0;right:0;top:66px;height:2px;background:#CBD5D6}}
.w{{display:flex;flex-direction:column;align-items:center;gap:10px}}.wt{{height:48px;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;text-align:center}}
.wt b{{font:800 14px/1.3 'Gothic A1';color:var(--ink)}}.wt span{{font-size:12.5px;line-height:1.3;color:#6A7A7E}}
.w i{{width:10px;height:10px;background:#CBD5D6;border-radius:50%;position:relative;z-index:1;margin-top:3px}}
.w.p i{{width:18px;height:18px;margin-top:-1px;background:var(--amb);border-radius:2px;transform:rotate(45deg)}}.w.b i{{width:20px;height:20px;margin-top:-2px;background:var(--sl)}}
.w em{{font:600 13px/1 'Gothic A1';font-style:normal;color:#6A7A7E}}
.vals{{max-width:1328px;margin:56px auto 80px;display:grid;grid-template-columns:repeat(3,1fr);gap:20px}}
.vals div{{background:#fff;padding:30px 30px 32px;border-top:4px solid var(--sl)}}.vals small{{font:700 13px/1 'Gothic A1';color:#B07A15}}.vals h3{{margin:12px 0 10px;font:900 24px/1.3 'Gothic A1';color:var(--ink);letter-spacing:-.03em}}.vals p{{font-size:16px}}
</style><div class="hero"><div class="top"><b>증강체 기획서 <span>방치형 RPG 전투 시스템 개선</span></b><b>유운식</b></div>
<div class="g"><div><h1>보기만 하던 자동전투가,<br>지켜보고 싶은 전투로</h1><p class="sub">전투 중에 성장하는 자동전투</p><p class="lead">{LEAD}</p></div>
<div class="ex"><h3>증강체 선택 화면 예시</h3><p>같은 등급 3장 가운데 1장을 고르면 바로 적용된다</p><div class="cds">{cards}</div></div></div>
<dl class="meta">{meta}</dl></div>
<div class="flow"><div class="flow-h"><b>한 전투의 흐름</b><span>챕터 시작과 3, 7, 11웨이브를 깬 직후, 모두 4번 증강체를 고른다</span></div><div class="tl">{tl}</div></div>
<div class="vals">{''.join(f'<div><small>{a}</small><h3>{b}</h3><p>{c}</p></div>' for a,b,c in VALS)}</div>'''

# ---------- C: 기획 스펙 시트 (격자 문서) ----------
def C():
    cards=''.join(f'<div class="cd{" rec" if i==1 else ""}"><div class="cd-t"><span>희귀</span><span>{k}</span></div><div class="cd-i">{svg(ic)}</div><b>{n}</b><p>{d}</p></div>' for i,(ic,n,k,d) in enumerate(CARDS))
    cells=''
    for w in range(16):
        lab='시작' if w==0 else ('보스' if w==15 else str(w))
        top=f'<b>{PICK[w][0]}</b><span>{PICK[w][1]}</span>' if w in PICK else ''
        cells+=f'<div class="w{" p" if w in PICK else ""}{" b" if w==15 else ""}"><div class="wt">{top}</div><em>{lab}</em></div>'
    return f'''<!doctype html><meta charset="utf-8"><style>{fonts}
:root{{--ink:#101114;--blue:#1F3FE0;--pale:#E4E9FF;--bg:#D4D8DE;--body:#2E323A}}
*{{box-sizing:border-box;margin:0}}body{{background:var(--bg);color:var(--body);font:16.5px/1.75 'IBM Plex Sans KR';word-break:keep-all;padding:28px 0 60px}}
.sheet{{max-width:1360px;margin:0 auto;background:#fff;border:2px solid var(--ink)}}
.r{{display:grid;border-bottom:2px solid var(--ink)}}.r:last-child{{border-bottom:0}}.r>*{{padding:22px 28px}}.r>*+*{{border-left:2px solid var(--ink)}}
.r0{{grid-template-columns:1fr auto auto;font:600 14px/1 'IBM Plex Sans KR';color:var(--ink)}}.r0>*{{padding:14px 28px}}.r0 span{{color:#6B707A;font-weight:500}}
.r1{{grid-template-columns:1.2fr 1fr}}
h1{{font:700 64px/1.14 'IBM Plex Sans KR';color:var(--ink);letter-spacing:-.04em}}
.sub{{margin-top:22px;font:700 20px/1.4 'IBM Plex Sans KR';color:var(--blue)}}.lead{{margin-top:12px;font-size:17px;line-height:1.85;max-width:620px}}
.r1>div:first-child{{padding:44px 40px 40px}}
.ex{{background:var(--pale);padding:28px!important}}.ex h3{{font:700 16px/1.3 'IBM Plex Sans KR';color:var(--ink)}}.ex p{{margin:4px 0 22px;font-size:15px}}
.cds{{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}}
.cd{{background:#fff;border:2px solid var(--ink);padding:16px 14px 18px}}.cd.rec{{background:var(--blue);border-color:var(--blue);color:#fff}}
.cd-t{{display:flex;justify-content:space-between;font:600 12.5px/1 'IBM Plex Sans KR';color:#6B707A}}.cd.rec .cd-t{{color:#C9D2FF}}
.cd-i{{width:36px;height:36px;margin:22px 0 16px;color:var(--blue)}}.cd.rec .cd-i{{color:#fff}}.cd b{{font:700 20px/1.2 'IBM Plex Sans KR';color:inherit}}.cd:not(.rec) b{{color:var(--ink)}}.cd p{{margin-top:6px;font-size:13.5px;line-height:1.55}}
.r2{{grid-template-columns:repeat(4,1fr)}}.r2 dt{{font:600 13px/1 'IBM Plex Sans KR';color:#6B707A;margin-bottom:10px}}.r2 dd{{margin:0;font:700 17px/1.5 'IBM Plex Sans KR';color:var(--ink)}}
.r3{{grid-template-columns:260px 1fr}}.r3 h2{{font:700 24px/1.3 'IBM Plex Sans KR';color:var(--ink)}}.r3 .d{{margin-top:8px;font-size:15.5px}}
.tl{{display:grid;grid-template-columns:repeat(16,1fr);padding:0!important}}
.w{{display:flex;flex-direction:column;justify-content:space-between;min-height:150px;border-left:1px solid #D9DCE2;padding:14px 8px 12px}}.w:first-child{{border-left:0}}
.w.p{{background:var(--pale);border-top:6px solid var(--blue);padding-top:8px}}.w.b{{background:var(--ink);color:#fff}}
.wt b{{display:block;font:700 13.5px/1.3 'IBM Plex Sans KR';color:var(--ink)}}.wt span{{font-size:12.5px;color:var(--blue);font-weight:600}}
.w em{{font:600 14px/1 'IBM Plex Sans KR';font-style:normal;color:#6B707A}}.w.b em{{color:#fff;font-weight:700}}
.r4{{grid-template-columns:repeat(3,1fr)}}.r4>div{{padding:26px 28px 30px}}.r4 small{{font:600 13px/1 'IBM Plex Sans KR';color:var(--blue)}}.r4 h3{{margin:10px 0 8px;font:700 23px/1.3 'IBM Plex Sans KR';color:var(--ink);letter-spacing:-.02em}}.r4 p{{font-size:15.5px}}
</style><div class="sheet">
<div class="r r0"><b>증강체 기획서 <span>방치형 RPG 전투 시스템 개선</span></b><span>시스템 기획서</span><b>유운식</b></div>
<div class="r r1"><div><h1>보기만 하던 자동전투가,<br>지켜보고 싶은 전투로</h1><p class="sub">전투 중에 성장하는 자동전투</p><p class="lead">{LEAD}</p></div><div class="ex"><h3>증강체 선택 화면 예시</h3><p>같은 등급 3장 가운데 1장을 고르면 바로 적용된다</p><div class="cds">{cards}</div></div></div>
<dl class="r r2">{''.join(f'<div><dt>{a}</dt><dd>{b}</dd></div>' for a,b in META)}</dl>
<div class="r r3"><div><h2>한 전투의 흐름</h2><p class="d">챕터 시작과 3, 7, 11웨이브를 깬 직후, 모두 4번 증강체를 고른다</p></div><div class="tl">{cells}</div></div>
<div class="r r4">{''.join(f'<div><small>{a}</small><h3>{b}</h3><p>{c}</p></div>' for a,b,c in VALS)}</div>
</div>'''
for n,f in [('A',A),('B',B),('C',C)]:open(f'{n}.html','w',encoding='utf8').write(f())

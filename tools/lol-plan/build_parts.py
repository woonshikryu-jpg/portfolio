"""롤 제안서 PART별 보기 복사본 만들기.

원본 hidden-summoners/original.html 은 건드리지 않고, 그 내용을 잘라 붙여
hidden-summoners/index.html(PART별 보기, 기본 주소)을 만든다. parts.html 은 index.html로 넘겨 주는 옛 주소.
- 스크롤 연출 장면(.scene · .hall · 왼쪽 목차 .rail)은 빼고
- 첫 화면 = 표지 + 한 장 요약 + PART 카드 목록(포트폴리오처럼 펼쳐지는 카드)
- PART를 고르면 그 PART만 보이고(맨 위 그림 띠 + 본문), 끝에 「다음 PART」 카드
원본 마크업은 바이트 그대로 잘라 쓰므로(SVG 속성 대소문자 등 보존) 원본을 고친 뒤
이 스크립트만 다시 돌리면 복사본도 따라온다:  python3 tools/lol-plan/build_parts.py
"""
import pathlib, html, re
from bs4 import BeautifulSoup

ROOT = pathlib.Path(__file__).resolve().parents[2]
SRC = ROOT / 'hidden-summoners' / 'original.html'
OUT = ROOT / 'hidden-summoners' / 'index.html'

src = SRC.read_text(encoding='utf-8')
soup = BeautifulSoup(src, 'html.parser')

# 줄 · 칸 위치 → 문자 위치
line_start = [0]
for i, ch in enumerate(src):
    if ch == '\n':
        line_start.append(i + 1)
def off(tag):
    return line_start[tag.sourceline - 1] + tag.sourcepos

kids = [c for c in soup.body.children if getattr(c, 'name', None)]
starts = [off(k) for k in kids]
body_end = src.rindex('</body>')
def chunk(i):
    end = starts[i + 1] if i + 1 < len(kids) else body_end
    return src[starts[i]:end]

def cls(k):
    return k.get('class', [])

# 자르기: 연출 장면 · 기록관 띠 · 목차는 버리고, 설명 칸(.ex)은 PART 순서대로 묶음
head_end = starts[0]          # <body ...> 바로 뒤까지
keep_top, ex_blocks, tail = [], [], []
for i, k in enumerate(kids):
    c = cls(k)
    if 'scene' in c or 'hall' in c or 'rail' in c:
        continue
    if 'ex' in c:
        ex_blocks.append(chunk(i))
    elif k.name == 'script' or k.get('id') == 'ctModal' or 'finale' in c:
        tail.append(chunk(i))
    else:
        keep_top.append(chunk(i))   # credit · svg 필터

# 설명 칸: [요약, P1 문제, P2 핵심 콘셉트, P3 학회 리그, P4 광장 모드, P5 광장 놀이, P6, P7]  (v145부터 8칸)
assert len(ex_blocks) == 8, len(ex_blocks)
summary = ex_blocks[0]
parts_body = ex_blocks[1:8]


# ── 섹션 목차: 각 PART 본문에서 항목(.hk) · 소항목(h3.sub · h3.cs-sub · 이야기 칸 h3 · 따로 선 h2)을 찾아 id를 붙임
def _txt(t):
    t = BeautifulSoup(str(t), 'html.parser')
    for x in t.select('.bdg'): x.decompose()
    for br in t.find_all('br'): br.replace_with(' ')
    return re.sub(r'\s+', ' ', t.get_text()).strip()

def index_part(pn, body):
    bs = BeautifulSoup(body, 'html.parser')
    ls = [0]
    for i, ch in enumerate(body):
        if ch == '\n': ls.append(i + 1)
    def o(tag): return ls[tag.sourceline - 1] + tag.sourcepos
    # 항목이 3개 이하인 PART는 목록이 비어 보이지 않게, 각 섹션 안의 요점 카드 · 단계 이름도 소항목으로 씀
    small = body.count('class="hk"') <= 3
    def point(t):
        if not small or t.find_parent(class_='acc-inner'): return False
        c = t.get('class') or []; pc = (t.parent.get('class') or []) if t.parent is not None else []
        if t.name == 'b' and ('cs-fact' in pc and t.find_previous_sibling('b') is None):
            # 「지금」(현재 롤의 모습) 카드는 목차에 넣지 않음: 목차는 이 기획이 더하는 것만
            k = t.find_previous_sibling(class_='k')
            return not (k and k.get_text(strip=True) in ('지금', '현재'))
        if t.name == 'b' and ('fl-h' in c or 'vs-h' in c): return True
        if t.name == 'span' and 'sk' in c and 'step' in pc and not t.find_parent(class_='wtxt'): return True
        if t.name == 'h4' and 'pr-h' in c: return True
        if t.name == 'h3' and 'card' in pc: return True
        return False
    def want(t):
        c = t.get('class') or []
        if t.name == 'div' and 'hk' in c: return True
        if point(t): return True
        if t.parent is not None and 'acc-inner' in (t.parent.get('class') or []): return False
        if t.name == 'h3' and ('sub' in c or 'cs-sub' in c): return True
        if t.name in ('h2', 'h3') and t.find_parent(class_='wtxt'): return True
        if t.name == 'h2': return True
        return False
    items, ins, last = [], [], None
    for t in bs.find_all(want):
        if 'hk' in (t.get('class') or []):
            hn = t.find(class_='hn'); no = hn.get_text(strip=True) if hn else ''
            nm = _txt(t); nm = nm[len(no):].strip() if nm.startswith(no) else nm
            sid = f'p{pn}-s{len(items)+1}'
            items.append({'id': sid, 'no': no, 'name': nm, 'title': '', 'subs': []})
            ins.append((o(t), t.name, sid)); last = t; continue
        if not items: continue
        cur = items[-1]
        if t.name == 'h2' and not cur['title'] and t.find_previous(lambda x: x.name in ('div','h2','h3') and x is not t and want(x)) is last:
            cur['title'] = _txt(t); continue
        if len(cur['subs']) >= 6: continue
        if t.name == 'h4' and t.small:      # 「한 판, 약 3분 <small>…</small>」 → 앞 제목만
            nm = re.sub(r'\s+', ' ', ''.join(x for x in t.strings if x.parent is t)).strip()
        else:
            nm = _txt(t)
        nm = re.sub(r'^[①-⑳]\s*', '', nm); nm = re.sub(r'\s+[—-]\s+[A-Z]$', '', nm).strip('“”" ')
        if not nm: continue
        sid = t.get('id') or f"{cur['id']}-{len(cur['subs'])+1}"
        cur['subs'].append({'id': sid, 'name': nm})
        if not t.get('id'): ins.append((o(t), t.name, sid))
    for pos, name, sid in sorted(ins, reverse=True):
        at = pos + 1 + len(name)
        body = body[:at] + f' id="{sid}"' + body[at:]
    return body, items

TOC = []
for _i in range(len(parts_body)):
    parts_body[_i], _it = index_part(_i + 1, parts_body[_i])
    TOC.append(_it)

IMG = '../assets/img/lol/'
PARTS = [
    # (번호, 탭 이름 = 기획 용어, 그림 띠 소제목, 한 줄 문구, 그림)  v145 사용자 결정
    ('01', '문제 정의',      '쏟는 건 크고, 돌아오는 건 적다',   '30분을 쏟아도, 돌아오는 건 점수 하나.', 'd1-hq.jpg'),
    ('02', '핵심 콘셉트',    '노력한 만큼 돌려받는 학회, 쉬어 가는 광장', '지쳐도 쉴 곳, 져도 남는 것',            'ionia-rest.jpg'),
    ('03', '보상 체계 확장', '학회 리그',                        '쏟은 만큼, 학회에 남는다',              'demacia-hq.jpg'),
    ('04', '신규 모드 설계', '광장 모드',                        '한 판과 한 판 사이에 들르는 광장',                 'harbor-hq.jpg'),
    ('05', '콘텐츠 설계',    '광장 놀이',                        '1:1 결투장, 포로 경주',                 'd4-snowdown.jpg'),
    ('06', '단계별 확장 계획', 'LoL 안에서 증명하고, MMO로',      '작게 시작해, 증명하며 넓힌다',          'd5-hq.jpg'),
    ('07', '결론',       '경쟁만 있던 LoL에, 쉬어 갈 광장을 더한다', '새로운 안식처',                'ionia-hq.jpg'),
]
e = html.escape

CSS = '''
<style id="parts-css">
.bk-btn{position:fixed;left:50%;bottom:22px;transform:translateX(-50%);z-index:60;display:inline-flex;align-items:center;gap:10px;max-width:min(560px,calc(100vw - 150px));cursor:pointer;border:0;border-radius:999px;background:#111418;color:#fff;padding:12px 20px 12px 18px;font:700 14px/1 'Pretendard Variable',Pretendard,'Noto Sans KR',sans-serif;box-shadow:0 0 0 1px rgba(255,255,255,.22),0 10px 30px rgba(17,19,24,.3)}
.bk-btn[hidden]{display:none}
.bk-btn b{flex:none;font-weight:800}
.bk-btn span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:#C9CDD6;font-weight:600}
.bk-btn:hover{background:#000}
@media(max-width:860px){.bk-btn{left:14px;transform:none;bottom:18px;max-width:calc(100vw - 110px);font-size:13px;padding:11px 16px}}
@media print{.bk-btn{display:none!important}}
.bk-btn{left:auto!important;right:0!important;top:50%!important;bottom:auto!important;transform:translateY(-50%)!important;flex-direction:column;align-items:flex-start!important;gap:5px!important;max-width:210px!important;padding:12px 14px 12px 16px!important;border-radius:12px 0 0 12px!important;font-size:13px!important;animation:none!important;text-align:left}
.bk-btn span{max-width:180px;font-size:12px}
@media(max-width:860px){.bk-btn{top:auto!important;bottom:84px!important;transform:none!important;max-width:170px!important;padding:10px 12px!important}.bk-btn span{max-width:146px}}



/* ── PART별 보기(복사본) ── */
.credit{top:auto!important;bottom:14px}
.finale.fn-foot{position:relative!important;height:auto!important;padding:30px 20px!important;flex-direction:column;gap:12px}
/* 맨 아래 연락처 버튼은 숨김(연락처는 위쪽 바에 있음) */
.fn-foot .fn-ct{display:none!important}
.pt-bar{position:sticky;top:0;z-index:70;background:rgba(255,252,245,.96);backdrop-filter:blur(8px);border-bottom:1px solid #E6DAC0}
.pt-bar .in{max-width:1320px;margin:0 auto;height:58px;padding:0 20px;display:flex;align-items:center;gap:14px}
.pt-home{border:0;background:none;cursor:pointer;font:800 16px/1 'Hahmlet',serif;color:#2A2118;white-space:nowrap;padding:6px 4px}
.pt-tabs{display:flex;gap:6px;margin:0 auto;overflow-x:auto;scrollbar-width:none;padding:2px}
.pt-tabs::-webkit-scrollbar{display:none}
.pt-tabs button{border:1px solid #E3D3AE;background:#fff;cursor:pointer;height:34px;padding:0 13px;border-radius:9px;display:inline-flex;align-items:center;font:600 14px/1 'Pretendard Variable',Pretendard,'Noto Sans KR',sans-serif;color:#5A4A34;white-space:nowrap;box-shadow:0 1px 2px rgba(90,60,20,.06);transition:background .15s,border-color .15s,color .15s}
.pt-tabs button b{font-weight:700;color:#B08A3C;margin-right:5px}
.pt-tabs button:hover{background:#F8F0DE;border-color:#B08A3C;color:#2A2118}
.pt-tabs button.on{background:#2A2118;border-color:#2A2118;color:#fff}
.pt-tabs button.on b{color:#F2CF84}
.pt-side{display:flex;gap:8px;align-items:center}
.pt-side a,.pt-side button,.pt-side .rail-ct{all:unset;box-sizing:border-box;display:inline-flex;align-items:center;justify-content:center;height:34px;width:96px;padding:0 12px;margin:0;font:600 13px/1 'Pretendard Variable',Pretendard,'Noto Sans KR',sans-serif;color:#5A4A34;border:1px solid #E3D3AE;background:#fff;border-radius:999px;cursor:pointer;white-space:nowrap;text-decoration:none;box-shadow:0 1px 2px rgba(90,60,20,.06)}
.pt-side a:hover,.pt-side button:hover,.pt-side .rail-ct:hover{border-color:#B08A3C;color:#2A2118}
.pv{display:none}
.pv.on{display:block}
/* 표지 */
.pt-cover{position:relative;z-index:1;height:min(62vh,560px);min-height:380px;overflow:hidden;display:grid;place-items:center;text-align:center;color:#FFF6DE}
.pt-cover img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.pt-cover::after{content:"";position:absolute;inset:0;background:radial-gradient(ellipse at center,rgba(25,18,8,.5),rgba(25,18,8,.15) 70%)}
.pt-cover .t{position:relative;z-index:1}
.pt-cover .en{font:900 clamp(16px,2vw,22px)/1 'Cinzel',serif;letter-spacing:.3em;color:#F2CF84}
.pt-cover h1{font:800 clamp(40px,6vw,76px)/1.15 'Hahmlet',serif;margin:14px 0 10px;text-shadow:0 2px 18px rgba(0,0,0,.45)}
.pt-cover p{font:700 clamp(15px,1.6vw,19px)/1.5 'Hahmlet',serif;color:#F4E4BE}
.pt-cover small{display:block;margin-top:8px;font:500 14px/1 'Pretendard Variable',Pretendard,sans-serif;color:#EAD7AC}
/* PART 카드 목록 */
.pt-list{position:relative;z-index:1;background:#FBF7EE;padding:64px 0 72px}
.pt-list .wrap{max-width:1240px;margin:0 auto;padding:0 24px}
.pt-list h2{font:800 26px/1.3 'Hahmlet',serif;color:#2A2118;margin:0 0 6px}
.pt-list .lead{font-size:15px;color:#6A5A44;margin:0 0 26px}
.rail2{display:flex;gap:12px;height:min(52vh,430px);min-height:320px}
.pc{position:relative;flex:0 0 86px;border-radius:14px;overflow:hidden;cursor:pointer;background:#E9DFC9;transition:flex .45s ease,box-shadow .3s;color:#fff;text-decoration:none}
.pc img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transition:filter .3s}
.pc:not(.on) img{filter:saturate(.7) brightness(.8)}
.pc.on{flex:1 1 auto;box-shadow:0 0 0 2px #B08A3C,0 14px 30px rgba(90,60,20,.25)}
.pc .vn{position:absolute;z-index:2;left:0;right:0;top:18px;text-align:center;font:900 18px/1 'Cinzel',serif;letter-spacing:.06em;color:#FFFFFF;text-shadow:0 1px 2px rgba(0,0,0,.7),0 1px 8px rgba(0,0,0,.6);transition:opacity .2s,font-size .35s ease,top .35s ease}
.pc::after{content:'';position:absolute;left:0;right:0;top:0;height:42%;background:linear-gradient(180deg,rgba(30,20,8,.65),rgba(30,20,8,0));opacity:0;transition:opacity .35s;pointer-events:none;z-index:1}
.pc.on::after{opacity:1}
.pc.on .vn{left:32px;right:auto;top:26px;text-align:left;font-size:38px;letter-spacing:.04em;color:#FFFFFF;text-shadow:0 1px 2px rgba(0,0,0,.7),0 2px 14px rgba(0,0,0,.6)}
.pc.on .vn::before{content:'PART';display:block;font:700 14px/1 'Cinzel',serif;letter-spacing:.24em;margin-bottom:6px;color:#FFFFFF;opacity:.9}
.pc .vt{position:absolute;left:50%;bottom:20px;transform:translateX(-50%);writing-mode:vertical-rl;font:700 15px/1 'Pretendard Variable',Pretendard,'Noto Sans KR',sans-serif;letter-spacing:.08em;text-shadow:0 1px 6px rgba(0,0,0,.65);white-space:nowrap;transition:opacity .2s}
.pc.on .vt{opacity:0}
.pc .cap{position:absolute;z-index:2;left:0;right:0;bottom:0;padding:80px 32px 28px;background:linear-gradient(180deg,rgba(30,20,8,0),rgba(30,20,8,.62) 50%,rgba(30,20,8,.82));opacity:0;transform:translateY(10px);transition:opacity .35s .1s,transform .35s .1s;pointer-events:none}
.pc.on .cap{opacity:1;transform:none}
.pc .cap .k{display:inline-block;font:800 15px/1 'Pretendard Variable',Pretendard,sans-serif;color:#2A1A08;background:#F2C861;border-radius:6px;padding:7px 11px;letter-spacing:.05em;box-shadow:0 2px 8px rgba(0,0,0,.3)}
.pc .cap h3{font:800 clamp(24px,2.8vw,36px)/1.25 'Hahmlet',serif;margin:6px 0 6px;color:#FFF6DE}
.pc .cap p{font:500 15px/1.5 'Pretendard Variable',Pretendard,sans-serif;color:#F4E8CC;margin:0}
.pc .cap{padding-right:32px;z-index:3}
.pc .vgo{position:absolute;z-index:2;top:0;right:0;bottom:0;width:30%;display:flex;flex-direction:row;align-items:center;justify-content:flex-end;padding-right:36px;gap:14px;background:linear-gradient(90deg,rgba(30,20,8,0),rgba(30,20,8,.5) 45%,rgba(30,20,8,.62));color:#FFF6DE;opacity:0;transition:opacity .35s .1s,background .25s;pointer-events:none}
.pc.on .vgo{opacity:1;pointer-events:auto}
.pc .vgo i{order:2;position:relative;display:block;width:44px;height:2px;background:#FFF6DE;font-size:0;box-shadow:0 1px 4px rgba(0,0,0,.5);transition:width .25s ease}
.pc .vgo i::after{content:'';position:absolute;right:0;top:50%;width:11px;height:11px;border-top:2px solid #FFF6DE;border-right:2px solid #FFF6DE;transform:translateY(-50%) rotate(45deg)}
.pc .vgo b{order:1;white-space:nowrap;font:800 20px/1 'Pretendard Variable',Pretendard,sans-serif;letter-spacing:.04em;text-shadow:0 1px 8px rgba(0,0,0,.65)}
.pc.on .vgo:hover{background:linear-gradient(90deg,rgba(30,20,8,0),rgba(30,20,8,.62) 40%,rgba(30,20,8,.75))}
.pc.on .vgo:hover i{width:58px}
.rail2 .pc .cap .go{display:none}
.pc .cap .go{display:inline-block;margin-top:12px;font:700 14px/1 'Pretendard Variable',Pretendard,sans-serif;border:1px solid rgba(255,240,200,.75);border-radius:999px;padding:8px 14px;color:#FFF6DE}
.pt-help{margin:14px 2px 0;font-size:13px;color:#8A7A60}
/* PART 머리 띠 */
.pt-head{position:relative;z-index:1;height:min(40vh,360px);min-height:240px;overflow:hidden;display:flex;align-items:flex-end;color:#FFF6DE}
.pt-head img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.pt-head::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(25,18,8,.05),rgba(25,18,8,.62))}
.pt-head .t{position:relative;z-index:1;max-width:1240px;width:100%;margin:0 auto;padding:0 32px 34px}
.pt-head .k{font:900 14px/1 'Cinzel','Hahmlet',serif;letter-spacing:.16em;color:#F2CF84}
.pt-head h1{font:800 clamp(28px,3.6vw,46px)/1.25 'Hahmlet',serif;margin:10px 0 6px;text-shadow:0 2px 14px rgba(0,0,0,.45)}
.pt-head p{font:700 16px/1.5 'Hahmlet',serif;color:#F4E4BE}
/* PART 끝: 다음 PART */
.pt-next{position:relative;z-index:1;background:#FBF7EE;padding:56px 0 64px}
.pt-next .wrap{max-width:1240px;margin:0 auto;padding:0 24px}
.pt-next .lab{font:700 14px/1 'Pretendard Variable',Pretendard,sans-serif;color:#8A7A60;margin:0 0 14px}
.nx{position:relative;display:block;height:220px;border-radius:16px;overflow:hidden;cursor:pointer;color:#FFF6DE;text-decoration:none;box-shadow:0 10px 26px rgba(90,60,20,.18);transition:transform .25s,box-shadow .25s}
.nx:hover{transform:translateY(-3px);box-shadow:0 0 0 2px #B08A3C,0 16px 34px rgba(90,60,20,.25)}
.nx img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.nx::after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,rgba(25,18,8,.75),rgba(25,18,8,.25) 70%)}
.nx .t{position:absolute;left:36px;top:50%;transform:translateY(-50%);z-index:1}
.nx .k{font:900 13px/1 'Cinzel','Hahmlet',serif;letter-spacing:.14em;color:#F2CF84}
.nx h3{font:800 clamp(22px,2.6vw,32px)/1.3 'Hahmlet',serif;margin:8px 0 4px}
.nx p{font:500 15px/1.5 'Pretendard Variable',Pretendard,sans-serif;color:#F4E8CC;margin:0}
.nx .go{display:inline-block;margin-top:14px;font:700 14px/1 'Pretendard Variable',Pretendard,sans-serif;border:1px solid rgba(255,240,200,.75);border-radius:999px;padding:8px 14px}
.pt-next .sub{display:flex;gap:10px;margin-top:16px;flex-wrap:wrap}
.pt-next .sub button,.pt-next .sub a{font:500 14px/1 'Pretendard Variable',Pretendard,sans-serif;color:#6A5A44;border:1px solid #E3D3AE;background:#fff;border-radius:999px;padding:10px 16px;cursor:pointer}
.pt-next .sub button:hover,.pt-next .sub a:hover{border-color:#B08A3C;color:#2A2118}
/* v145: 탭 이름이 길어져(보상 체계 확장 등) 한 줄에 다 들어가게 좁힘 */
.pt-bar .in{max-width:1480px;gap:10px}
.pt-tabs{gap:4px}
.pt-tabs button{padding:0 10px;font-size:13.5px}
.pt-tabs button b{margin-right:4px}
.pt-tabs button .cv{margin-left:5px}
.pt-side a,.pt-side button,.pt-side .rail-ct{width:84px!important;padding:0 8px!important}
@media (max-width:1440px){
  .pt-home{font-size:14px}
  .pt-tabs button{padding:0 8px;font-size:13px}
  .pt-tabs button .cv{display:none}
  .pt-side a,.pt-side button,.pt-side .rail-ct{width:76px!important;font-size:12.5px!important}
}
@media (max-width:860px){
  .pt-bar .in{height:auto;flex-wrap:wrap;padding:8px 12px;gap:6px}
  .pt-tabs{order:3;width:100%;margin:0}
  .rail2{flex-direction:column;height:auto}
  .pc{flex:0 0 64px}.pc.on{flex:0 0 280px}
  .pc .vt{writing-mode:horizontal-tb;left:auto;right:18px;bottom:50%;transform:translateY(50%)}
  .pc .vn{top:50%;left:18px;right:auto;transform:translateY(-50%)}
  .pc.on .vn{top:20px;left:22px;transform:none;font-size:30px}
  .pc .cap{padding-right:32px}.pc .vgo{display:none}.rail2 .pc .cap .go{display:inline-block}
  .nx .t{left:22px;right:22px}
}
/* 흐린 배경 그림이 자기 칸 밖(PART 목록 위)으로 삐져나오지 않게: 감싼 칸 안에서만 따라옴 */
.ex-bgw{position:absolute;inset:0;z-index:-1;overflow:clip;pointer-events:none}
.ex-bgw .ex-bg{margin-bottom:0;z-index:auto}
/* ── 상단 PART 탭 드롭다운(섹션 바로 가기) ── */
.pt-bar{position:sticky}
.pt-tabs button[aria-expanded="true"]:not(.on){background:#F8F0DE;border-color:#B08A3C;color:#2A2118}
.pt-tabs button .cv{display:inline-block;width:6px;height:6px;margin-left:7px;border-right:1.6px solid currentColor;border-bottom:1.6px solid currentColor;transform:translateY(-2px) rotate(45deg);opacity:.55;transition:transform .2s}
.pt-tabs button[aria-expanded="true"] .cv{transform:translateY(1px) rotate(-135deg)}
.mg-wrap{position:absolute;left:0;right:0;top:100%;pointer-events:none;padding-top:8px}
.mg{display:none;pointer-events:auto;width:min(980px,calc(100vw - 40px));margin:0 auto;background:#FFFCF5;border:1px solid #E3D3AE;border-radius:16px;box-shadow:0 18px 44px rgba(60,40,10,.18),0 2px 6px rgba(60,40,10,.06);overflow:hidden;grid-template-columns:260px 1fr;opacity:0;transform:translateY(-6px);transition:opacity .18s,transform .18s}
.mg.on{display:grid}
.mg.show{opacity:1;transform:none}
.mg-hero{position:relative;display:flex;flex-direction:column;justify-content:flex-end;padding:22px 22px 20px;min-height:230px;color:#FFF6DE;text-decoration:none;overflow:hidden}
.mg-hero img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transition:transform .5s}
.mg-hero::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(25,18,8,.1),rgba(25,18,8,.78))}
.mg-hero>*:not(img){position:relative;z-index:1}
.mg-hero:hover img{transform:scale(1.04)}
.mg-hero .k{font:900 12px/1 'Cinzel','Hahmlet',serif;letter-spacing:.16em;color:#F2CF84}
.mg-hero b{font:800 22px/1.3 'Hahmlet',serif;margin:8px 0 4px}
.mg-hero small{font:500 13px/1.5 'Pretendard Variable',Pretendard,sans-serif;color:#F4E8CC}
.mg-hero em{font-style:normal;margin-top:14px;align-self:flex-start;font:700 13px/1 'Pretendard Variable',Pretendard,sans-serif;border:1px solid rgba(255,240,200,.75);border-radius:999px;padding:7px 12px}
.mg-list{list-style:none;margin:0;padding:14px;display:grid;grid-template-columns:1fr 1fr;gap:4px 8px;align-content:start;max-height:min(60vh,520px);overflow:auto}
.mg-list.one{grid-template-columns:1fr}
.mg-list>li{min-width:0}
.mg-it{display:grid;grid-template-columns:auto 1fr;gap:2px 12px;padding:12px 14px;border-radius:12px;text-decoration:none;color:#2A2118;transition:background .15s}
.mg-it:hover,.mg-it:focus-visible{background:#F6ECD6;outline:none}
.mg-it .no{grid-row:span 2;align-self:start;min-width:40px;text-align:center;font:800 13px/1 'Pretendard Variable',Pretendard,sans-serif;color:#7A5A20;background:#F2E3BD;border-radius:7px;padding:6px 7px}
.mg-it .nm{font:800 16px/1.35 'Pretendard Variable',Pretendard,'Noto Sans KR',sans-serif}
.mg-it .ds{font:500 13px/1.45 'Pretendard Variable',Pretendard,sans-serif;color:#7A6A52}
.mg-sub{display:flex;flex-direction:column;margin:0 0 6px 66px;border-left:1px solid #E6DAC0}
.mg-sub a{font:500 13.5px/1.4 'Pretendard Variable',Pretendard,sans-serif;color:#5A4A34;text-decoration:none;padding:5px 12px;border-radius:0 8px 8px 0;margin-left:-1px;border-left:2px solid transparent}
.mg-sub a:hover,.mg-sub a:focus-visible{color:#2A2118;background:#F6ECD6;border-left-color:#B08A3C;outline:none}
/* ── 왼쪽 섹션 목차 ── */
.toc{position:fixed;z-index:40;left:max(16px,calc((100vw - 1120px)/2 - 212px));top:96px;width:186px;max-height:calc(100vh - 130px);overflow:auto;scrollbar-width:thin;display:none;padding:16px 14px 14px;background:rgba(255,252,245,.86);backdrop-filter:blur(8px);border:1px solid #E6DAC0;border-radius:14px;box-shadow:0 8px 24px rgba(60,40,10,.08);opacity:0;transform:translateX(-8px);transition:opacity .3s,transform .3s}
.toc.on{display:block}
.toc.show{opacity:1;transform:none}
.toc:not(.show){pointer-events:none}
.toc-pt{display:block;text-decoration:none;color:#2A2118;padding:0 4px 12px;margin-bottom:8px;border-bottom:1px solid #EADFC6}
.toc-pt .k{display:block;font:900 11px/1 'Cinzel','Hahmlet',serif;letter-spacing:.16em;color:#B08A3C}
.toc-pt b{display:block;font:800 17px/1.3 'Hahmlet',serif;margin-top:6px}
.toc ol{list-style:none;margin:0;padding:0;position:relative}
.toc ol::before{content:"";position:absolute;left:5px;top:8px;bottom:8px;width:1px;background:#E6DAC0}
.toc li{position:relative}
.toc .ti{position:relative;display:block;padding:7px 6px 7px 20px;border-radius:8px;text-decoration:none;color:#6A5A44;font:600 14px/1.4 'Pretendard Variable',Pretendard,'Noto Sans KR',sans-serif;transition:color .15s,background .15s}
.toc .ti::before{content:"";position:absolute;left:1px;top:13px;width:9px;height:9px;border-radius:50%;background:#FBF7EE;border:1.5px solid #CDBB93;box-sizing:border-box;transition:background .2s,border-color .2s,transform .2s}
.toc .ti .no{display:block;font:800 12px/1 'Pretendard Variable',Pretendard,sans-serif;color:#B08A3C;margin-bottom:3px}
.toc .ti:hover{color:#2A2118;background:#F6ECD6}
.toc li.on>.ti{color:#2A2118;font-weight:800}
.toc li.on>.ti::before{background:#B08A3C;border-color:#B08A3C;transform:scale(1.15)}
.toc .ts{display:none;padding:0 0 4px 20px}
.toc li.on>.ts{display:block}
.toc .ts a{display:block;padding:4px 6px;font:500 12.5px/1.4 'Pretendard Variable',Pretendard,sans-serif;color:#8A7A60;text-decoration:none;border-radius:6px}
.toc .ts a:hover{color:#2A2118;background:#F6ECD6}
.toc .ts a.on{color:#7A5A20;font-weight:700}
.toc-nav{display:flex;gap:6px;margin-top:12px;padding-top:12px;border-top:1px solid #EADFC6}
.toc-nav a{flex:1;text-align:center;font:600 12px/1 'Pretendard Variable',Pretendard,sans-serif;color:#6A5A44;text-decoration:none;border:1px solid #E3D3AE;background:#fff;border-radius:999px;padding:8px 4px}
.toc-nav a:hover{border-color:#B08A3C;color:#2A2118}
.toc-nav a.dis{visibility:hidden}
.toc-top{display:none}
/* 좁은 화면: 왼쪽에 「목차」 손잡이, 누르면 서랍처럼 열림 */
.toc-tab{position:fixed;z-index:41;left:0;top:50%;transform:translateY(-50%);display:none;writing-mode:vertical-rl;font:700 13px/1 'Pretendard Variable',Pretendard,sans-serif;letter-spacing:.2em;color:#FFF6DE;background:#2A2118;border:0;border-radius:0 10px 10px 0;padding:14px 9px;cursor:pointer;box-shadow:0 6px 18px rgba(0,0,0,.2)}
.toc-dim{position:fixed;inset:0;z-index:39;background:rgba(30,20,8,.25);display:none}
@media (max-width:1499px){
  .toc{left:0;top:58px;max-height:calc(100vh - 58px);height:calc(100vh - 58px);width:260px;border-radius:0 14px 14px 0;border-left:0;transform:translateX(-105%);opacity:1;background:#FFFCF5;padding:20px 16px}
  .toc.show{transform:translateX(-105%)}
  body.toc-open .toc{transform:none}
  body.toc-open .toc-dim{display:block}
  .toc-tab.on{display:block}
  body.toc-open .toc-tab{display:none}
  .toc:not(.show){pointer-events:auto}
  .toc-top{display:block;position:absolute;right:10px;top:10px;border:0;background:none;font-size:22px;line-height:1;color:#8A7A60;cursor:pointer}
}
@media (max-width:860px){
  .mg-wrap{display:none}
  .pt-tabs button .cv{display:none}
  .toc{top:0;height:100vh;max-height:100vh;z-index:80}
  .toc-dim{z-index:79}
}
[id^="p1-s"],[id^="p2-s"],[id^="p3-s"],[id^="p4-s"],[id^="p5-s"],[id^="p6-s"],[id^="p7-s"]{scroll-margin-top:90px}
/* ── v168 위 메뉴, 왼쪽 목차도 본문과 같은 테마(흰 판, 회색 테두리, 프리텐다드, 짙은 남색 강조) ── */
body{background:#EEF0F3}
.pt-bar{background:rgba(255,255,255,.92);border-bottom-color:#E6E8EB}
.pt-home{font-family:'Pretendard Variable',Pretendard,'Noto Sans KR',sans-serif;color:#111418}
.pt-tabs button{border-color:#E6E8EB;color:#3A424C;box-shadow:none}
.pt-tabs button b{color:#8A929E}
.pt-tabs button:hover,.pt-tabs button[aria-expanded="true"]:not(.on){background:#F4F5F7;border-color:#C9CED6;color:#111418}
.pt-tabs button.on{background:#111418;border-color:#111418;color:#fff}
.pt-tabs button.on b{color:#AEB6C2}
.pt-side a,.pt-side button,.pt-side .rail-ct{border-color:#E6E8EB!important;color:#3A424C!important}
.pt-side a:hover,.pt-side button:hover,.pt-side .rail-ct:hover{border-color:#C9CED6!important;color:#111418!important}
.mg{background:#fff;border-color:#E6E8EB;box-shadow:0 18px 44px rgba(17,20,24,.14),0 2px 6px rgba(17,20,24,.05)}
.mg-it{color:#111418}
.mg-it:hover,.mg-it:focus-visible{background:#F4F5F7}
.mg-it .no{color:#3A424C;background:#EEF1F5}
.mg-it .ds{color:#5B6470}
.mg-sub{border-left-color:#E6E8EB}
.mg-sub a{color:#3A424C}
.mg-sub a:hover,.mg-sub a:focus-visible{color:#111418;background:#F4F5F7;border-left-color:#111418}
.pt-list{background:#EEF0F3}
.pt-list h2{font-family:'Pretendard Variable',Pretendard,'Noto Sans KR',sans-serif;color:#111418}
.pt-list .lead{color:#5B6470}
.toc{background:rgba(255,255,255,.92);border-color:#E6E8EB;box-shadow:0 8px 24px rgba(17,20,24,.08)}
.toc-pt{color:#111418;border-bottom-color:#E6E8EB}
.toc-pt .k{font-family:'Pretendard Variable',Pretendard,sans-serif;font-weight:800;letter-spacing:.12em;color:#8A929E}
.toc-pt b{font-family:'Pretendard Variable',Pretendard,'Noto Sans KR',sans-serif}
.toc ol::before{background:#E6E8EB}
.toc .ti{color:#5B6470}
.toc .ti::before{background:#fff;border-color:#C9CED6}
.toc .ti .no{color:#8A929E}
.toc .ti:hover,.toc .ts a:hover{color:#111418;background:#F4F5F7}
.toc li.on>.ti{color:#111418}
.toc li.on>.ti::before{background:#111418;border-color:#111418}
.toc .ts a{color:#7A828E}
.toc .ts a.on{color:#111418}
.toc-nav{border-top-color:#E6E8EB}
.toc-nav a{color:#3A424C;border-color:#E6E8EB}
.toc-nav a:hover{border-color:#C9CED6;color:#111418}
.toc-tab{background:#111418;color:#fff}
.toc-dim{background:rgba(17,20,24,.25)}
.toc-top{color:#8A929E}
@media (max-width:1499px){.toc{background:#fff}}
/* v172 넓은 화면: 목차를 본문에서 떼어 화면 왼쪽 끝으로 */
@media (min-width:1500px){.toc{left:12px;width:170px}}
@media (min-width:1700px){.toc{left:24px;width:186px}}
</style>
'''

def tabs():
    return ''.join(f'<button type="button" data-p="{n}" aria-haspopup="true" aria-expanded="false"><b>{n}</b>{e(name)}<i class="cv" aria-hidden="true"></i></button>' for n, name, *_ in PARTS)

def card(i):
    n, name, title, sub, img = PARTS[i]
    on = ' on' if i == 0 else ''
    return (f'<a class="pc{on}" href="#p{int(n)}" data-p="{n}">'
            f'<img src="{IMG}{img}" alt="" loading="lazy">'
            f'<span class="vn">{n}</span><span class="vt">{e(name)}</span>'
            f'<div class="cap"><p class="k">{e(name)}</p><h3>{e(title)}</h3><p>{e(sub)}</p><span class="go">PART 보기 →</span></div>'
            f'<span class="vgo" aria-hidden="true"><i>→</i><b>PART 보기</b></span></a>')

def head(i):
    n, name, title, sub, img = PARTS[i]
    return (f'<header class="pt-head"><img src="{IMG}{img}" alt=""><div class="t">'
            f'<p class="k">PART {n}. {e(name)}</p><h1>{e(title)}</h1><p>{e(sub)}</p></div></header>')

def nextbox(i):
    if i + 1 < len(PARTS):
        n, name, title, sub, img = PARTS[i + 1]
        big = (f'<p class="lab">다음 PART</p><a class="nx" href="#p{int(n)}" data-p="{n}">'
               f'<img src="{IMG}{img}" alt="" loading="lazy"><div class="t"><p class="k">PART {n}. {e(name)}</p>'
               f'<h3>{e(title)}</h3><p>{e(sub)}</p><span class="go">다음 PART 보기 →</span></div></a>')
        sub_btn = '<div class="sub"><button type="button" data-p="home" data-to="list">PART 목록으로</button></div>'
    else:
        big = (f'<p class="lab">끝까지 읽어 주셔서 감사합니다</p><a class="nx" href="#" data-p="home">'
               f'<img src="{IMG}cover-hq.jpg" alt="" loading="lazy"><div class="t"><p class="k">HIDDEN SUMMONERS</p>'
               f'<h3>숨어 사는 소환사들</h3><p>처음 화면과 PART 목록으로 돌아갑니다.</p><span class="go">처음으로 →</span></div></a>')
        sub_btn = ('<div class="sub"><a href="poro-race/">포로 경주 상세 기획서</a><a href="poro-race/play.html">▶ 포로 경주 프로토타입</a>'
                   '<a href="../#works">포트폴리오로 돌아가기</a></div>')
    return f'<section class="pt-next"><div class="wrap">{big}{sub_btn}</div></section>'

def _label(i, it):
    name = it['name']; title = it['title']
    same = sum(1 for x in TOC[i] if x['name'] == name) > 1
    if (name == PARTS[i][1] or same) and title:   # 「5-1 광장 놀이」「5-2 광장 놀이」처럼 겹치면 아래 제목을 이름으로
        return title, ''
    return name, title

def mega(i):
    n, name, title, sub, img = PARTS[i]
    pn = int(n)
    li = []
    for it in TOC[i]:
        nm, ds = _label(i, it)
        subs = ''.join(f'<a href="#{s_["id"]}" data-p="{n}" data-s="{s_["id"]}">{e(s_["name"])}</a>' for s_ in it['subs'])
        li.append(f'<li><a class="mg-it" href="#{it["id"]}" data-p="{n}" data-s="{it["id"]}"><span class="no">{e(it["no"])}</span>'
                  f'<span class="nm">{e(nm)}</span>' + (f'<span class="ds">{e(ds)}</span>' if ds else '<span class="ds"></span>') + '</a>'
                  + (f'<div class="mg-sub">{subs}</div>' if subs else '') + '</li>')
    one = ' one' if len(TOC[i]) < 2 else ''
    return (f'<div class="mg" data-mp="{n}" role="menu"><a class="mg-hero" href="#p{pn}" data-p="{n}"><img src="{IMG}{img}" alt="" loading="lazy">'
            f'<span class="k">PART {n}</span><b>{e(name)}</b><small>{e(title)}</small><em>PART 처음부터 보기 →</em></a>'
            f'<ol class="mg-list{one}">{"".join(li)}</ol></div>')

def toc_block(i):
    n, name, *_ = PARTS[i]
    li = []
    for it in TOC[i]:
        nm, _ds = _label(i, it)
        subs = ''.join(f'<a href="#{s_["id"]}" data-p="{n}" data-s="{s_["id"]}">{e(s_["name"])}</a>' for s_ in it['subs'])
        li.append(f'<li data-s="{it["id"]}"><a class="ti" href="#{it["id"]}" data-p="{n}" data-s="{it["id"]}"><span class="no">{e(it["no"])}</span>{e(nm)}</a>'
                  + (f'<div class="ts">{subs}</div>' if subs else '') + '</li>')
    prv = (f'<a href="#p{i}" data-p="{PARTS[i-1][0]}" title="PART {PARTS[i-1][0]}. {e(PARTS[i-1][1])}">← 이전</a>' if i > 0 else '<a class="dis">←</a>')
    nxt = (f'<a href="#p{i+2}" data-p="{PARTS[i+1][0]}" title="PART {PARTS[i+1][0]}. {e(PARTS[i+1][1])}">다음 →</a>' if i + 1 < len(PARTS) else '<a href="#" data-p="home">처음으로</a>')
    return (f'<div class="toc-in" data-tp="{int(n)}" hidden><a class="toc-pt" href="#p{int(n)}" data-p="{n}"><span class="k">PART {n}</span><b>{e(name)}</b></a>'
            f'<ol>{"".join(li)}</ol><div class="toc-nav">{prv}{nxt}</div></div>')

toc_html = ('<button type="button" class="bk-btn" hidden><b>← 이전 위치로</b><span></span></button><button type="button" class="toc-tab" aria-controls="ptToc">목차</button><div class="toc-dim"></div>'
            '<aside class="toc" id="ptToc" aria-label="이 PART의 목차"><button type="button" class="toc-top" aria-label="목차 닫기">×</button>'
            + ''.join(toc_block(i) for i in range(len(PARTS))) + '</aside>')

bar = (f'<div class="pt-bar"><div class="in">'
       f'<button class="pt-home" type="button" data-p="home">숨어 사는 소환사들</button>'
       f'<nav class="pt-tabs" aria-label="PART">{tabs()}</nav>'
       f'<div class="pt-side"><button type="button" class="rail-ct">✉ 연락처</button><a href="../#works">포트폴리오</a></div>'
       f'</div><div class="mg-wrap">{"".join(mega(i) for i in range(len(PARTS)))}</div></div>')

home = ('<div class="pv on" id="pv-home">'
        f'<section class="pt-cover"><img src="{IMG}cover-hq.jpg" alt=""><div class="t">'
        '<p class="en">HIDDEN SUMMONERS</p><h1>숨어 사는 소환사들</h1>'
        '<p>리그 오브 레전드 신규 콘텐츠 제안서</p><small>유운식</small></div></section>'
        + summary +
        '<section class="pt-list"><div class="wrap"><h2>PART 목록</h2>'
        '<p class="lead">PART를 고르면 그 PART만 보입니다. 다 읽으면 아래에서 다음 PART로 넘어갈 수 있습니다.</p>'
        f'<div class="rail2">{"".join(card(i) for i in range(len(PARTS)))}</div>'
        '<p class="pt-help">카드에 마우스를 올리면 펼쳐지고, 펼친 카드를 누르면 PART가 열립니다.</p></div></section>'
        '</div>')

views = ''.join(f'<div class="pv" id="pv-{int(PARTS[i][0])}">{head(i)}{parts_body[i]}{nextbox(i)}</div>' for i in range(len(PARTS)))

JS = '''
<script>
(function(){
  var pvs={},cur='home';
  document.querySelectorAll('.pv').forEach(function(v){pvs[v.id.slice(3)]=v;});
  var bar=document.querySelector('.pt-bar');
  function barH(){return bar?bar.offsetHeight:0;}
  function toSec(id,smooth){
    var el=document.getElementById(id);if(!el)return;
    var y=el.getBoundingClientRect().top+scrollY-barH()-28;
    window.scrollTo({top:Math.max(0,y),behavior:smooth?'smooth':'auto'});
  }
  function go(k,push,to,sec){
    if(!pvs[k])k='home';var prev=cur;
    if(sec&&k===prev){closeMg();closeToc();toSec(sec,true);if(push)history.pushState(null,'','#'+sec);spy();return;}
    cur=k;
    Object.keys(pvs).forEach(function(x){pvs[x].classList.toggle('on',x===k);});
    document.querySelectorAll('.pt-tabs button').forEach(function(b){b.classList.toggle('on',String(+b.dataset.p)===k);});
    if(to==='list'){
      /* 「PART 목록으로」: 맨 위가 아니라 PART 목록 자리로, 방금 읽은 PART의 다음 카드를 펼쳐 둠 */
      var nx=document.querySelector('.pc[data-p="'+('0'+(+prev+1)).slice(-2)+'"]')||document.querySelector('.pc[data-p="'+('0'+prev).slice(-2)+'"]');
      if(nx)act(nx);
      var L=document.querySelector('.pt-list'),bar=document.querySelector('.pt-bar');
      window.scrollTo(0,L.getBoundingClientRect().top+scrollY-(bar?bar.offsetHeight:0)+40);
    }else window.scrollTo(0,0);
    if(push)history.pushState(null,'',k==='home'?location.pathname:'#'+(sec||'p'+k));
    dispatchEvent(new Event('resize'));dispatchEvent(new Event('scroll'));
    closeMg();closeToc();setToc(k);
    if(sec)requestAnimationFrame(function(){requestAnimationFrame(function(){toSec(sec,false);spy();});});
  }
  function key(v){return v==='home'?'home':String(+v);}
  document.addEventListener('click',function(ev){
    var b=ev.target.closest('[data-p]');if(!b)return;
    if(b.classList.contains('pc')&&!b.classList.contains('on')){ev.preventDefault();act(b);return;}
    ev.preventDefault();pushBack();go(key(b.dataset.p),true,b.dataset.to,b.dataset.s);
  });
  /* 이전 위치로 돌아가기 (12/18 사용자 요청) */
  var back=[],bk=document.querySelector('.bk-btn');
  function here(){
    if(cur==='home')return '처음 화면';
    var a=document.querySelector('.toc-in:not([hidden]) li.on > a');
    var t=a?[].map.call(a.childNodes,function(n){return n.textContent.trim();}).filter(Boolean).join(' ').replace(/\\s+/g,' '):'';
    if(!t){var tb=document.querySelector('.pt-tabs button.on');t=tb?tb.textContent.replace(/\\s+/g,' ').trim():'';}
    return t;
  }
  function paintBack(){if(!bk)return;var b=back[back.length-1];bk.hidden=!b;if(b)bk.querySelector('span').textContent=b.t;}
  function pushBack(){back.push({k:cur,y:scrollY,h:location.hash,t:here()});if(back.length>30)back.shift();paintBack();}
  if(bk)bk.addEventListener('click',function(){
    var b=back.pop();if(!b)return;paintBack();
    go(b.k,false);history.pushState(null,'',b.h||location.pathname);
    requestAnimationFrame(function(){requestAnimationFrame(function(){window.scrollTo({top:b.y,behavior:'auto'});spy();});});
  });
  /* PART 카드: 마우스를 올리면 펼침 */
  var cards=[].slice.call(document.querySelectorAll('.pc'));
  function act(c){cards.forEach(function(x){x.classList.toggle('on',x===c);});}
  cards.forEach(function(c){var t;
    c.addEventListener('mouseenter',function(){clearTimeout(t);t=setTimeout(function(){if(c.matches(':hover'))act(c);},140);});
    c.addEventListener('mouseleave',function(){clearTimeout(t);});
    c.addEventListener('focus',function(){act(c);});
  });
  /* ── 상단 탭 드롭다운: 마우스를 올리거나 키보드로 고르면 그 PART의 섹션 목록이 뜸 ── */
  var mgs={},openK=null,tO,tC,canHover=matchMedia('(hover:hover) and (min-width:861px)');
  document.querySelectorAll('.mg').forEach(function(m){mgs[m.dataset.mp]=m;});
  var tabBtns=[].slice.call(document.querySelectorAll('.pt-tabs button'));
  function openMg(k){
    if(openK===k)return;closeMg(true);openK=k;var m=mgs[k];if(!m)return;
    m.classList.add('on');requestAnimationFrame(function(){m.classList.add('show');});
    tabBtns.forEach(function(b){b.setAttribute('aria-expanded',b.dataset.p===k?'true':'false');});
  }
  function closeMg(){
    clearTimeout(tO);clearTimeout(tC);
    Object.keys(mgs).forEach(function(x){mgs[x].classList.remove('on','show');});
    tabBtns.forEach(function(b){b.setAttribute('aria-expanded','false');});openK=null;
  }
  tabBtns.forEach(function(b){
    b.addEventListener('mouseenter',function(){if(!canHover.matches)return;clearTimeout(tC);clearTimeout(tO);
      tO=setTimeout(function(){openMg(b.dataset.p);},openK?0:110);});
    b.addEventListener('mouseleave',function(){clearTimeout(tO);tC=setTimeout(closeMg,260);});
    b.addEventListener('keydown',function(ev){
      if(ev.key==='ArrowDown'){ev.preventDefault();openMg(b.dataset.p);var f=mgs[b.dataset.p]&&mgs[b.dataset.p].querySelector('.mg-it,.mg-hero');if(f)f.focus();}
    });
  });
  Object.keys(mgs).forEach(function(x){var m=mgs[x];
    m.addEventListener('mouseenter',function(){clearTimeout(tC);});
    m.addEventListener('mouseleave',function(){tC=setTimeout(closeMg,260);});
  });
  document.addEventListener('keydown',function(ev){if(ev.key==='Escape'){if(openK){var b=tabBtns.filter(function(x){return x.dataset.p===openK;})[0];closeMg();if(b)b.focus();}closeToc();}});
  document.addEventListener('focusin',function(ev){if(openK&&!ev.target.closest('.pt-bar'))closeMg();});

  /* ── 왼쪽 목차: 지금 보고 있는 섹션을 따라 표시 ── */
  var toc=document.getElementById('ptToc'),tab=document.querySelector('.toc-tab'),dim=document.querySelector('.toc-dim');
  var tocIns={};document.querySelectorAll('.toc-in').forEach(function(t){tocIns[t.dataset.tp]=t;});
  var secs=[];
  function setToc(k){
    var t=tocIns[k];
    Object.keys(tocIns).forEach(function(x){tocIns[x].hidden=(x!==k);});
    toc.classList.toggle('on',!!t);tab.classList.toggle('on',!!t);
    toc.classList.remove('show');
    secs=t?[].slice.call(t.querySelectorAll('[data-s]')).filter(function(a){return a.tagName==='A';}).map(function(a){
      return {a:a,el:document.getElementById(a.dataset.s),li:a.closest('li')};}).filter(function(x){return x.el;}):[];
    spy();
  }
  var spyRaf;
  function spy(){
    cancelAnimationFrame(spyRaf);spyRaf=requestAnimationFrame(function(){
      /* 넓은 화면: PART 머리 그림이 지나간 뒤에 목차가 나타남(그림 위 제목을 가리지 않게) */
      var hd=document.querySelector('.pv.on .pt-head');
      toc.classList.toggle('show',!hd||hd.getBoundingClientRect().bottom<barH()+60);
      if(!secs.length)return;var line=barH()+120,hit=null;
      secs.forEach(function(x){if(x.el.getBoundingClientRect().top<=line)hit=x;});
      if(!hit)hit=secs[0];
      var li=hit.li;
      secs.forEach(function(x){x.li.classList.toggle('on',x.li===li);if(x.a.parentNode.classList.contains('ts'))x.a.classList.toggle('on',x===hit);});
    });
  }
  addEventListener('scroll',spy,{passive:true});addEventListener('resize',spy);
  function closeToc(){document.body.classList.remove('toc-open');}
  tab.addEventListener('click',function(){document.body.classList.add('toc-open');});
  dim.addEventListener('click',closeToc);
  toc.querySelector('.toc-top').addEventListener('click',closeToc);
  function fromHash(){var m=location.hash.match(/^#p(\\d)(-s\\d+(?:-\\d+)?)?$/);go(m?m[1]:'home',false,null,m&&m[2]?'p'+m[1]+m[2]:null);}
  addEventListener('popstate',fromHash);
  fromHash();
})();
</script>
'''

head_html = src[:head_end]
head_html = head_html.replace('</head>', CSS + '</head>', 1)
head_html = head_html.replace('<title>', '<title>PART별 보기, ', 1)
out = head_html + ''.join(keep_top) + bar + toc_html + home + views + ''.join(tail) + JS + src[body_end:]
# 흐린 배경 그림을 칸 크기 틀(.ex-bgw)로 감쌈 (원본 original.html은 그대로)
out = re.sub(r'<div class="ex-bg" aria-hidden="true">(<img [^>]*>)</div>',
             r'<div class="ex-bgw" aria-hidden="true"><div class="ex-bg">\1</div></div>', out)
OUT.write_text(out, encoding='utf-8')
print(OUT, len(out))

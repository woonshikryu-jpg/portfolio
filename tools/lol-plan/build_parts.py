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

# 설명 칸: [요약, P1, P2, P3, P4, P5-a, P5-b, P6, P7]
assert len(ex_blocks) == 9, len(ex_blocks)
summary = ex_blocks[0]
parts_body = [ex_blocks[1], ex_blocks[2], ex_blocks[3], ex_blocks[4],
              ex_blocks[5] + ex_blocks[6], ex_blocks[7], ex_blocks[8]]

IMG = '../assets/img/lol/'
PARTS = [
    ('01', '문제 정의',   '경쟁에 지친 소환사',              '30분을 쏟아도, 돌아오는 건 점수 하나.', 'd1-hq.jpg'),
    ('02', '핵심 콘셉트', '탁 트인 쉼터를 세운다',           '경쟁은 협곡에서, 휴식은 소환사의 도시에서', 'ionia-rest.jpg'),
    ('03', '광장 모드 설계', '사람이 모이는 항구',           '판 사이에 들르는 광장',                 'harbor-hq.jpg'),
    ('04', '광장 놀이',   '배울 것 없이, 바로 노는 롤',      '쉬는 동안, 심심하지 않게',              'd4-snowdown.jpg'),
    ('05', '학회 리그',   '이번 시즌, 어느 문을 여시겠습니까', '쉬고 나면, 다시 협곡으로',             'demacia-hq.jpg'),
    ('06', '확장 계획',   '다시 떠오르는 태양',              '작게 시작해, 증명하며 넓힌다',          'd5-hq.jpg'),
    ('07', '결론',       '경쟁만 있던 롤에, 쉬어 갈 광장을 더한다', '새로운 안식처',                'ionia-hq.jpg'),
]
e = html.escape

CSS = '''
<style id="parts-css">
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
</style>
'''

def tabs():
    return ''.join(f'<button type="button" data-p="{n}"><b>{n}</b>{e(name)}</button>' for n, name, *_ in PARTS)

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
            f'<p class="k">PART {n} · {e(name)}</p><h1>{e(title)}</h1><p>{e(sub)}</p></div></header>')

def nextbox(i):
    if i + 1 < len(PARTS):
        n, name, title, sub, img = PARTS[i + 1]
        big = (f'<p class="lab">다음 PART</p><a class="nx" href="#p{int(n)}" data-p="{n}">'
               f'<img src="{IMG}{img}" alt="" loading="lazy"><div class="t"><p class="k">PART {n} · {e(name)}</p>'
               f'<h3>{e(title)}</h3><p>{e(sub)}</p><span class="go">다음 PART 보기 →</span></div></a>')
        sub_btn = '<div class="sub"><button type="button" data-p="home" data-to="list">PART 목록으로</button></div>'
    else:
        big = (f'<p class="lab">끝까지 읽어 주셔서 감사합니다</p><a class="nx" href="#" data-p="home">'
               f'<img src="{IMG}cover-hq.jpg" alt="" loading="lazy"><div class="t"><p class="k">HIDDEN SUMMONERS</p>'
               f'<h3>숨어 사는 소환사들</h3><p>처음 화면과 PART 목록으로 돌아갑니다.</p><span class="go">처음으로 →</span></div></a>')
        sub_btn = ('<div class="sub"><a href="poro-race/">포로 경주 상세 기획서</a><a href="poro-race/play.html">▶ 포로 경주 프로토타입</a>'
                   '<a href="../#works">포트폴리오로 돌아가기</a></div>')
    return f'<section class="pt-next"><div class="wrap">{big}{sub_btn}</div></section>'

bar = (f'<div class="pt-bar"><div class="in">'
       f'<button class="pt-home" type="button" data-p="home">숨어 사는 소환사들</button>'
       f'<nav class="pt-tabs" aria-label="PART">{tabs()}</nav>'
       f'<div class="pt-side"><button type="button" class="rail-ct">✉ 연락처</button><a href="../#works">포트폴리오</a></div>'
       f'</div></div>')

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
  function go(k,push,to,from){
    if(!pvs[k])k='home';var prev=cur;cur=k;
    Object.keys(pvs).forEach(function(x){pvs[x].classList.toggle('on',x===k);});
    document.querySelectorAll('.pt-tabs button').forEach(function(b){b.classList.toggle('on',String(+b.dataset.p)===k);});
    if(to==='list'){
      /* 「PART 목록으로」: 맨 위가 아니라 PART 목록 자리로, 방금 읽은 PART의 다음 카드를 펼쳐 둠 */
      var nx=document.querySelector('.pc[data-p="'+('0'+(+prev+1)).slice(-2)+'"]')||document.querySelector('.pc[data-p="'+('0'+prev).slice(-2)+'"]');
      if(nx)act(nx);
      var L=document.querySelector('.pt-list'),bar=document.querySelector('.pt-bar');
      window.scrollTo(0,L.getBoundingClientRect().top+scrollY-(bar?bar.offsetHeight:0)+40);
    }else window.scrollTo(0,0);
    if(push)history.pushState(null,'',k==='home'?location.pathname:'#p'+k);
    dispatchEvent(new Event('resize'));dispatchEvent(new Event('scroll'));
  }
  function key(v){return v==='home'?'home':String(+v);}
  document.addEventListener('click',function(ev){
    var b=ev.target.closest('[data-p]');if(!b)return;
    if(b.classList.contains('pc')&&!b.classList.contains('on')){ev.preventDefault();act(b);return;}
    ev.preventDefault();go(key(b.dataset.p),true,b.dataset.to);
  });
  /* PART 카드: 마우스를 올리면 펼침 */
  var cards=[].slice.call(document.querySelectorAll('.pc'));
  function act(c){cards.forEach(function(x){x.classList.toggle('on',x===c);});}
  cards.forEach(function(c){var t;
    c.addEventListener('mouseenter',function(){clearTimeout(t);t=setTimeout(function(){if(c.matches(':hover'))act(c);},140);});
    c.addEventListener('mouseleave',function(){clearTimeout(t);});
    c.addEventListener('focus',function(){act(c);});
  });
  function fromHash(){var m=location.hash.match(/^#p(\\d)$/);go(m?m[1]:'home',false);}
  addEventListener('popstate',fromHash);
  fromHash();
})();
</script>
'''

head_html = src[:head_end]
head_html = head_html.replace('</head>', CSS + '</head>', 1)
head_html = head_html.replace('<title>', '<title>PART별 보기 · ', 1)
out = head_html + ''.join(keep_top) + bar + home + views + ''.join(tail) + JS + src[body_end:]
# 흐린 배경 그림을 칸 크기 틀(.ex-bgw)로 감쌈 (원본 original.html은 그대로)
out = re.sub(r'<div class="ex-bg" aria-hidden="true">(<img [^>]*>)</div>',
             r'<div class="ex-bgw" aria-hidden="true"><div class="ex-bg">\1</div></div>', out)
OUT.write_text(out, encoding='utf-8')
print(OUT, len(out))

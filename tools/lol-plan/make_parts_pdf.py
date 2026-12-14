import sys
from playwright.sync_api import sync_playwright
from pypdf import PdfWriter, PdfReader
from PIL import Image
SRC='http://127.0.0.1:8765/hidden-summoners/index.html'
W=1440
CSS='''
.pt-next,.pt-list,.pt-help,.pt-bar,.toc,.toc-tab,.toc-dim,.mg,.credit,.back,.rail,.fn-ct-btn{display:none!important}
*{animation:none!important;transition:none!important}
.fi,.reveal,[data-reveal],.step,.wv{opacity:1!important;transform:none!important}
.story{display:block!important}
.story-vis{position:relative!important;top:0!important;height:auto!important;display:block!important;margin-bottom:24px}
.story-vis .wv{position:relative!important;inset:auto!important;margin:0 auto 18px;display:block!important}
.story-vis .wv img{max-height:560px;width:auto;max-width:100%;display:block;margin:0 auto}
.step{min-height:0!important;padding:14px 0!important}
.acc-body,.cmp-body{grid-template-rows:1fr!important;position:static!important}
body{padding-top:0!important}
html,body{background:#F4F1EA}
'''
parts=['home','1','2','3','4','5','6','7']
files=[]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome')
    pg=b.new_page(viewport={'width':W,'height':900},device_scale_factor=1)
    import io, os, urllib.parse
    from PIL import Image
    cache={}
    def img(route):
        u=urllib.parse.urlparse(route.request.url); path='/home/claude/portfolio'+urllib.parse.unquote(u.path)
        if path not in cache:
            try:
                im=Image.open(path); im.load()
                if im.width>1800: im=im.resize((1800,round(im.height*1800/im.width)),Image.LANCZOS)
                bio=io.BytesIO()
                if im.mode in ('RGBA','LA','P') and ('transparency' in im.info or im.mode!='P'):
                    im.save(bio,'PNG',optimize=False); ct='image/png'
                else:
                    im.convert('RGB').save(bio,'JPEG',quality=80); ct='image/jpeg'
                cache[path]=(bio.getvalue(),ct)
            except Exception as e:
                return route.continue_()
        body,ct=cache[path]; route.fulfill(status=200,body=body,headers={'content-type':ct})
    pg.route('http://127.0.0.1:8765/**/*.jpg',img); pg.route('http://127.0.0.1:8765/**/*.jpeg',img); pg.route('http://127.0.0.1:8765/**/*.png',img); pg.route('http://127.0.0.1:8765/**/*.webp',img)
    pg.route('**/fonts.googleapis.com/**',lambda r:r.abort())
    pg.route('**/fonts.gstatic.com/**',lambda r:r.abort())
    for k in parts:
        pg.goto(SRC+('' if k=='home' else '#p'+k)); pg.wait_for_timeout(1200)
        pg.evaluate("location.hash='%s'"%('' if k=='home' else '#p'+k)); pg.wait_for_timeout(800)
        h=pg.evaluate("document.documentElement.scrollHeight")
        y=0
        while y<h:
            pg.evaluate(f"scrollTo(0,{y})"); pg.wait_for_timeout(90); y+=500
            h=pg.evaluate("document.documentElement.scrollHeight")
        pg.evaluate("""()=>{const R=/(-?\\d*\\.?\\d+)(s|d|l)?vh/g, f=(t)=>t.replace(R,(m,n)=>(parseFloat(n)*9)+'px');
          for(const sh of document.styleSheets){let rs;try{rs=sh.cssRules}catch(e){continue}
            const walk=(rl)=>{for(const r of rl){ if(r.cssRules)walk(r.cssRules); if(r.style&&r.style.cssText.includes('vh')){ for(let i=0;i<r.style.length;i++){const p=r.style[i];const v=r.style.getPropertyValue(p);if(v.includes('vh'))r.style.setProperty(p,f(v),r.style.getPropertyPriority(p));}}}};walk(rs);}
          document.querySelectorAll('[style*="vh"]').forEach(e=>e.setAttribute('style',f(e.getAttribute('style'))));}""")
        pg.add_style_tag(content=CSS)
        # 12/15: 스크롤 스토리(그림 + 단계 글)를 PDF에서는 그림 바로 옆에 해당 설명이 오게 짝지어 배치
        pg.evaluate("""()=>{document.querySelectorAll('.story').forEach(st=>{
          const wvs=[...st.querySelectorAll('.story-vis .wv')], steps=[...st.querySelectorAll('.story-steps .step')];
          if(!steps.length) return;
          if(wvs.length){
            const box=document.createElement('div'); box.className='pdf-rows';
            steps.forEach((s,i)=>{const r=document.createElement('div'); r.className='pdf-row'; const w=wvs[i]; if(w){r.appendChild(w)} else {r.classList.add('solo')} r.appendChild(s); box.appendChild(r)});
            st.innerHTML=''; st.appendChild(box); st.classList.add('pdf-story');
          } else { st.classList.add('pdf-loop'); }
        })}""")
        pg.add_style_tag(content='''
.story.pdf-story{display:block!important}
.pdf-row{display:grid!important;grid-template-columns:1.2fr 1fr;gap:40px;align-items:center;margin:0 0 40px}
.pdf-row.solo{grid-template-columns:1fr}
.pdf-row .wv{position:static!important;opacity:1!important;transform:none!important;display:block!important;margin:0!important}
.pdf-row .wv img{max-height:none!important;width:100%!important;height:auto!important}
.pdf-row .step{min-height:0!important;padding:0!important;opacity:1!important;transform:none!important}
.story.pdf-loop{display:block!important}
.story.pdf-loop .story-vis{position:static!important;height:auto!important;max-width:980px;margin:0 auto 22px!important}
.story.pdf-loop .story-steps{display:grid!important;grid-template-columns:repeat(4,1fr);gap:16px}
.story.pdf-loop .step{min-height:0!important;padding:14px 16px!important;opacity:1!important;transform:none!important;background:rgba(255,255,255,.9);border:1px solid #E6E8EB;border-radius:14px}
''')
        if k!='7': pg.add_style_tag(content='.fn-foot{display:none!important}')
        pg.evaluate("document.querySelectorAll('.step,.wv,.fi,.reveal').forEach(e=>e.classList.add('on','in','shown'))")
        pg.evaluate("scrollTo(0,0)"); pg.wait_for_timeout(1500)
        pg.evaluate("document.querySelectorAll('img[loading=lazy]').forEach(i=>i.loading='eager')")
        pg.wait_for_timeout(800)
        h=pg.evaluate("Math.ceil(document.querySelector('.pv.on')?document.documentElement.scrollHeight:document.documentElement.scrollHeight)")
        out=f'/home/claude/lolpdf/{k}.pdf'
        pg.emulate_media(media='screen')
        pg.pdf(path=out,width=f'{W}px',height=f'{h+2}px',print_background=True,margin={'top':'0','bottom':'0','left':'0','right':'0'})
        files.append(out); print(k,h)
    b.close()
w=PdfWriter()
for f in files:
    for pgp in PdfReader(f).pages: w.add_page(pgp)
w.write('/home/claude/lolpdf/raw.pdf')
import pymupdf, io
d=pymupdf.open('/home/claude/lolpdf/raw.pdf'); done=set()
for p in d:
    for im in p.get_images(full=True):
        x=im[0]
        if x in done or d.extract_image(x)['width']<2500: continue
        pix=pymupdf.Pixmap(d,x)
        if pix.alpha: pix=pymupdf.Pixmap(pix,0)
        if pix.n>3: pix=pymupdf.Pixmap(pymupdf.csRGB,pix)
        pi=Image.frombytes('RGB',(pix.width,pix.height),pix.samples).resize((1500,round(pix.height*1500/pix.width)),Image.LANCZOS)
        b=io.BytesIO(); pi.save(b,'JPEG',quality=82); p.replace_image(x,stream=b.getvalue()); done.add(x)
d.set_metadata({'title':'숨어 사는 소환사들 - 리그 오브 레전드 신규 콘텐츠 제안서','author':'유운식'})
d.save(sys.argv[1],garbage=4,deflate=True); print('saved',sys.argv[1])

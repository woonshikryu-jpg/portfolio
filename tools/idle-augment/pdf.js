async () => {
  const DET = !document.querySelector('#core'), DOCN = DET ? '방치형 RPG 전투 시스템 상세 문서' : '방치형 RPG 전투 시스템 기획서';   // 상세 문서에는 CORE, RISK, VALUE가 없다
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], el = (c, h = '', t = 'div') => { const e = document.createElement(t); e.className = c; e.innerHTML = h; return e; };
  await document.fonts.ready;
  $$('img').forEach(i => { i.loading = 'eager'; i.removeAttribute('decoding'); });
  $$('.pv').forEach(x => { x.style.display = 'block'; });
  await Promise.all($$('img').map(i => i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r; setTimeout(r, 6000); })));
  /* 사진은 JPEG로 바꿔 용량을 줄인다(투명한 그림은 그대로) */
  const jpg = i => { if (!i.naturalWidth || !/\/(shot|ref|value)\//.test(i.src)) return; const k = Math.min(1, 1500 / i.naturalWidth), c = document.createElement('canvas'); c.width = i.naturalWidth * k; c.height = i.naturalHeight * k; c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); i.removeAttribute('srcset'); i.src = c.toDataURL('image/jpeg', .85); };
  $$('img').forEach(jpg); await new Promise(r => setTimeout(r, 1200));
  $$('img').forEach(i => { if (i.naturalWidth && getComputedStyle(i).aspectRatio === 'auto') i.style.aspectRatio = i.naturalWidth + '/' + i.naturalHeight; });   // 옮긴 그림이 뜨기 전에도 높이가 정확하게
  const css = [...document.styleSheets].flatMap(s => { try { return [...s.cssRules].map(r => r.cssText); } catch (e) { return []; } }).join('\n');
  const vars = [...new Set(css.match(/--[a-zA-Z][\w-]*/g) || [])];
  const txt = e => (e.textContent || '').replace(/\s+/g, '');
  const parts = $$('section.part').map(p => { const cs = getComputedStyle(p), bs = getComputedStyle($('.part-band', p)), st = {}; vars.forEach(v => { const x = cs.getPropertyValue(v).trim(); if (x) st[v] = x; }); st['--band'] = bs.backgroundColor;
    return {id:p.id, st, n:$('.part-big', p).textContent.trim(), no:$('.part-no', p).textContent.trim(), name:$('.part-name', p).textContent.trim(), h:$('.part-h', p).innerHTML.replace(/<br\s*\/?>/g, ' '), subT:($('.part-sub', p) || {}).textContent || '', subs:$$('article.sub', p)}; });
  $$('.nt').forEach(x => { if (/표는 옆으로 밀어서/.test(x.textContent)) x.innerHTML = '<b>빈칸</b><p>해당 효과에 없는 값입니다.</p>'; });   // 화면에서만 맞는 말
  const hero = $('header.hero').cloneNode(true), [values, core, risk] = ['#values', '#core', '#risk'].map(q => $(q) ? $(q).cloneNode(true) : null); if (risk) $('.co-m', risk).remove();
  const want = parts.map(p => p.subs.map(txt).join('')).join('').length;
  const root = el(''); root.id = 'pdf'; $$('body>*').forEach(x => { if (!/SCRIPT|STYLE/.test(x.tagName)) x.remove(); }); document.body.append(root); document.body.className = ''; document.documentElement.className = '';
  let cur = null, P = null; const pages = [];
  function page(op) {
    const pg = el('zp' + (op ? ' zo' : '')); for (const k in P.st) pg.style.setProperty(k, P.st[k]);
    pg.innerHTML = (op ? `<div class="zc"><div class="zz9">${P.n}</div><div><small>${P.no}　${P.name}</small><h2>${P.h}</h2></div></div>` : `<div class="zh"><span>${DOCN}</span><span><b>${P.n}</b>${P.name}</span></div>`) + '<div class="zb"><div class="zi"></div></div><div class="zf"><span>유운식</span><span class="zn"></span></div>';
    if (op) pg.id = P.id; root.append(pg); pages.push(pg); return cur = $('.zi', pg);
  }
  const room = () => cur.parentNode.clientHeight, over = () => cur.getBoundingClientRect().height > room() + .5, used = () => cur.getBoundingClientRect().height, empty = () => !cur.children.length;
  /* 한 칸을 넣는다. z는 글자 크기 배율 */
  function flow(sub, z) {
    const id = sub.id, no = $('.sub-no', sub).textContent, h3 = $('.sub-h h3', sub).textContent; let first = true, art = null, box = null;
    const shell = () => { art = el('sub part-in', '', 'article'); art.style.zoom = z; if (first) art.id = id; else art.append(el('zk', `<i>${no}</i>${h3} <span>이어서</span>`)); const b = el('sub-b'); art.append(b); cur.append(art); box = {b, d:null}; first = false; };
    const into = k => { if (k === 'b') return box.b; if (!box.d) { const dt = el('dt'), d = el('dt-b'); dt.append(d); box.b.append(dt); box.d = d; box.dt = dt; } return box.d; };
    const next = () => { page(false); shell(); };
    const units = []; const head = [$('.sub-h', sub).cloneNode(true)];
    [...$('.sub-b', sub).children].forEach(c => { if (c.classList.contains('dt')) { let g = []; [...$('.dt-b', c).children].forEach(x => { g.push(x.cloneNode(true)); if (!x.classList.contains('bh')) { units.push({k:'d', e:g}); g = []; } }); if (g.length) units.push({k:'d', e:g}); } else if (c.classList.contains('kb-msg')) head.push(c.cloneNode(true)); else units.push({k:'b', e:[c.cloneNode(true)]}); });
    $$('table', sub); units.forEach(u => u.e.forEach(e => $$('table', e).forEach(t => { if (!t.closest('.ht') && $$('th', t).length > 12) t.classList.add('many'); })));
    /* 제목만 있고 설명 칸으로 이어지는 문단은 다음 표와 함께 둔다 */
    for (let i = units.length - 2; i >= 0; i--) { const u = units[i], w = units[i + 1], l = u.e[u.e.length - 1]; if (u.k === 'd' && w.k === 'd' && l.classList.contains('nts') && l.children.length === 1 && l.offsetHeight === 0 && /표|sht/.test(w.e[0].className + (w.e[0].className.includes('sht') ? '표' : '')) && txt(l).length < 160) { w.e = [...u.e, ...w.e]; units.splice(i, 1); } }
    shell(); const h = head[0], bx = art; bx.insertBefore(h, box.b); head.slice(1).forEach(x => box.b.append(x));
    const put = u => { const c = into(u.k); u.e.forEach(x => c.append(x)); }, pull = u => { u.e.forEach(x => x.remove()); if (box.d && !box.d.children.length) { box.dt.remove(); box.d = null; } };
    const rowsOf = e => e.matches('.nts') ? $$(':scope>.nt', e) : e.matches('.qa') ? $$(':scope>section', e) : e.matches('.evidence') ? $$(':scope>.ev-r', e) : $('table', e) ? $$('tr', e).filter(r => $('td', r)) : null;
    const groups = R => { const G = []; let left = 0; R.forEach(r => { if (left > 0) { G[G.length - 1].push(r); left--; } else { G.push([r]); const m = Math.max(1, ...$$('td[rowspan]', r).map(t => t.rowSpan)); left = m - 1; } }); return G; };
    units.forEach((u, ui) => {
      put(u); if (!over()) return; pull(u);
      const fresh = () => !box.b.querySelector('*') || box.b.children.length === 0;
      const body = u.e[u.e.length - 1], R = rowsOf(body), rest = room() - used();
      if (!fresh()) { const pn = pages.length, sc = cur, sa = art, sb = box; next(); put(u); if (!over()) { if (!(R && R.length > 7 && rest > room() * .5)) return; } pull(u); if (R && rest > room() * .34) { pages.pop().remove(); cur = sc; art = sa; box = sb; } }
      if (!R) { put(u); body.classList.add('big'); return; }
      /* 줄 단위로 나누기 */
      let G = groups(R).flatMap(g => g.length > 9 ? [g] : [g]), n = 0; const mk = i => { const c = body.cloneNode(true); rowsOf(c).forEach(r => r.remove()); if (i) { const b = $('.sht-h b', c); if (b) b.insertAdjacentHTML('beforeend', ' <small style="color:#7a849b;font-weight:600">이어서</small>'); } return c; };
      let part = mk(0), tgt = e => $('tbody', e) || $('table', e) || e; const pre = u.e.slice(0, -1); into(u.k); pre.forEach(x => into(u.k).append(x)); into(u.k).append(part); let inPart = 0;
      const clean = r => r;
      while (G.length) {
        const g = G[0]; g.forEach(r => tgt(part).append(r)); if (!over()) { inPart++; G.shift(); continue; }
        g.forEach(r => r.remove());
        const avail = room() - used();
        if (g.length > 3 && (inPart === 0 || avail > room() * .3)) {   // 묶음 하나가 너무 길면 묶음 안에서 나누고, 앞 칸을 다시 적는다
          const span = $$('td[rowspan]', g[0]).map(t => [t, [...g[0].children].indexOf(t)]).filter(x => x[0].rowSpan === g.length); let m = 0;
          while (m < g.length) { tgt(part).append(g[m]); if (over()) { g[m].remove(); break; } m++; }
          if (m >= 2 && m < g.length) { span.forEach(([t]) => { t.rowSpan = m; }); const r = g.slice(m); [...span].reverse().forEach(([t, ix]) => { const c = t.cloneNode(true); c.rowSpan = r.length; r[0].insertBefore(c, r[0].children[0] || null); }); r[0].className = g[0].className; G[0] = r; }
          else g.slice(0, m).forEach(r => r.remove());
        } else if (inPart === 0) { if (pages.length && box.b.textContent.trim() && n < 90) { part.remove(); pre.forEach(x => x.remove()); if (box.d && !box.d.children.length) { box.dt.remove(); box.d = null; } next(); pre.forEach(x => into(u.k).append(x)); into(u.k).append(part); n += 50; continue; } g.forEach(r => tgt(part).append(r)); G.shift(); inPart++; continue; }
        if (!rowsOf(part).length) part.remove(); next(); part = mk(++n); into(u.k).append(part); inPart = 0; if (n > 60) throw Error('나누기 실패 ' + id);
      }
    });
  }
  const undo = (n, mark, kids) => { while (pages.length > n) pages.pop().remove(); cur = mark; while (cur.children.length > kids) cur.lastChild.remove(); };
  /* 그래도 넘치는 쪽은 그 쪽만 줄여서 맞춘다 */
  const fit = pg => { const a = $('.zi', pg), b = $('.zb', pg); if (!a) return; let k = 1; while (a.getBoundingClientRect().height > b.clientHeight && k > .6) { k -= .02; [...a.children].forEach(x => { x.dataset.z = x.dataset.z || x.style.zoom || 1; x.style.zoom = x.dataset.z * k; }); } if (k < 1) shrunk.push([pages.indexOf(pg) + 1, +k.toFixed(2)]); }; const shrunk = [];
  /* 표지 */
  P = {st:{}, n:'', no:'', name:'', h:''}; const cv = el('zp zcv'); root.append(cv); pages.push(cv); cv.append(hero); $('.hb-l', hero).insertBefore(el('zck', DOCN, 'p'), $('h1', hero)); const vt = el('zp zv', '<div class="zb" style="top:52px"><div class="zi"></div></div><div class="zf"><span>유운식</span><span class="zn"></span></div>'); root.append(vt); pages.push(vt);
  [core, risk].filter(Boolean).forEach(sec => { const cp = el('zp zv', '<div class="zb" style="top:52px"><div class="zi"></div></div><div class="zf"><span>유운식</span><span class="zn"></span></div>'); root.insertBefore(cp, vt); pages.splice(pages.indexOf(vt), 0, cp); $('.zi', cp).append(sec); });
  if (values) $('.zi', vt).append(values); $('.zi', vt).append(el('zt' + (DET ? ' det' : ''), '<h2>차례</h2><ol></ol>')); const toc = [], FRONT = pages.length;
  $('.zi', vt).append(el('zd', DET ? '<b>본 기획서</b>방치형 RPG 전투 시스템 기획서<a href="__SITE__">__SITE__</a>' : '<b>상세 문서</b>프로토타입 설명과 시스템 명세는 별도 파일로 나눴습니다<a href="__SITE__detail.html">__SITE__detail.html</a>', 'p'));
  for (P of parts) {
    page(true); toc.push([P, pages.length]);
    if (P.id === 'proof') { const s = P.subs[0], a = el('sub', '', 'article'); a.id = 'play'; a.append($('.sub-h', s).cloneNode(true)); const b = el('sub-b'); a.append(b); b.append($('.pg', s).cloneNode(true)); const bar = $('.pg-bar', s).cloneNode(true); b.append(bar); b.append(el('zl2', '<figure><img src="img2d/shot/start.webp" alt=""><figcaption>시작 화면에서 모드, 보스, 무기를 고릅니다</figcaption></figure><figure><img src="img2d/shot/pick.webp?v=pdf" alt=""><figcaption>보스에게 지면 카드 3장 중 1장을 고릅니다</figcaption></figure>')); const l = el('zlk', '웹에서 직접 플레이하기<span>__SITE__#play</span>', 'a'); l.href = '__SITE__#play'; b.append(l); cur.append(a); continue; }
    for (const s of P.subs) {
      const n0 = pages.length, m0 = cur, k0 = cur.children.length; let best = null;
      if (k0) {   // 앞 칸 아래에 통째로 들어가면 같은 쪽에
        for (const z of [1, .95]) { flow(s, z); if (pages.length === n0 && !over()) { best = z; break; } undo(n0, m0, k0); }
        if (best) continue; page(false);
      }
      const n1 = pages.length, m1 = cur, k1 = cur.children.length, res = [];
      for (const z of [1, .95, .9, .86, .82]) { flow(s, z); res.push([z, pages.length - n1, used() / room()]); const r = res[res.length - 1]; undo(n1, m1, k1); if (r[1] === 0) break; }
      let pick = res[0]; for (const r of res) if (r[1] < pick[1] && (pick[2] < .5 || r[0] >= .9 || r[1] === 0)) pick = r;
      flow(s, pick[0]);
    }
  }
  if (DET) $('.zt ol', vt).innerHTML = toc.map(([p, n]) => `<li><a class="zt1" href="#${p.id}"><b>${p.n}</b>${p.name}<span>${n}</span></a>` + $$('[id]', root).filter(e => /^(c|sp)\d+$/.test(e.id) && (e.id[0] === 'c') === (p.id === 'detail')).map(e => `<a href="#${e.id}"><b>${$('.sub-no', e).textContent}</b>${$('.sub-h h3', e).textContent}<span>${pages.indexOf(e.closest('.zp')) + 1}</span></a>`).join('') + '</li>').join('');
  else $('.zt ol', vt).innerHTML = toc.map(([p, n]) => `<li><a href="#${p.id}"><b>${p.n}</b>${p.name}<span>${n}</span></a></li>`).join('');
  pages.forEach((p, i) => { const n = $('.zn', p); if (n) n.textContent = `${i + 1} / ${pages.length}`; });
  await new Promise(r => setTimeout(r, 1200)); $$('.zl2 img').forEach(jpg); await new Promise(r => setTimeout(r, 600)); pages.forEach(fit);
  const over_ = pages.map((p, i) => { const a = $('.zi', p), b = $('.zb', p); if (!a) return 0; const w = $$('.zi *', p).some(e => { const r = e.getBoundingClientRect(), q = b.getBoundingClientRect(); return r.width && r.right > q.right + 2; }); return a.getBoundingClientRect().height > b.clientHeight + 1 || w ? i + 1 : 0; }).filter(Boolean);
  $$('a[href]').forEach(a => { const h = a.getAttribute('href'); if (/^(index|detail|play2d)\.html/.test(h)) a.setAttribute('href', '__SITE__' + h); });   // 다른 문서로 가는 링크는 웹 주소로
  const ids = new Set($$('[id]').map(e => e.id)); const dead = $$('a[href^="#"]').filter(a => !ids.has(a.getAttribute('href').slice(1))); dead.forEach(a => { const s = document.createElement('span'); s.innerHTML = a.innerHTML; a.replaceWith(s); });
  const got = pages.slice(FRONT - 1).map(p => $$('article', p).map(a => { const c = a.cloneNode(true); $$('.zk', c).forEach(x => x.remove()); return txt(c); }).join('')).join('').length;
  return {shrunk, n:pages.length, over:over_, lost:[want, got, dead.length], toc:toc.map(t => t[1])};
}


(() => {
const TAU = Math.PI * 2, reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const COL = { night: '#F3F7FD', floor: '#F6E6C4', tile: 'rgba(160,110,50,.16)', ink: '#1F3150', mute: '#6A7895', ice: '#2EA8F0', fire: '#FF7A2E', pierce: '#F2B90F', base: '#1F3150', shield: '#1F8A64', hero: '#3F74E0', slime: ['#5CC85A', '#38B6D6', '#E07AD8'], amber: '#FF9F1C', boss: '#F0445E' };
const ease = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
function rr(g, x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, r); }
function txt(g, s, x, y, size, color, weight = 600, align = 'left') { g.font = `${weight} ${size}px Pre, sans-serif`; g.fillStyle = color; g.textAlign = align; g.textBaseline = 'middle'; g.fillText(s, x, y); }
function floor(g, W, H) { g.fillStyle = COL.floor; g.fillRect(0, 0, W, H); g.strokeStyle = COL.tile; g.lineWidth = 1; const s = 34; for (let y = -s; y < H + s; y += s * .86) for (let x = -s, k = 0; x < W + s; x += s, k++) { const ox = x + ((y / (s * .86)) % 2 ? s / 2 : 0); g.beginPath(); for (let i = 0; i < 6; i++) { const a = TAU / 6 * i + Math.PI / 6; g.lineTo(ox + Math.cos(a) * s * .55, y + Math.sin(a) * s * .55); } g.closePath(); g.stroke(); } const v = g.createRadialGradient(W / 2, H / 2, H * .2, W / 2, H / 2, H * .8); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(120,80,30,.18)'); g.fillStyle = v; g.fillRect(0, 0, W, H); }
function shadow(g, x, y, r) { g.fillStyle = 'rgba(80,50,20,.22)'; g.beginPath(); g.ellipse(x, y + r * .7, r * 1.05, r * .38, 0, 0, TAU); g.fill(); }
function slime(g, x, y, r, c, t, frozen) { const s = 1 + Math.sin(t * 6 + x) * .06; shadow(g, x, y, r); g.fillStyle = frozen ? '#BFE9FF' : c; g.beginPath(); g.ellipse(x, y - r * .1, r * s, r * .82 / s, 0, 0, TAU); g.fill(); g.lineWidth = 2; g.strokeStyle = '#1F3150'; g.stroke(); g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.ellipse(x - r * .35, y - r * .45, r * .28, r * .16, -.5, 0, TAU); g.fill(); g.fillStyle = '#141820'; g.beginPath(); g.arc(x - r * .28, y - r * .05, r * .1, 0, TAU); g.arc(x + r * .18, y - r * .05, r * .1, 0, TAU); g.fill(); }
function hero(g, x, y, r, aura) { shadow(g, x, y, r); if (aura) { g.strokeStyle = aura; g.globalAlpha = .55; g.lineWidth = 2; g.beginPath(); g.arc(x, y + r * .4, r * 2.2, 0, TAU); g.stroke(); g.globalAlpha = 1; } g.fillStyle = COL.hero; rr(g, x - r * .7, y - r * .5, r * 1.4, r * 1.3, r * .45); g.fill(); g.fillStyle = '#F2C9A0'; g.beginPath(); g.arc(x, y - r * .75, r * .52, 0, TAU); g.fill(); g.fillStyle = '#C9CED8'; g.beginPath(); g.arc(x, y - r * .85, r * .55, Math.PI, TAU); g.fill(); g.fillStyle = '#E04A4A'; g.fillRect(x - r * .06, y - r * 1.6, r * .12, r * .35); }
function icon(g, k, x, y, s, c) { g.save(); g.translate(x, y); g.scale(s / 24, s / 24); g.translate(-12, -12); g.strokeStyle = c; g.lineWidth = 1.8; g.lineCap = g.lineJoin = 'round'; const p = { fire: 'M12 22c4.4 0 7-2.9 7-6.6 0-3.5-2.4-5.4-3.6-8.4-.6 2.2-1.6 3.3-2.9 3.9C12.9 7.6 11.4 4.4 8.6 2c.4 3.6-1.3 5.9-2.6 7.7C4.9 11.3 5 13 5 15.4 5 19.1 7.6 22 12 22z', ice: 'M12 2v20M3.3 7l17.4 10M20.7 7L3.3 17M12 2l-2.5 2.5M12 2l2.5 2.5M12 22l-2.5-2.5M12 22l2.5-2.5', pierce: 'M3 12h16M13 6l6 6-6 6M3 7l4 5-4 5', shield: 'M12 2l8 3v6c0 5-3.4 9.3-8 11-4.6-1.7-8-6-8-11V5zM8.5 12l2.5 2.5 4.5-5' }[k]; g.stroke(new Path2D(p)); g.restore(); }
function card(g, x, y, w, h, k, name, sel, a = 1) { g.save(); g.globalAlpha = a; const c = COL[k]; g.fillStyle = 'rgba(31,49,80,1)'; rr(g, x, y + 5, w, h, 12); g.fill(); g.fillStyle = sel ? '#FFF3C4' : '#FFFFFF'; rr(g, x, y, w, h, 12); g.fill(); g.strokeStyle = sel ? c : '#1F3150'; g.lineWidth = sel ? 3.5 : 2.5; g.stroke(); if (sel) { g.shadowColor = c; g.shadowBlur = 24; g.stroke(); g.shadowBlur = 0; } g.fillStyle = '#4FB6FF'; rr(g, x + 10, y + 10, 30, 15, 7); g.fill(); txt(g, '희귀', x + 25, y + 17.5, 9, '#fff', 800, 'center'); g.fillStyle = 'rgba(31,49,80,.07)'; g.beginPath(); g.arc(x + w / 2, y + h * .42, w * .2, 0, TAU); g.fill(); icon(g, k, x + w / 2, y + h * .42, w * .22, c); txt(g, name, x + w / 2, y + h * .74, Math.max(11, w * .12), '#1F3150', 800, 'center'); g.restore(); }

const anims = {
  // cover: hero kiting slimes; attack changes as cards picked on the wave bar
  cover(g, W, H, t) {
    floor(g, W, H); const T = t % 26, wave = Math.min(15, Math.floor(T / 1.6) + 1);
    const picks = [0, 3, 7, 11].filter(w => wave > w).length, kinds = ['base', 'ice', 'fire', 'pierce'];
    const cur = kinds[Math.min(picks, 3)], col = COL[cur];
    const cx = W * .5 + Math.cos(t * .45) * W * .16, cy = H * .46 + Math.sin(t * .9) * H * .1;
    for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + t * .25, d = W * (.2 + .05 * Math.sin(t + i)); const x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d * .7; slime(g, x, y, W * .028, COL.slime[i % 3], t, picks >= 1 && i % 3 === 0);
      if ((Math.floor(t * 3) + i) % 9 === 0) { g.strokeStyle = col; g.lineWidth = picks >= 3 ? 4 : 2.5; g.globalAlpha = .9; g.beginPath(); g.moveTo(cx, cy - 10); g.lineTo(x, y); g.stroke(); g.globalAlpha = 1; if (picks >= 2) { g.fillStyle = 'rgba(255,154,74,.35)'; g.beginPath(); g.arc(x, y, W * .045 * (1 + Math.sin(t * 9) * .2), 0, TAU); g.fill(); } } }
    hero(g, cx, cy, W * .03, picks ? col : null);
    // wave bar
    const bx = W * .08, bw = W * .84, by = H * .88; g.fillStyle = 'rgba(31,49,80,.15)'; rr(g, bx, by - 4, bw, 8, 4); g.fill(); g.fillStyle = col; rr(g, bx, by - 3, bw * (wave - 1) / 14, 6, 3); g.fill();
    [0, 3, 7, 11].forEach((w, i) => { const x = bx + bw * w / 14; g.fillStyle = wave > w ? COL[kinds[i + 1] || 'pierce'] : '#C9D4E5'; g.save(); g.translate(x, by); g.rotate(Math.PI / 4); g.fillRect(-6, -6, 12, 12); g.restore(); });
    g.fillStyle = COL.boss; g.beginPath(); g.arc(bx + bw, by, 7, 0, TAU); g.fill();
    txt(g, wave === 15 ? '보스' : `웨이브 ${wave} / 15`, bx, by - 22, 13, COL.ink, 700);
    // card pop at pick moments
    [0, 3, 7, 11].forEach((w, i) => { const tt = T - w * 1.6; if (tt > 0 && tt < 1.4) { const a = tt < .2 ? tt / .2 : tt > 1.1 ? (1.4 - tt) / .3 : 1, cw = W * .13, chh = cw * 1.35, sx = W / 2 - cw * 1.6, y = H * .2; const k = ['ice', 'fire', 'pierce']; k.forEach((kk, j) => card(g, sx + j * cw * 1.1, y - (j === [0, 1, 2, 2][i] ? 8 : 0), cw, chh, kk, { ice: '서리 칼날', fire: '불씨', pierce: '꿰뚫는 화살' }[kk], j === [0, 1, 2, 2][i] && tt > .5, a)); } });
  },
  // 3-1: chapter push vs auto farm
  farm(g, W, H, t) {
    g.fillStyle = COL.night; g.fillRect(0, 0, W, H);
    const half = H / 2, L = [['챕터 공략', '못 깬 챕터 13', half * .5], ['자동 파밍', '깬 챕터 12, 같은 빌드로 반복', half * 1.5]];
    g.strokeStyle = 'rgba(31,49,80,.12)'; g.lineWidth = 2; g.setLineDash([8, 8]); g.beginPath(); g.moveTo(W * .06, half); g.lineTo(W * .94, half); g.stroke(); g.setLineDash([]);
    L.forEach(([a, b, y], li) => { txt(g, a, W * .06, y - H * .16, 15, COL.ink, 700); txt(g, b, W * .06 + g.measureText(a).width + 12, y - H * .16, 12.5, COL.mute, 500); });
    // lane 1: path with 4 pick nodes and boss
    { const y = half * .55, x0 = W * .08, x1 = W * .9, T = (t % 9) / 9, p = ease(Math.min(T / .85, 1));
      g.strokeStyle = 'rgba(31,49,80,.15)'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(x0, y); g.lineTo(x1, y); g.stroke();
      g.strokeStyle = COL.ice; g.beginPath(); g.moveTo(x0, y); g.lineTo(x0 + (x1 - x0) * p, y); g.stroke();
      [0, 3, 7, 11].forEach((w, i) => { const x = x0 + (x1 - x0) * w / 15, done = p >= w / 15; g.save(); g.translate(x, y); g.rotate(Math.PI / 4); g.fillStyle = done ? COL.amber : '#C9D4E5'; g.fillRect(-7, -7, 14, 14); g.restore(); if (done && p - w / 15 < .06) { g.strokeStyle = COL.amber; g.globalAlpha = 1 - (p - w / 15) / .06; g.beginPath(); g.arc(x, y, 12 + (p - w / 15) * 300, 0, TAU); g.stroke(); g.globalAlpha = 1; } });
      g.fillStyle = p >= .99 ? '#7A2230' : COL.boss; g.beginPath(); g.arc(x1, y, 11, 0, TAU); g.fill(); txt(g, '보스', x1, y + 26, 11.5, COL.mute, 600, 'center');
      hero(g, x0 + (x1 - x0) * p, y - 4, W * .022);
      if (T > .88) { g.globalAlpha = Math.min(1, (T - .88) / .05); rr(g, x1 - 120, y - 58, 104, 28, 14); g.fillStyle = COL.amber; g.fill(); txt(g, '챕터 14 열림', x1 - 68, y - 44, 12, '#1F3150', 800, 'center'); g.globalAlpha = 1; }
      txt(g, '증강체 4번 직접 고름', x0, y + 26, 11.5, COL.amber, 600); }
    // lane 2: loop
    { const cx = W * .3, cy = half * 1.55, r = Math.min(W, H) * .13;
      g.strokeStyle = 'rgba(46,168,240,.55)'; g.lineWidth = 4; g.setLineDash([8, 8]); g.lineDashOffset = -t * 30; g.beginPath(); g.ellipse(cx, cy, r * 1.6, r, 0, 0, TAU); g.stroke(); g.setLineDash([]);
      const a = t * 1.4; hero(g, cx + Math.cos(a) * r * 1.6, cy + Math.sin(a) * r - 4, W * .02, COL.ice);
      txt(g, '저장한 빌드', cx, cy - 6, 12.5, COL.ink, 700, 'center'); icon(g, 'ice', cx - 20, cy + 14, 14, COL.ice); icon(g, 'fire', cx, cy + 14, 14, COL.fire); icon(g, 'pierce', cx + 20, cy + 14, 14, COL.pierce);
      const gold = Math.floor(t * 37) % 100000; txt(g, '골드', W * .62, cy - 16, 12, COL.mute, 600); txt(g, (12000 + gold * 13).toLocaleString(), W * .62, cy + 10, 24, COL.amber, 800);
      for (let i = 0; i < 4; i++) { const tt = (t * .8 + i * .25) % 1; g.globalAlpha = 1 - tt; txt(g, '+13', W * .8, cy + 10 - tt * 40, 13, COL.amber, 800, 'center'); } g.globalAlpha = 1; }
  },
  // 3-2: choosing by weakness, reroll
  pick(g, W, H, t) {
    floor(g, W, H); const T = t % 7;
    rr(g, W * .5 - 112, H * .08, 224, 34, 17); g.fillStyle = '#FFFFFF'; g.fill(); g.lineWidth = 2.5; g.strokeStyle = '#1F3150'; g.stroke();
    icon(g, 'ice', W * .5 - 88, H * .08 + 17, 16, COL.ice); txt(g, '이번 챕터 보스의 약점: 냉기', W * .5 + 12, H * .08 + 17, 12.5, COL.ink, 700, 'center');
    const flipT = T > 1.6 && T < 2.2, after = T >= 2.2, chosen = T > 3.2;
    const set = [['pierce', '부채꼴 사격'], after ? ['ice', '서리 폭발'] : ['fire', '운석'], ['shield', '수호 결계']];
    const cw = W * .2, chh = cw * 1.3, sx = W / 2 - cw * 1.6, y = H * .22;
    set.forEach(([k, n], j) => {
      const cx = sx + j * cw * 1.1, sel = chosen && j === 1, flip = j === 1 && flipT ? Math.abs(Math.cos((T - 1.6) / .6 * Math.PI)) : 1;
      g.save(); g.translate(cx + cw / 2, 0); g.scale(flip, 1); card(g, -cw / 2, y - (sel ? 12 : 0), cw, chh, k, n, sel, !chosen || sel ? 1 : .45); g.restore();
      const used = j === 1 && T > 1.6, by = y + chh + 18, hot = j === 1 && T > 1.1 && T < 1.6;
      g.globalAlpha = used ? .35 : 1; g.fillStyle = '#1F3150'; rr(g, cx + cw / 2 - 30, by + 3, 60, 24, 12); g.fill(); g.fillStyle = hot ? '#FFE27A' : '#FFC93C'; rr(g, cx + cw / 2 - 30, by, 60, 24, 12); g.fill(); g.strokeStyle = '#1F3150'; g.lineWidth = 2; g.stroke();
      txt(g, used ? '리롤 0' : '리롤 1', cx + cw / 2, by + 12.5, 11, '#1F3150', 800, 'center'); g.globalAlpha = 1;
    });
    txt(g, chosen ? '약점에 맞는 카드를 골랐습니다' : after ? '그 카드 한 장만 바뀌었습니다' : '가운데 카드만 리롤합니다', W / 2, H * .92, 13, chosen ? COL.ice : COL.mute, 700, 'center');
  },
  // 3-3: time ratio 10s vs 2min
  time(g, W, H, t) {
    g.fillStyle = COL.night; g.fillRect(0, 0, W, H);
    const x0 = W * .07, x1 = W * .93, y = H * .5, total = 9.3; // 10s pick + 2min watch repeated (scaled)
    const segs = [[0, .35, 'p'], [.35, 2.6, 'w'], [2.6, 2.95, 'p'], [2.95, 5.2, 'w'], [5.2, 5.55, 'p'], [5.55, 7.8, 'w'], [7.8, 8.15, 'p'], [8.15, 9.3, 'w']];
    const T = (t * .9) % (total + 1.2), cur = Math.min(T, total);
    segs.forEach(([a, b, k]) => { const xa = x0 + (x1 - x0) * a / total, xb = x0 + (x1 - x0) * b / total; g.fillStyle = k === 'p' ? COL.amber : 'rgba(46,168,240,.18)'; rr(g, xa, y - 14, xb - xa - 2, 28, 6); g.fill(); const done = Math.min(Math.max((cur - a) / (b - a), 0), 1); if (k === 'w' && done > 0) { g.fillStyle = 'rgba(46,168,240,.75)'; rr(g, xa, y - 14, (xb - xa - 2) * done, 28, 6); g.fill(); } });
    const xc = x0 + (x1 - x0) * cur / total; g.fillStyle = '#1F3150'; g.fillRect(xc - 1, y - 30, 2, 60); g.beginPath(); g.arc(xc, y - 32, 5, 0, TAU); g.fill();
    const inPick = segs.some(([a, b, k]) => k === 'p' && cur >= a && cur < b);
    // labels for first pair
    const xa = x0, xb = x0 + (x1 - x0) * .35 / total, xw = x0 + (x1 - x0) * 2.6 / total;
    txt(g, '10초', xa, y - 62, 22, COL.amber, 800); txt(g, '고르기', xa + 52, y - 61, 12.5, COL.mute, 600);
    g.strokeStyle = 'rgba(255,159,28,.8)'; g.lineWidth = 1; g.beginPath(); g.moveTo(xa + 8, y - 46); g.lineTo(xa + 8, y - 18); g.stroke();
    txt(g, '약 2분', (xb + xw) / 2, y + 52, 22, COL.ice, 800, 'center'); txt(g, '고른 효과를 지켜보기, 3~4웨이브', (xb + xw) / 2, y + 78, 12.5, COL.mute, 600, 'center');
    g.strokeStyle = 'rgba(46,168,240,.8)'; g.beginPath(); g.moveTo((xb + xw) / 2, y + 18); g.lineTo((xb + xw) / 2, y + 36); g.stroke();
    txt(g, inPick ? '증강체 선택 중' : '자동전투 진행 중', W / 2, H * .14, 15, inPick ? COL.amber : COL.ink, 700, 'center');
    txt(g, '보스', x1, y - 34, 12, COL.mute, 600, 'right');
  }
};
// setup canvases
const items = [...document.querySelectorAll('canvas[data-anim]')].map(c => ({ c, g: c.getContext('2d'), f: anims[c.dataset.anim], on: false }));
function size() { items.forEach(o => { const r = o.c.getBoundingClientRect(), d = Math.min(devicePixelRatio, 2); o.c.width = r.width * d; o.c.height = r.height * d; o.W = r.width; o.H = r.height; o.d = d; }); }
addEventListener('resize', size); size();
const io = new IntersectionObserver(es => es.forEach(e => { const o = items.find(i => i.c === e.target); o.on = e.isIntersecting; }), { threshold: .05 });
items.forEach(o => io.observe(o.c));
const t0 = performance.now();
function loop(now) { const t = reduce ? 4 : (now - t0) / 1000; items.forEach(o => { if (!o.on && !reduce) return; const w = o.c.getBoundingClientRect().width; if (w && Math.abs(w - (o.W || 0)) > 1) size(); o.g.setTransform(o.d, 0, 0, o.d, 0, 0); o.f(o.g, o.W, o.H, t); }); if (!reduce) requestAnimationFrame(loop); }
document.fonts.ready.then(() => requestAnimationFrame(loop));
})();

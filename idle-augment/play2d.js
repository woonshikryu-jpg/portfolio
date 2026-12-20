/* 증강체 기획서 프로토타입: 샘플 챕터 「잿불의 숲」
   소울 스트라이크식 탑다운 방치형 전투. 규칙은 기획서 3-2, 3-5, 4-3과 상세 기획서(샘플 챕터)를 따른다. 수치는 프로토타입용 예시. */
(() => {
'use strict';
const Q = new URLSearchParams(location.search);
const AUTO = Q.has('auto'), FAST = +(Q.get('fast') || 0);
const W = 1280, H = 720, WW = 2600, WH = 1700;
const cv = document.getElementById('cv'), cx = cv.getContext('2d');
const $ = id => document.getElementById(id);
const rnd = (a, b) => a + Math.random() * (b - a);
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

function fit() { const s = Math.min(innerWidth / W, innerHeight / H); $('stage').style.transform = `scale(${s})`; }
addEventListener('resize', fit); fit();

/* ---------- 그림 ---------- */
const IMG = {};
['hero','ally_mage','ally_archer','merc_ice','ember_spirit','fire_golem','fire_archer','ash_bat','boss_ember_lord',
 'obj_bush','obj_bush_fire','obj_puddle','obj_puddle_ice',
 'icon_atk','icon_aspd','icon_crit','icon_hp','icon_frost_blade','icon_ember','icon_chain_lightning','icon_pierce','icon_slash_wave',
 'icon_barrier','icon_frost_spear','icon_fire_storm','icon_merc'].forEach(n => { const im = new Image(); im.src = `img2d/web/${n}.webp`; IMG[n] = im; });

/* ---------- 바닥 (한 번만 그림) ---------- */
const ground = document.createElement('canvas'); ground.width = WW; ground.height = WH;
(() => {
  const g = ground.getContext('2d');
  g.fillStyle = '#6fae3c'; g.fillRect(0, 0, WW, WH);
  for (let i = 0; i < 900; i++) { g.fillStyle = Math.random() < .5 ? 'rgba(90,150,45,.35)' : 'rgba(140,200,80,.25)'; g.beginPath(); g.ellipse(rnd(0, WW), rnd(0, WH), rnd(20, 90), rnd(12, 50), rnd(0, 3), 0, 7); g.fill(); }
  for (let i = 0; i < 38; i++) {
    const x = rnd(100, WW - 100), y = rnd(100, WH - 100), r = rnd(60, 170);
    g.fillStyle = 'rgba(184,140,92,.85)';
    for (let k = 0; k < 7; k++) { g.beginPath(); g.ellipse(x + rnd(-r, r) * .6, y + rnd(-r, r) * .4, r * rnd(.4, .8), r * rnd(.25, .5), rnd(0, 3), 0, 7); g.fill(); }
    g.fillStyle = 'rgba(150,110,70,.35)';
    for (let k = 0; k < 20; k++) { g.beginPath(); g.arc(x + rnd(-r, r) * .7, y + rnd(-r, r) * .4, rnd(2, 5), 0, 7); g.fill(); }
  }
  for (let i = 0; i < 1400; i++) {
    const x = rnd(0, WW), y = rnd(0, WH); g.strokeStyle = Math.random() < .5 ? '#4f8f2c' : '#8fcf55'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x - 3, y - 9); g.moveTo(x, y); g.lineTo(x + 3, y - 8); g.stroke();
  }
  for (let i = 0; i < 160; i++) { g.fillStyle = ['#fff6d6','#ffd1e3','#fff07a'][i % 3]; g.beginPath(); g.arc(rnd(0, WW), rnd(0, WH), 3, 0, 7); g.fill(); }
  const vg = g.createRadialGradient(WW / 2, WH / 2, 500, WW / 2, WH / 2, 1500); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(20,40,10,.45)');
  g.fillStyle = vg; g.fillRect(0, 0, WW, WH);
})();

/* ---------- 증강체 카드 (상세 기획서 5장) ---------- */
const CARDS = {
  atk:   {g:'n', name:'날 선 칼날', icon:'icon_atk', desc:'파티의 공격력이 오릅니다', v:8},
  aspd:  {g:'n', name:'빠른 손', icon:'icon_aspd', desc:'파티의 공격 속도가 오릅니다', v:8},
  crit:  {g:'n', name:'급소 찌르기', icon:'icon_crit', desc:'치명타 확률이 오릅니다', v:8},
  hp:    {g:'n', name:'단단한 몸', icon:'icon_hp', desc:'파티의 최대 체력이 오릅니다', v:8},
  frost: {g:'r', name:'서리 칼날', icon:'icon_frost_blade', desc:'공격에 냉기가 쌓이면 적이 얼어붙습니다. 물웅덩이를 얼립니다', v:16, el:'frost'},
  ember: {g:'r', name:'불씨', icon:'icon_ember', desc:'공격에 화상이 붙고 쌓이면 폭발합니다. 풀숲에 불이 번집니다', v:16, el:'fire'},
  chain: {g:'r', name:'연쇄 번개', icon:'icon_chain_lightning', desc:'공격이 근처 적에게 튑니다. 물웅덩이를 타고 퍼집니다', v:16, el:'bolt'},
  pierce:{g:'r', name:'꿰뚫는 화살', icon:'icon_pierce', desc:'화살과 마법이 적을 꿰뚫고 뒤의 적까지 맞힙니다', v:16},
  wave:  {g:'r', name:'베기 파동', icon:'icon_slash_wave', desc:'근접 공격이 끝날 때 파동이 나가 멀리 있는 적까지 벱니다', v:16},
  guard: {g:'r', name:'수호 결계', icon:'icon_barrier', desc:'동료들이 번갈아 파티에 보호막을 겁니다', v:16},
  merc:  {g:'r', name:'용병 카드', icon:'icon_merc', desc:'냉기 기사가 이 전투에만 합류합니다', v:16, el:'frost', merc:1},
  spear: {g:'l', name:'혹한의 창', icon:'icon_frost_spear', desc:'관통하는 얼음 창이 적과 바닥을 얼립니다', v:28, el:'frost'},
  storm: {g:'l', name:'화염 폭풍', icon:'icon_fire_storm', desc:'범위 공격이 화염 회오리가 됩니다. 풀숲 전체에 불이 번집니다', v:28, el:'fire'},
};
const POOL = {n:['atk','aspd','crit','hp'], r:['frost','ember','chain','pierce','wave','guard','merc'], l:['spear','storm','merc']};
const GNAME = {n:'일반', r:'희귀', l:'전설'};
const FLOW = {n:['n','n','r','r'], r:['r','n','n','r'], l:['l','n','n','n']};
const BOOST = [1, 1.2, 1.35, 1.5];
const PICK_AFTER = {3:1, 7:2, 11:3};

/* ---------- 적 ---------- */
const FOE = {
  ember_spirit:{hp:34, dps:5, sp:72, sz:44, r:16},
  fire_golem:{hp:900, dps:22, sp:42, sz:104, r:40, elite:1},
  fire_archer:{hp:90, dps:0, sp:60, sz:62, r:20, ranged:1},
  ash_bat:{hp:46, dps:4, sp:110, sz:50, r:18, fly:1},
  boss_ember_lord:{hp:13000, dps:12, sp:26, sz:250, r:90, boss:1},
};
function waveFoes(w) {
  if (w <= 3) return [['ember_spirit', 26 + w * 6]];
  if (w <= 7) return [['ember_spirit', 38], ['fire_golem', w === 5 || w === 7 ? 2 : 0]];
  if (w <= 11) return [['ember_spirit', 30], ['ash_bat', 10], ['fire_archer', 5]];
  if (w <= 14) return [['ember_spirit', 44], ['ash_bat', 10], ['fire_archer', 3], ['fire_golem', w === 14 ? 2 : 1]];
  return [['boss_ember_lord', 1], ['ember_spirit', 16]];
}

/* ---------- 상태 ---------- */
let S;
function reset() {
  S = {state:'start', wave:0, t:0, fightT:0, bossT:0, speed:FAST || 1, queue:[], spawnT:0,
    party:[], enemies:[], props:[], shots:[], fx:[], texts:[], bolts:[],
    aug:[], flow:null, pickIdx:0, cam:{x:WW / 2 - W / 2, y:WH / 2 - H / 2},
    hp:2800, hpMax:2800, shield:0, guardT:0, stormT:0, mul:{atk:1, spd:1, crit:.05, hp:1}, el:{}, has:{},
    stats:{fieldFire:0, fieldIce:0, fieldBolt:0, freezes:0, explodes:0, kills:0}, phase2:false, enraged:false, won:false, slotFlash:[0,0,0,0]};
  S.party = [
    {k:'hero', x:WW / 2, y:WH / 2, sz:92, cd:0, rate:.55, dmg:26, kind:'slash', reach:110, bob:0, ox:0, oy:0},
    {k:'ally_archer', x:WW / 2 - 60, y:WH / 2 + 40, sz:80, cd:.3, rate:.7, dmg:18, kind:'arrow', bob:1.3, ox:-62, oy:38},
    {k:'ally_mage', x:WW / 2 + 55, y:WH / 2 + 45, sz:80, cd:.6, rate:1.2, dmg:24, kind:'orb', bob:2.1, ox:60, oy:42},
  ];
  S.hero = S.party[0]; S.hero.tgt = {x:WW / 2, y:WH / 2}; S.hero.retT = 0; S.hero.face = 1;
  const spots = [[.3,.3],[.7,.28],[.22,.62],[.5,.72],[.8,.66],[.42,.42],[.62,.5],[.35,.85],[.88,.4],[.12,.4],[.55,.2],[.7,.85]];
  spots.forEach((p, i) => S.props.push({k:i % 2 ? 'obj_puddle' : 'obj_bush', x:p[0] * WW, y:p[1] * WH, on:false, t:0, cd:0}));
}
reset();

function startWave() {
  S.wave++;
  S.queue = [];
  waveFoes(S.wave).forEach(([k, c]) => { for (let i = 0; i < c; i++) S.queue.push(k); });
  if (S.wave === 15) S.queue.sort((a, b) => (b === 'boss_ember_lord') - (a === 'boss_ember_lord'));
  else S.queue.sort(() => Math.random() - .5);
  S.spawnT = 0; S.state = 'fight';
  updWaves();
  if (S.wave === 15) { $('bossbox').style.display = 'block'; toast('보스: 잿불 군주', '약점은 냉기입니다. 체력 50%에서 숲에 불을 지릅니다'); }
  else if (S.wave === 8) toast('궁수와 공중 적', '멀리서 쏘는 적이 나옵니다. 관통 공격과 원거리 공격이 빛납니다');
  else if (S.wave === 4) toast('정예 몬스터 화염 골렘', '단단한 적이 나옵니다. 냉기로 얼리거나 화상으로 태워 보세요');
}
function spawnFoe(k) {
  const f = FOE[k], a = Math.random() * Math.PI * 2, d = f.boss ? 420 : rnd(620, 760);
  const x = Math.max(60, Math.min(WW - 60, S.hero.x + Math.cos(a) * d)), y = Math.max(60, Math.min(WH - 60, S.hero.y + Math.sin(a) * d * .75));
  S.enemies.push({k, x, y, hp:f.hp, max:f.hp, ...f, burn:0, burnT:0, chill:0, frozen:0, flash:0, atkT:rnd(.5, 2), bob:rnd(0, 6), lunge:0});
}

/* ---------- 증강체 고르기 ---------- */
function openPick() {
  S.state = 'pick';
  const idx = S.pickIdx;
  if (idx === 0) { const r = Math.random(); S.flow = FLOW[r < .08 ? 'l' : r < .40 ? 'r' : 'n']; }
  const g = S.flow[idx], shown = [];
  S.cardsNow = [0,1,2].map(() => { const k = drawCard(g, shown); shown.push(k); return {k, rr:1}; });
  S.pickTimer = AUTO ? .5 : 10;
  $('pickT').textContent = `증강체 선택 ${idx + 1}/4, ${['챕터 시작', '3웨이브 뒤', '7웨이브 뒤', '11웨이브 뒤'][idx]}`;
  $('pickS').textContent = `같은 ${GNAME[g]} 등급 3장 가운데 1장을 고릅니다. 늦게 받는 증강체일수록 수치가 커집니다(×${BOOST[idx]}).`;
  renderCards(); $('ovPick').classList.add('on');
}
function drawCard(g, exclude) {
  const owned = S.aug.map(a => a.k);
  let c = POOL[g].filter(k => !exclude.includes(k) && !(k === 'merc' && owned.includes('merc')) && (!owned.includes(k) || CARDS[k].g === 'n'));
  if (!c.length) c = POOL[g].filter(k => !exclude.includes(k));
  return c[Math.floor(Math.random() * c.length)];
}
function bestIdx() {   // 테스트용(?best): 냉기 우선
  const sc = k => (CARDS[k].el === 'frost' ? 3 : 0) + (CARDS[k].g === 'n' ? {atk:1, aspd:.9, crit:.7, hp:.4}[k] : 1);
  return S.cardsNow.reduce((b, c, i) => sc(c.k) > sc(S.cardsNow[b].k) ? i : b, 0);
}
function renderCards() {
  const boost = BOOST[S.pickIdx];
  $('cards').innerHTML = S.cardsNow.map((c, i) => { const d = CARDS[c.k];
    return `<div class="cwrap"><div class="card ${d.g}" data-i="${i}"><span class="gr">${GNAME[d.g]}</span><img src="img2d/web/${d.icon}.webp" alt=""><b>${d.name}</b><p>${d.desc}</p>
      <div class="boost">피해 +${Math.round(d.v * boost * 10) / 10}% 상당${boost > 1 ? ` (보정 ×${boost})` : ''}</div></div>
      <button class="rr" data-r="${i}" ${c.rr ? '' : 'disabled'}>리롤 ${c.rr}/1</button></div>`; }).join('');
}
$('cards').addEventListener('click', ev => {
  const r = ev.target.closest('[data-r]');
  if (r) { const c = S.cardsNow[+r.dataset.r]; if (!c.rr) return; c.k = drawCard(CARDS[c.k].g, S.cardsNow.map(x => x.k)); c.rr = 0; renderCards(); return; }
  const card = ev.target.closest('.card'); if (card) choose(+card.dataset.i);
});
function choose(i) {
  const k = S.cardsNow[i].k, c = CARDS[k], boost = BOOST[S.pickIdx], v = c.v * boost / 100;
  S.aug.push({k, boost});
  if (k === 'atk') S.mul.atk += v; else if (k === 'aspd') S.mul.spd += v; else if (k === 'crit') S.mul.crit += v;
  else if (k === 'hp') { S.mul.hp += v; const m = 2800 * S.mul.hp; S.hp += m - S.hpMax; S.hpMax = m; }
  else { S.mul.atk += v * .35; S.has[k] = boost; if (c.el) S.el[c.el] = (S.el[c.el] || 0) + boost; }
  if (k === 'merc') S.party.push({k:'merc_ice', x:S.hero.x + 70, y:S.hero.y - 30, sz:90, cd:0, rate:.8, dmg:24, kind:'slash', reach:95, el:'frost', bob:.7, ox:70, oy:-34, join:1});
  $('ovPick').classList.remove('on');
  S.pickIdx++; renderSlots();
  toast(`${c.name} 획득`, c.desc);
  startWave();
}

/* ---------- 전투 ---------- */
const alive = () => S.enemies.filter(e => e.hp > 0);
const pickEl = () => { const e = Object.keys(S.el); return e.length ? e[Math.floor(Math.random() * e.length)] : null; };
function nearestTo(p, maxD, filter) { let b = null, bd = maxD; for (const e of S.enemies) { if (e.hp <= 0 || (filter && !filter(e))) continue; const d = dist(p, e); if (d < bd) { bd = d; b = e; } } return b; }

function partyAttack(p) {
  const atk = p.dmg * S.mul.atk;
  if (p.kind === 'slash') {
    const t = nearestTo(p, p.reach + 40);
    if (!t) return false;
    const ang = Math.atan2(t.y - p.y, t.x - p.x);
    S.fx.push({type:'slash', x:p.x, y:p.y - 30, a:ang, r:p.reach, t:0, life:.22, c:p.el === 'frost' ? '#bfefff' : '#ffffff'});
    alive().forEach(e => { if (dist(p, e) < p.reach + e.r) hit(e, atk, {el:p.el || pickEl()}); });
    if (p.k === 'hero' && S.has.spear) shoot(p, t, {type:'spear', dmg:atk * .9, el:'frost', pierce:1});
    else if (p.k === 'hero' && S.has.wave) shoot(p, t, {type:'wave', dmg:atk * .7, pierce:1, el:pickEl()});
    p.lunge = .15; return true;
  }
  const t = nearestTo(p, 520);
  if (!t) return false;
  if (p.kind === 'arrow') shoot(p, t, {type:'arrow', dmg:atk, pierce:!!S.has.pierce, el:pickEl()});
  else shoot(p, t, {type:'orb', dmg:atk, splash:85, el:pickEl(), pierce:!!S.has.pierce});
  return true;
}
function shoot(p, t, o) {
  const sy = p.y - 40, ty = t.y - (t.fly ? 30 : 20), d = Math.hypot(t.x - p.x, ty - sy) || 1, sp = o.type === 'wave' ? 620 : o.type === 'spear' ? 760 : 820;
  S.shots.push({...o, x:p.x, y:sy, vx:(t.x - p.x) / d * sp, vy:(ty - sy) / d * sp, life:.9, hitSet:new Set()});
}
function hit(e, dmg, o = {}) {
  if (e.hp <= 0) return;
  const crit = Math.random() < S.mul.crit;
  let d = dmg * (crit ? 2 : 1);
  if (o.el === 'frost' && e.boss) d *= 1.5;
  if (!e.fly && S.props.some(p => p.k === 'obj_puddle' && p.on && dist(p, e) < 90)) d *= 1.2;
  e.hp -= d; e.flash = .08;
  if (crit || e.boss || e.elite || Math.random() < .5)
    S.texts.push({x:e.x + rnd(-14, 14), y:e.y - e.sz * .8, v:Math.round(d), crit, t:0, c:o.field ? '#ffb347' : o.el === 'frost' ? '#a8e4ff' : o.el === 'fire' ? '#ffa24a' : o.el === 'bolt' ? '#fff36b' : '#ffe15a'});
  if (o.el === 'fire') {
    e.burn++; e.burnT = 3; fieldReact(e, 'fire');
    if (e.burn >= 4) { e.burn = 0; S.stats.explodes++; boom(e.x, e.y - 10, '#ff8a2a', 90, true);
      alive().forEach(o2 => { if (o2 !== e && dist(o2, e) < 100) hit(o2, dmg * 1.2, {}); }); }
  }
  if (o.el === 'frost') {
    fieldReact(e, 'frost');
    e.chill++; if (e.chill >= (e.boss ? 6 : 3)) { e.chill = 0; e.frozen = e.boss ? 1.2 : 2.2; S.stats.freezes++; S.fx.push({type:'ice', x:e.x, y:e.y, t:0, life:.5, r:e.r + 16}); }
  }
  if (o.el === 'bolt' && !o.chain && Math.random() < .45) {
    alive().filter(o2 => o2 !== e && dist(o2, e) < 220).slice(0, 3).forEach(o2 => { zap(e, o2); hit(o2, dmg * .6, {el:'bolt', chain:1}); });
    const pud = S.props.find(p => p.k === 'obj_puddle' && !p.on && dist(p, e) < 240 && p.cd <= 0);
    if (pud) waterArc(pud, dmg);
  }
  if (o.splash) alive().forEach(o2 => { if (o2 !== e && dist(o2, e) < o.splash) hit(o2, dmg * .5, {}); });
  if (e.hp <= 0) killed(e);
}
function killed(e) {
  S.stats.kills++;
  S.fx.push({type:'pop', x:e.x, y:e.y - e.sz * .3, t:0, life:.35, r:e.r * 1.4});
  if (e.boss) { boom(e.x, e.y - 80, '#ffd34d', 260, true); S.won = true; S.state = 'over'; setTimeout(end, 700); }
}

/* ---------- 필드 효과 (본문 4-3) ---------- */
function fieldReact(e, el) {
  if (el === 'fire') { const b = S.props.find(p => p.k === 'obj_bush' && !p.on && dist(p, e) < 120); if (b) igniteBush(b); }
  if (el === 'frost') { const p = S.props.find(q => q.k === 'obj_puddle' && !q.on && dist(q, e) < 130);
    if (p) { p.on = true; p.t = 12; S.stats.fieldIce++; label(p.x, p.y - 60, '물웅덩이가 얼어붙었습니다'); S.fx.push({type:'ice', x:p.x, y:p.y, t:0, life:.6, r:120}); } }
}
function igniteBush(b) { b.on = true; b.t = 7; b.tick = 0; S.stats.fieldFire++; label(b.x, b.y - 110, '풀숲에 불이 번졌습니다'); boom(b.x, b.y - 30, '#ff8a2a', 110, true); }
function waterArc(pud, dmg) {
  pud.cd = 1.5; S.stats.fieldBolt++;
  const list = alive().filter(e => !e.fly && dist(e, pud) < 280);
  list.forEach(e => { zap(pud, e); hit(e, dmg * .7, {el:'bolt', chain:1, field:1}); });
  if (list.length) { label(pud.x, pud.y - 60, '전기가 물웅덩이를 타고 퍼집니다'); boom(pud.x, pud.y, '#fff36b', 140); }
}

/* ---------- 연출 ---------- */
function boom(x, y, c, r = 60, fill) { S.fx.push({type:'boom', x, y, c, r, t:0, life:.45, fill}); }
function zap(a, b) { S.bolts.push({ax:a.x, ay:a.y - 20, bx:b.x, by:b.y - 20, t:.16}); }
function label(x, y, s) { S.texts.push({x, y, v:s, t:0, c:'#ffffff', lab:1}); }
let toastT = 0;
function toast(a, b) { const el = $('toast'); el.innerHTML = a + (b ? `<small>${b}</small>` : ''); el.classList.add('on'); toastT = 2.8; }

/* ---------- 업데이트 ---------- */
function update(dt) {
  if (toastT > 0 && (toastT -= dt) <= 0) $('toast').classList.remove('on');
  if (S.state === 'pick') { if ((S.pickTimer -= dt) <= 0) choose(Q.has('best') ? bestIdx() : Math.floor(Math.random() * 3)); else $('pickTimer').textContent = `${Math.ceil(S.pickTimer)}초 안에 고르지 않으면 한 장을 무작위로 고릅니다`; return; }
  if (S.state !== 'fight' && S.state !== 'over') return;
  S.t += dt;
  if (S.state === 'fight') { S.fightT += dt; if (S.wave === 15) S.bossT += dt; }

  if (S.queue.length && (S.spawnT -= dt) <= 0) { S.spawnT = S.wave === 15 ? .15 : .09; spawnFoe(S.queue.shift()); }
  if (S.wave === 15 && S.state === 'fight' && Math.random() < dt * .3) spawnFoe('ember_spirit');

  heroAI(dt);
  S.party.forEach((p, i) => {
    p.bob += dt * 6; if (p.lunge > 0) p.lunge -= dt; if (p.join > 0) p.join = Math.max(0, p.join - dt);
    if (i > 0) { p.x += (S.hero.x + p.ox - p.x) * Math.min(1, dt * 3); p.y += (S.hero.y + p.oy - p.y) * Math.min(1, dt * 3); }
  });

  const enr = S.enraged ? 2 : 1, h = S.hero;
  alive().forEach(e => {
    e.bob += dt * 7; if (e.flash > 0) e.flash -= dt; if (e.lunge > 0) e.lunge -= dt;
    if (e.burnT > 0) { e.burnT -= dt; if (Math.random() < dt * 2) hit(e, 5 * S.mul.atk, {}); }
    if (e.frozen > 0) { e.frozen -= dt; return; }
    const onIce = !e.fly && S.props.some(p => p.k === 'obj_puddle' && p.on && dist(p, e) < 90);
    const dx = h.x - e.x, dy = h.y - e.y, d = Math.hypot(dx, dy) || 1;
    const want = e.ranged ? 300 : e.boss ? 120 : 34 + e.r;
    if (d > want) { const sp = e.sp * (onIce ? .35 : 1) * dt; e.x += dx / d * sp; e.y += dy / d * sp; }
    else if (e.ranged && d < want - 60) { e.x -= dx / d * e.sp * dt; e.y -= dy / d * e.sp * dt; }
    if (e.ranged) { if ((e.atkT -= dt) <= 0 && d < 520) { e.atkT = 2; S.fx.push({type:'arrowE', x:e.x, y:e.y - 30, tx:h.x, ty:h.y - 30, t:0, life:.4}); dmgParty(14 * enr); } }
    else if (e.boss) bossAct(e, dt, d);
    else if (d < want + 14) dmgParty(e.dps * dt * enr * (onIce ? .6 : 1));
  });
  const list = alive();
  for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
    const a = list[i], b = list[j]; if (!!a.fly !== !!b.fly) continue;
    const dx = b.x - a.x, dy = b.y - a.y, rr = a.r + b.r, d2 = dx * dx + dy * dy;
    if (d2 < rr * rr && d2 > .01) { const d = Math.sqrt(d2), push = (rr - d) / 2, ux = dx / d, uy = dy / d;
      if (!a.boss) { a.x -= ux * push; a.y -= uy * push; } if (!b.boss) { b.x += ux * push; b.y += uy * push; } }
  }

  S.props.forEach(p => {
    if (p.cd > 0) p.cd -= dt;
    if (!p.on) return; p.t -= dt;
    if (p.k === 'obj_bush') {
      if ((p.tick -= dt) <= 0) { p.tick = .5; alive().forEach(e => { if (!e.fly && dist(e, p) < 120) hit(e, 12 * S.mul.atk, {field:1}); }); }
      if (S.phase2 && p.t <= 0) p.t = 1;
    }
    if (p.t <= 0) p.on = false;
  });

  if (S.state === 'fight') S.party.forEach(p => { p.cd -= dt * S.mul.spd; if (p.cd <= 0 && partyAttack(p)) { p.cd = p.rate; flashSlotFor(p); } });
  if (S.has.guard && (S.guardT -= dt) <= 0) { S.guardT = 6; S.shield = 120 * S.has.guard; S.fx.push({type:'shield', t:0, life:.6}); flashSlot('guard'); }
  if (S.has.storm && S.state === 'fight' && (S.stormT -= dt) <= 0) {
    const t = nearestTo(h, 500); if (t) { S.stormT = 4.5; S.fx.push({type:'storm', x:t.x, y:t.y, t:0, life:2.4, tick:0}); flashSlot('storm');
      S.props.filter(p => p.k === 'obj_bush' && !p.on && dist(p, t) < 320).forEach(igniteBush); }
  }
  S.fx.forEach(f => { if (f.type === 'storm') { f.x += (h.x - f.x) * dt * .2; if ((f.tick -= dt) <= 0) { f.tick = .3; alive().forEach(e => { if (dist(e, f) < 140) hit(e, 16 * S.has.storm * S.mul.atk, {el:'fire'}); }); } } });

  S.shots.forEach(s => {
    s.x += s.vx * dt; s.y += s.vy * dt; s.life -= dt;
    for (const e of S.enemies) {
      if (e.hp <= 0 || s.hitSet.has(e)) continue;
      if (Math.hypot(e.x - s.x, e.y - (e.fly ? 30 : 20) - s.y) < e.r + 18) {
        s.hitSet.add(e); hit(e, s.dmg, {el:s.el, splash:s.splash});
        if (s.type === 'spear') fieldReact(e, 'frost');
        if (!s.pierce) { s.life = 0; if (s.splash) boom(s.x, s.y, '#c58cff', s.splash); break; }
      }
    }
    if (s.type === 'spear') { const p = S.props.find(q => q.k === 'obj_puddle' && !q.on && dist(q, s) < 70); if (p) fieldReact(s, 'frost'); }
  });
  S.shots = S.shots.filter(s => s.life > 0);
  S.fx.forEach(f => f.t += dt); S.fx = S.fx.filter(f => f.t < f.life);
  S.texts.forEach(t => t.t += dt); S.texts = S.texts.filter(t => t.t < (t.lab ? 1.6 : .7));
  S.bolts.forEach(b => b.t -= dt); S.bolts = S.bolts.filter(b => b.t > 0);
  S.enemies = S.enemies.filter(e => e.hp > 0);
  S.slotFlash = S.slotFlash.map(v => Math.max(0, v - dt));

  if (S.state === 'fight' && !S.queue.length && !S.enemies.length && S.wave < 15) {
    S.hp = Math.min(S.hpMax, S.hp + S.hpMax * .12);
    if (PICK_AFTER[S.wave] !== undefined) openPick(); else startWave();
  }
  if (S.hp <= 0 && S.state === 'fight') { S.won = false; S.state = 'over'; setTimeout(end, 500); }

  S.cam.x += (h.x - W / 2 - S.cam.x) * Math.min(1, dt * 3); S.cam.y += (h.y - H / 2 - 20 - S.cam.y) * Math.min(1, dt * 3);
  S.cam.x = Math.max(0, Math.min(WW - W, S.cam.x)); S.cam.y = Math.max(0, Math.min(WH - H, S.cam.y));
  hud();
}
function heroAI(dt) {   // 소울 스트라이크식: 몹을 피해 돌며 사냥
  const h = S.hero, near = nearestTo(h, 2000);
  if ((h.retT -= dt) <= 0) {
    h.retT = rnd(.8, 1.4);
    if (!near) h.tgt = {x:WW / 2 + rnd(-300, 300), y:WH / 2 + rnd(-200, 200)};
    else {
      const d = dist(h, near), ang = Math.atan2(near.y - h.y, near.x - h.x), side = Math.random() < .5 ? 1 : -1;
      if (d < 120) h.tgt = {x:h.x - Math.cos(ang) * 140 + Math.cos(ang + side * 1.57) * 120, y:h.y - Math.sin(ang) * 140 + Math.sin(ang + side * 1.57) * 120};
      else if (d > 200) h.tgt = {x:near.x - Math.cos(ang) * 110, y:near.y - Math.sin(ang) * 110};
      else h.tgt = {x:h.x + Math.cos(ang + side * 1.57) * 140, y:h.y + Math.sin(ang + side * 1.57) * 140};
    }
    h.tgt.x = Math.max(160, Math.min(WW - 160, h.tgt.x)); h.tgt.y = Math.max(160, Math.min(WH - 160, h.tgt.y));
  }
  const dx = h.tgt.x - h.x, dy = h.tgt.y - h.y, d = Math.hypot(dx, dy);
  if (d > 6) { const sp = 165 * dt; h.x += dx / d * Math.min(sp, d); h.y += dy / d * Math.min(sp, d); h.moving = true; } else h.moving = false;
  if (Math.abs(dx) > 4) h.face = dx < 0 ? -1 : 1;
}
function dmgParty(d) { if (S.shield > 0) { const a = Math.min(S.shield, d); S.shield -= a; d -= a; } S.hp -= d; }
function bossAct(b, dt, d) {
  const enr = S.enraged ? 2 : 1;
  if (d < 220) dmgParty(b.dps * dt * enr);
  if ((b.atkT -= dt) <= 0) {
    b.atkT = 5; b.lunge = .5;
    S.fx.push({type:'quake', x:b.x, y:b.y, t:0, life:.7, r:260});
    if (dist(b, S.hero) < 320) dmgParty(70 * enr);
    for (let i = 0; i < 4; i++) spawnFoe('ember_spirit');
  }
  if (!S.phase2 && b.hp < b.max * .5) {
    S.phase2 = true; toast('2단계: 숲에 불을 지릅니다', '풀숲이 모두 화염 지대가 됩니다. 얼어붙은 물웅덩이가 불길을 막습니다');
    S.props.filter(p => p.k === 'obj_bush').forEach(igniteBush);
  }
  if (S.phase2) dmgParty((S.props.some(p => p.k === 'obj_puddle' && p.on) ? 4 : 14) * dt * enr);
  if (!S.enraged && S.bossT > 120) { S.enraged = true; toast('분노: 보스의 피해가 2배가 됩니다', '제한 시간 120초가 지났습니다'); }
}
function end() {
  S.state = 'end';
  $('resT').textContent = S.won ? `승리: 보스를 ${S.bossT.toFixed(0)}초 만에 잡았습니다` : '패배: 조금만 더 키우면 깰 수 있습니다';
  $('resL').textContent = S.won
    ? `기획서의 기준 세팅은 보스를 약 90초에 겨우 잡도록 맞춰져 있습니다. 이번 전투에서는 고른 증강체 4개와 필드 효과로 ${S.bossT.toFixed(0)}초 만에 보스를 잡았습니다.`
    : '증강체는 보스를 잡기 위한 전제입니다. 보스 약점(냉기)과 무대에 맞는 증강체를 고르면, 같은 성장으로 한 단계 더 나아갈 수 있습니다.';
  $('resA').innerHTML = S.aug.map(a => `<div><img src="img2d/web/${CARDS[a.k].icon}.webp" alt="">${CARDS[a.k].name}<br><small style="color:#7a8296">${GNAME[CARDS[a.k].g]} ×${a.boost}</small></div>`).join('');
  const st = S.stats;
  $('resList').innerHTML = `<b>필드 효과</b> 풀숲 불길 ${st.fieldFire}번, 얼어붙은 물웅덩이 ${st.fieldIce}번, 물웅덩이 전기 ${st.fieldBolt}번<br><b>속성 효과</b> 빙결 ${st.freezes}번, 화상 폭발 ${st.explodes}번<br><b>처치</b> ${st.kills}마리, <b>전투 시간</b> ${fmt(S.fightT)}`;
  $('ovRes').classList.add('on');
}
const fmt = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

/* ---------- HUD ---------- */
function updWaves() {
  let h = '';
  for (let i = 1; i <= 15; i++) h += `<i class="${i < S.wave ? 'done' : i === S.wave ? 'now' : ''}${[3,7,11].includes(i) ? ' pick' : ''}${i === 15 ? ' boss' : ''}"></i>`;
  $('wrow').innerHTML = h;
  $('wlab').innerHTML = `<b>${S.wave === 15 ? '보스' : '웨이브 ' + Math.max(1, S.wave)}</b> / 15`;
}
function renderSlots() {
  let h = '';
  for (let i = 0; i < 4; i++) { const a = S.aug[i]; h += `<div class="slot${a ? ' on' : ''}">${a ? `<img src="img2d/web/${CARDS[a.k].icon}.webp" alt="">` : `<span>${i + 1}</span>`}</div>`; }
  $('slots').innerHTML = h;
}
function flashSlot(k) { const i = S.aug.findIndex(a => a.k === k); if (i >= 0) S.slotFlash[i] = .3; }
function flashSlotFor(p) {
  if (p.k === 'hero') { if (S.has.spear) flashSlot('spear'); else if (S.has.wave) flashSlot('wave'); }
  if (p.k === 'merc_ice') flashSlot('merc');
  if (p.k === 'ally_archer' && S.has.pierce) flashSlot('pierce');
  ['frost','ember','chain'].forEach(k => { if (S.has[k] && Math.random() < .15) flashSlot(k); });
}
function hud() {
  $('hpbar').style.width = Math.max(0, S.hp / S.hpMax * 100) + '%';
  $('tlab').textContent = `전투 시간 ${fmt(S.fightT)}`;
  document.querySelectorAll('.slot').forEach((el, i) => el.classList.toggle('glow', S.slotFlash[i] > 0));
  const b = S.enemies.find(e => e.boss);
  if (b) { $('bossbar').style.width = Math.max(0, b.hp / b.max * 100) + '%'; $('bosst').textContent = S.enraged ? '분노' : `남은 시간 ${Math.max(0, 120 - S.bossT).toFixed(0)}초`; }
}

/* ---------- 그리기 ---------- */
function spr(name, x, y, sz, o = {}) {
  const im = IMG[name]; if (!im.complete || !im.naturalWidth) return;
  const h = sz, w = im.naturalWidth * sz / im.naturalHeight;
  cx.save();
  if (o.alpha !== undefined) cx.globalAlpha = o.alpha;
  if (o.filter) cx.filter = o.filter;
  cx.translate(x, y); if (o.flip) cx.scale(-1, 1);
  cx.drawImage(im, -w / 2, -h, w, h);
  cx.restore();
}
function shadow(x, y, r) { cx.fillStyle = 'rgba(30,50,15,.3)'; cx.beginPath(); cx.ellipse(x, y, r, r * .38, 0, 0, Math.PI * 2); cx.fill(); }
function draw() {
  cx.save(); cx.translate(-Math.round(S.cam.x), -Math.round(S.cam.y));
  cx.drawImage(ground, 0, 0);
  S.props.filter(p => p.k === 'obj_puddle').forEach(p => spr(p.on ? 'obj_puddle_ice' : 'obj_puddle', p.x, p.y + 22, 50));
  if (S.phase2) S.props.filter(p => p.k === 'obj_bush').forEach(p => { cx.save(); cx.globalAlpha = .28 + Math.sin(S.t * 6) * .06; cx.fillStyle = '#ff5a1f'; cx.beginPath(); cx.ellipse(p.x, p.y, 170, 70, 0, 0, 7); cx.fill(); cx.restore(); });
  const L = [];
  S.props.filter(p => p.k === 'obj_bush').forEach(p => L.push({y:p.y, d:() => spr(p.on ? 'obj_bush_fire' : 'obj_bush', p.x, p.y + 10, p.on ? 100 : 84)}));
  S.party.forEach(p => L.push({y:p.y, d:() => {
    shadow(p.x, p.y, p.sz * .32);
    if (p.k === 'hero') aura(p);
    const by = Math.sin(p.bob) * (p.k === 'hero' && S.hero.moving ? 4 : 2);
    spr(p.k, p.x + (p.lunge > 0 ? 6 * (p.face || 1) : 0), p.y + by, p.sz, {alpha:p.join ? 1 - p.join : 1, flip:p.k === 'hero' && p.face < 0});
  }}));
  S.enemies.forEach(e => L.push({y:e.y, d:() => {
    const by = Math.sin(e.bob) * (e.fly ? 8 : 2), fy = e.fly ? -40 : 0;
    shadow(e.x, e.y, e.r * 1.1);
    let f;
    if (e.frozen > 0) f = 'saturate(.3) brightness(1.4) sepia(.6) hue-rotate(160deg)';
    else if (e.flash > 0) f = 'brightness(2.4)';
    spr(e.k, e.x, e.y + by + fy + (e.lunge > 0 ? -10 : 0), e.sz * (e.lunge > 0 ? 1.06 : 1), {filter:f, flip:e.x < S.hero.x && !e.boss});
    if (e.burnT > 0 && !e.boss) { cx.save(); cx.globalAlpha = .5; cx.fillStyle = '#ff7a2a'; cx.beginPath(); cx.arc(e.x, e.y - e.sz * .4 + fy, e.r * .7 + Math.sin(S.t * 20) * 2, 0, 7); cx.fill(); cx.restore(); }
    if (e.elite || (e.hp < e.max && !e.boss)) { const w = e.elite ? 80 : 34; cx.fillStyle = 'rgba(0,0,0,.5)'; cx.fillRect(e.x - w / 2, e.y + 6, w, 5); cx.fillStyle = '#ff5a5a'; cx.fillRect(e.x - w / 2, e.y + 6, w * Math.max(0, e.hp / e.max), 5); }
  }}));
  L.sort((a, b) => a.y - b.y).forEach(o => o.d());

  S.shots.forEach(s => {
    cx.save(); cx.translate(s.x, s.y); cx.rotate(Math.atan2(s.vy, s.vx));
    const col = s.el === 'frost' ? '#a8e4ff' : s.el === 'fire' ? '#ff8a2a' : s.el === 'bolt' ? '#fff36b' : '#ffffff';
    if (s.type === 'arrow') { cx.strokeStyle = s.pierce ? '#ffe680' : '#6b4a2a'; cx.lineWidth = 3; cx.beginPath(); cx.moveTo(-26, 0); cx.lineTo(8, 0); cx.stroke(); cx.fillStyle = col; cx.beginPath(); cx.moveTo(14, 0); cx.lineTo(4, -5); cx.lineTo(4, 5); cx.fill(); }
    else if (s.type === 'orb') { const g = cx.createRadialGradient(0, 0, 2, 0, 0, 16); g.addColorStop(0, '#fff'); g.addColorStop(.4, s.el ? col : '#c58cff'); g.addColorStop(1, 'rgba(160,90,255,0)'); cx.fillStyle = g; cx.beginPath(); cx.arc(0, 0, 16, 0, 7); cx.fill(); }
    else if (s.type === 'wave') { cx.strokeStyle = s.el ? col : 'rgba(225,245,255,.95)'; cx.lineWidth = 8; cx.lineCap = 'round'; cx.beginPath(); cx.arc(-18, 0, 40, -1.1, 1.1); cx.stroke(); }
    else if (s.type === 'spear') { cx.fillStyle = '#c8f2ff'; cx.strokeStyle = '#3b8fd1'; cx.lineWidth = 3; cx.beginPath(); cx.moveTo(30, 0); cx.lineTo(-8, -8); cx.lineTo(-34, 0); cx.lineTo(-8, 8); cx.closePath(); cx.fill(); cx.stroke(); }
    cx.restore();
  });
  S.bolts.forEach(b => { cx.save(); cx.strokeStyle = '#fff36b'; cx.shadowColor = '#fff36b'; cx.shadowBlur = 10; cx.lineWidth = 3; cx.beginPath(); cx.moveTo(b.ax, b.ay);
    for (let i = 1; i < 6; i++) { const t = i / 6; cx.lineTo(b.ax + (b.bx - b.ax) * t + rnd(-14, 14), b.ay + (b.by - b.ay) * t + rnd(-14, 14)); } cx.lineTo(b.bx, b.by); cx.stroke(); cx.restore(); });
  S.fx.forEach(f => {
    const k = f.t / f.life;
    cx.save();
    if (f.type === 'slash') { cx.globalAlpha = 1 - k; cx.strokeStyle = f.c; cx.lineWidth = 10 * (1 - k) + 2; cx.lineCap = 'round'; cx.beginPath(); cx.arc(f.x, f.y, f.r * (.7 + k * .3), f.a - 1.2, f.a + 1.2); cx.stroke(); }
    if (f.type === 'boom') { cx.globalAlpha = (1 - k) * (f.fill ? .55 : 1); if (f.fill) { const g = cx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r * (.4 + k)); g.addColorStop(0, '#fff6c0'); g.addColorStop(.5, f.c); g.addColorStop(1, 'rgba(255,120,40,0)'); cx.fillStyle = g; cx.beginPath(); cx.arc(f.x, f.y, f.r * (.4 + k), 0, 7); cx.fill(); }
      else { cx.strokeStyle = f.c; cx.lineWidth = 5 * (1 - k) + 1; cx.beginPath(); cx.arc(f.x, f.y, f.r * (.3 + k), 0, 7); cx.stroke(); } }
    if (f.type === 'pop') { cx.globalAlpha = 1 - k; cx.fillStyle = '#ffffff'; for (let i = 0; i < 6; i++) { const a = i * 1.05; cx.beginPath(); cx.arc(f.x + Math.cos(a) * f.r * k, f.y + Math.sin(a) * f.r * k * .6, 4 * (1 - k) + 1, 0, 7); cx.fill(); } }
    if (f.type === 'ice') { cx.globalAlpha = 1 - k; cx.strokeStyle = '#d6f4ff'; cx.lineWidth = 3; for (let i = 0; i < 8; i++) { const a = i * .785; cx.beginPath(); cx.moveTo(f.x, f.y - 10); cx.lineTo(f.x + Math.cos(a) * f.r * (.5 + k * .5), f.y - 10 + Math.sin(a) * f.r * .5 * (.5 + k * .5)); cx.stroke(); } }
    if (f.type === 'storm') { cx.globalAlpha = .85 * (1 - Math.max(0, k - .8) * 5);
      for (let i = 0; i < 7; i++) { const yy = f.y - i * 26, rr = 34 + i * 12; cx.strokeStyle = i % 2 ? '#ffb347' : '#ff5a1f'; cx.lineWidth = 6; cx.beginPath(); cx.ellipse(f.x + Math.sin(S.t * 9 + i) * 10, yy, rr, rr * .34, 0, S.t * 7 + i, S.t * 7 + i + 4.2); cx.stroke(); } }
    if (f.type === 'quake') { cx.globalAlpha = (1 - k) * .6; cx.fillStyle = '#ff6a2a'; cx.beginPath(); cx.ellipse(f.x, f.y, f.r * k, f.r * k * .45, 0, 0, 7); cx.fill(); }
    if (f.type === 'arrowE') { cx.strokeStyle = '#ff6a2a'; cx.lineWidth = 4; const x = f.x + (f.tx - f.x) * k, y = f.y + (f.ty - f.y) * k; cx.beginPath(); cx.moveTo(x, y); cx.lineTo(x - (f.tx - f.x) * .06, y - (f.ty - f.y) * .06); cx.stroke(); }
    if (f.type === 'shield') { cx.globalAlpha = .45 * (1 - k); cx.fillStyle = '#ffd34d'; cx.beginPath(); cx.arc(S.hero.x, S.hero.y - 30, 130, 0, 7); cx.fill(); }
    cx.restore();
  });
  if (S.shield > 0) { cx.save(); cx.globalAlpha = .3 + Math.sin(S.t * 4) * .06; cx.strokeStyle = '#ffd34d'; cx.lineWidth = 4; cx.beginPath(); cx.arc(S.hero.x, S.hero.y - 30, 125, 0, 7); cx.stroke(); cx.restore(); }
  S.texts.forEach(t => {
    cx.save(); const life = t.lab ? 1.6 : .7; cx.globalAlpha = 1 - Math.max(0, t.t / life - .6) * 2.5;
    const y = t.y - t.t * (t.lab ? 26 : 50), sc = t.lab ? 1 : t.t < .08 ? 1.5 - t.t * 6 : 1;
    cx.translate(t.x, y); cx.scale(sc, sc); cx.textAlign = 'center'; cx.lineJoin = 'round';
    cx.font = t.lab ? '800 20px Pre' : `900 ${t.crit ? 30 : 21}px Pre`;
    cx.strokeStyle = 'rgba(40,20,0,.9)'; cx.lineWidth = 5; cx.strokeText(t.v, 0, 0); cx.fillStyle = t.c; cx.fillText(t.v, 0, 0);
    cx.restore();
  });
  cx.restore();
  if (S.phase2) { cx.save(); cx.globalAlpha = .1 + Math.sin(S.t * 3) * .03; cx.fillStyle = '#ff4a1a'; cx.fillRect(0, 0, W, H); cx.restore(); }
}
function aura(p) {
  if (!S.aug.length) return;
  const els = Object.keys(S.el), cols = els.length ? els.map(e => e === 'frost' ? '#8fd8ff' : e === 'fire' ? '#ff8a2a' : '#fff36b') : ['#ffe9a0'];
  cx.save(); cols.forEach((c, i) => { cx.strokeStyle = c; cx.globalAlpha = .8; cx.lineWidth = 3.5; cx.beginPath();
    cx.ellipse(p.x, p.y + 2, 44 + i * 9, 15 + i * 3, 0, S.t * 2.4 + i, S.t * 2.4 + i + Math.PI * 1.6); cx.stroke(); }); cx.restore();
}

/* ---------- 반복 ---------- */
let last = performance.now();
function loop(now) {
  const dt = Math.min(.05, (now - last) / 1000); last = now;
  for (let i = 0; i < S.speed; i++) update(dt);
  draw(); requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
renderSlots(); updWaves(); hud();
$('btnStart').onclick = () => { $('ovStart').classList.remove('on'); openPick(); };
$('btnAgain').onclick = () => { $('ovRes').classList.remove('on'); $('bossbox').style.display = 'none'; const sp = S.speed; reset(); S.speed = sp; renderSlots(); updWaves(); openPick(); };
['sp1','sp2'].forEach((id, i) => $(id).onclick = () => { S.speed = i + 1; $('sp1').classList.toggle('on', i === 0); $('sp2').classList.toggle('on', i === 1); });
if (AUTO) setTimeout(() => $('btnStart').click(), 300);
window.__S = () => S;
})();

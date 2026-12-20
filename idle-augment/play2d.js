/* 증강체 기획서 프로토타입: 샘플 챕터 「잿불의 숲」
   소울 스트라이크식 탑다운 방치형 전투. 규칙은 기획서 3-2, 3-5, 4-3과 상세 기획서(샘플 챕터)를 따른다.
   증강체마다 눈에 보이는 새 공격이 붙는다(고르는 순간 전투가 확 달라지게). 수치는 프로토타입용 예시. */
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

/* ---------- 증강체 카드 ---------- */
const CARDS = {
  atk:   {g:'n', name:'날 선 칼날', icon:'icon_atk', desc:'주인공의 칼이 커지고, 베기가 주위를 한 바퀴 도는 회전 베기로 바뀝니다'},
  aspd:  {g:'n', name:'빠른 손', icon:'icon_aspd', desc:'파티 공격 속도가 크게 오르고, 주인공이 한 번에 두 번 벱니다'},
  crit:  {g:'n', name:'급소 찌르기', icon:'icon_crit', desc:'치명타가 자주 터지고, 치명타마다 작은 폭발이 일어납니다'},
  hp:    {g:'n', name:'단단한 몸', icon:'icon_hp', desc:'최대 체력이 크게 오르고, 4초마다 가시 파동이 적을 밀어냅니다'},
  frost: {g:'r', name:'서리 칼날', icon:'icon_frost_blade', desc:'모든 공격이 적을 얼리고, 5초마다 서리 폭발이 주변을 통째로 얼립니다. 물웅덩이를 얼립니다', el:'frost'},
  ember: {g:'r', name:'불씨', icon:'icon_ember', desc:'모든 공격에 화상이 붙고, 불탄 적은 죽을 때 터집니다. 4초마다 운석이 떨어집니다', el:'fire'},
  chain: {g:'r', name:'연쇄 번개', icon:'icon_chain_lightning', desc:'공격이 적 4마리에게 튀고, 3초마다 하늘에서 번개가 내리꽂힙니다. 물웅덩이를 타고 퍼집니다', el:'bolt'},
  pierce:{g:'r', name:'꿰뚫는 화살', icon:'icon_pierce', desc:'궁수가 화살 5발을 부채꼴로 쏘고, 화살과 마법이 적을 모두 꿰뚫습니다'},
  wave:  {g:'r', name:'베기 파동', icon:'icon_slash_wave', desc:'주인공이 벨 때마다 큰 검기 3개가 날아가 멀리 있는 적까지 벱니다'},
  guard: {g:'r', name:'수호 결계', icon:'icon_barrier', desc:'6초마다 큰 보호막이 생기고, 보호막이 깨질 때 주변 적을 날려 버립니다'},
  merc:  {g:'r', name:'용병 카드', icon:'icon_merc', desc:'냉기 기사가 이 전투에만 합류해 얼음 베기로 적을 얼립니다', el:'frost', merc:1},
  spear: {g:'l', name:'혹한의 창', icon:'icon_frost_spear', desc:'3초마다 얼음 창 8개가 사방으로 날아가 길 위의 적과 바닥을 얼립니다', el:'frost'},
  storm: {g:'l', name:'화염 폭풍', icon:'icon_fire_storm', desc:'화염 회오리 3개가 파티 주위를 돌며 닿는 적을 태웁니다. 풀숲에 불이 번집니다', el:'fire'},
};
const POOL = {n:['atk','aspd','crit','hp'], r:['frost','ember','chain','pierce','wave','guard','merc'], l:['spear','storm','merc']};
const GNAME = {n:'일반', r:'희귀', l:'전설'}, GCOL = {n:'#cfd8ea', r:'#5aa8ff', l:'#ffb02e'};
const FLOW = {n:['n','n','r','r'], r:['r','n','n','r'], l:['l','n','n','n']};
const BOOST = [1, 1.2, 1.35, 1.5];
const PICK_AFTER = {3:1, 7:2, 11:3};

/* ---------- 적 ---------- */
const FOE = {
  ember_spirit:{hp:40, dps:7, sp:74, sz:44, r:16},
  fire_golem:{hp:1300, dps:22, sp:42, sz:104, r:40, elite:1},
  fire_archer:{hp:110, dps:0, sp:60, sz:62, r:20, ranged:1},
  ash_bat:{hp:55, dps:4, sp:112, sz:50, r:18, fly:1},
  boss_ember_lord:{hp:60000, dps:18, sp:26, sz:250, r:90, boss:1},
};
function waveFoes(w) {
  if (w <= 3) return [['ember_spirit', 30 + w * 8]];
  if (w <= 7) return [['ember_spirit', 50], ['fire_golem', w === 5 || w === 7 ? 2 : 0]];
  if (w <= 11) return [['ember_spirit', 44], ['ash_bat', 14], ['fire_archer', 6]];
  if (w <= 14) return [['ember_spirit', 60], ['ash_bat', 14], ['fire_archer', 4], ['fire_golem', w === 14 ? 3 : 1]];
  return [['boss_ember_lord', 1], ['ember_spirit', 20]];
}

/* ---------- 상태 ---------- */
let S;
const L = k => S.lv[k] || 0;   // 그 증강체를 가진 만큼(보정 포함)
function reset() {
  S = {state:'start', wave:0, t:0, fightT:0, bossT:0, speed:FAST || 1, queue:[], spawnT:0,
    party:[], enemies:[], props:[], shots:[], fx:[], texts:[], bolts:[], later:[], trail:[],
    aug:[], lv:{}, flow:null, pickIdx:0, cam:{x:WW / 2 - W / 2, y:WH / 2 - H / 2},
    hp:2800, hpMax:2800, shield:0, shieldMax:0, mul:{atk:1, spd:1, crit:.05}, el:{},
    tm:{nova:2, meteor:2, sky:1.5, thorn:2, guard:0, spear:1, orb:0, stormTick:0},
    shake:0, cine:null,
    stats:{fieldFire:0, fieldIce:0, fieldBolt:0, freezes:0, explodes:0, kills:0}, phase2:false, enraged:false, won:false, slotFlash:[0,0,0,0]};
  S.party = [
    {k:'hero', x:WW / 2, y:WH / 2, sz:92, cd:0, rate:.6, dmg:22, kind:'slash', bob:0, ox:0, oy:0},
    {k:'ally_archer', x:WW / 2 - 60, y:WH / 2 + 40, sz:80, cd:.3, rate:.75, dmg:16, kind:'arrow', bob:1.3, ox:-62, oy:38},
    {k:'ally_mage', x:WW / 2 + 55, y:WH / 2 + 45, sz:80, cd:.6, rate:1.3, dmg:22, kind:'orb', bob:2.1, ox:60, oy:42},
  ];
  S.hero = S.party[0]; S.hero.tgt = {x:WW / 2, y:WH / 2}; S.hero.retT = 0; S.hero.face = 1;
  const spots = [[.3,.3],[.7,.28],[.22,.62],[.5,.72],[.8,.66],[.42,.42],[.62,.5],[.35,.85],[.88,.4],[.12,.4],[.55,.2],[.7,.85]];
  spots.forEach((p, i) => S.props.push({k:i % 2 ? 'obj_puddle' : 'obj_bush', x:p[0] * WW, y:p[1] * WH, on:false, t:0, cd:0}));
}
reset();
const reach = () => 100 * (1 + .5 * Math.min(2, L('atk')));
const heroSz = () => 92 + S.aug.length * 6 + L('atk') * 8;
const ELS = () => Object.keys(S.el);
/* 기술 피해 비율: 공격력(또는 최대 체력)의 몇 배인지. 카드 설명도 이 표를 그대로 읽는다 */
const R = {thorn:.015, nova:1.4, shatter:1, burn:.8, boom:1.3, meteor:3.2, sky:2.5, bounce:.7, shield:.3, burst:1.8, spear:2.7, storm:.8, wave:.9, critBoom:.5, merc:{r:1.4, l:2}};
const BASE_ATK = 22;
const ATK = () => BASE_ATK * S.mul.atk;   // 파티 공격력(주인공 기준)
const atkBonus = (k, g, b) => (g === 'n' ? (k === 'atk' ? .35 : .1) : g === 'r' ? .2 : .3) * b;

function startWave() {
  S.wave++;
  S.queue = [];
  waveFoes(S.wave).forEach(([k, c]) => { for (let i = 0; i < c; i++) S.queue.push(k); });
  if (S.wave === 15) S.queue.sort((a, b) => (b === 'boss_ember_lord') - (a === 'boss_ember_lord'));
  else S.queue.sort(() => Math.random() - .5);
  S.spawnT = 0; S.state = 'fight';
  updWaves();
  if (S.wave === 15) { $('bossbox').style.display = 'block'; toast('보스: 잿불 군주', '약점은 냉기입니다. 체력 50%에서 숲에 불을 지릅니다'); }
  else if (S.wave === 8) toast('궁수와 공중 적', '멀리서 쏘는 적이 나옵니다');
  else if (S.wave === 4) toast('정예 몬스터 화염 골렘', '단단한 적이 나옵니다. 얼리거나 태워 보세요');
}
function spawnFoe(k) {
  const f = FOE[k], a = Math.random() * Math.PI * 2, d = f.boss ? 420 : rnd(620, 760);
  const x = Math.max(60, Math.min(WW - 60, S.hero.x + Math.cos(a) * d)), y = Math.max(60, Math.min(WH - 60, S.hero.y + Math.sin(a) * d * .75));
  const sc = f.boss ? 1 : 1 + .12 * (S.wave - 1), hp = f.hp * sc;
  S.enemies.push({k, x, y, ...f, hp, max:hp, dps:f.dps * (1 + .05 * (S.wave - 1)), burnT:0, chill:0, frozen:0, flash:0, atkT:rnd(.5, 2), bob:rnd(0, 6), lunge:0, kb:{x:0, y:0}});
}

/* ---------- 증강체 고르기 ---------- */
function openPick() {
  S.state = 'pick';
  const idx = S.pickIdx;
  if (idx === 0) { const r = Math.random(); S.flow = FLOW[r < .08 ? 'l' : r < .40 ? 'r' : 'n']; }
  const g = S.flow[idx], shown = [];
  S.cardsNow = [0,1,2].map(() => { const k = drawCard(g, shown); shown.push(k); return {k, g, rr:1}; });
  const force = (Q.get('force') || '').split(',')[idx];   // 테스트용: ?force=storm,chain,ember,spear
  if (force && CARDS[force] && POOL[g].includes(force) && !S.cardsNow.some(c => c.k === force)) S.cardsNow[0].k = force;
  S.pickTimer = AUTO ? .5 : 10;
  $('pickT').textContent = `증강체 선택 ${idx + 1}/4, ${['챕터 시작', '3웨이브 뒤', '7웨이브 뒤', '11웨이브 뒤'][idx]}`;
  $('pickS').innerHTML = `이번 선택은 <b>${GNAME[g]}</b> 등급입니다. ${GNAME[g]} 증강체 3장 가운데 1장을 고르세요${BOOST[idx] > 1 ? `(후반 보정 ×${BOOST[idx]})` : ''}.<br>지금 공격력 <b>${Math.round(ATK())}</b>, 최대 체력 <b>${Math.round(S.hpMax)}</b>. 카드 아래 버튼으로 카드마다 1번 다시 뽑을 수 있습니다.`;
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
/* 카드에 적는 정확한 수치(롤 증강체처럼). choose()와 augSkills()에 쓰인 값 그대로. 기술 피해는 공격력 배율을 함께 받는다 */
const N = (v, c) => `<em class="${c}">${v}</em>`;
const P = v => Math.round(v * 100) + '%';
function cardLines(k, g, b) {
  const atkNow = BASE_ATK * (S.mul.atk + atkBonus(k, g, b));             // 이 카드를 고른 뒤 공격력
  const hpNow = S.hpMax * (k === 'hp' ? 1 + .35 * b : 1);
  const A = v => N('+' + P(v * b), 'c-atk');
  const ad = (ratio, c = 'c-atk') => `${N('공격력의 ' + P(ratio), c)}(약 ${Math.round(atkNow * ratio)})`;   // 공격력 비례 피해
  const hd = (ratio, c = 'c-hp') => `${N('최대 체력의 ' + P(ratio), c)}(약 ${Math.round(hpNow * ratio)})`;   // 체력 비례
  const own = `공격력 ${A(atkBonus(k, g, 1))}`;
  switch (k) {
    case 'atk':   return [own, `주인공 베기가 <strong>회전 베기</strong>로 바뀜`, `베기 범위 ${N('+' + P(.5 * Math.min(2, b)), 'c-atk')}`];
    case 'aspd':  return [`공격 속도 ${N('+' + P(.5 * b), 'c-spd')}`, own, `주인공이 한 번 더 벰: ${ad(.8)} 피해`];
    case 'crit':  return [`치명타 확률 ${N('+' + P(.25 * b), 'c-crit')}`, own, `치명타 피해 ${N('공격력의 200% → 300%', 'c-crit')}`, `치명타마다 주변 폭발: 그 피해의 ${N(P(R.critBoom), 'c-crit')}`];
    case 'hp':    return [`최대 체력 ${N('+' + P(.35 * b), 'c-hp')}`, own, `${N('4초', 'c-tm')}마다 가시 파동: ${hd(R.thorn * b)} 피해, 적을 밀어냄`];
    case 'frost': return [own, `모든 공격에 냉기: ${N('2번', 'c-ice')} 맞은 적 ${N('2초', 'c-ice')} 빙결(보스 5번, 1초)`, `${N('5초', 'c-tm')}마다 서리 폭발(반경 ${N(300, 'c-tm')}): ${ad(R.nova * b, 'c-ice')} 피해, 모두 빙결`, `보스에게 냉기 피해 ${N('×1.5', 'c-ice')}, 언 적이 받는 피해 ${N('+30%', 'c-ice')}`];
    case 'ember': return [own, `모든 공격에 화상 ${N('3초', 'c-fire')}: 초당 ${ad(R.burn * b, 'c-fire')}`, `불탄 적이 죽으면 폭발: ${ad(R.boom * b, 'c-fire')} 피해`, `${N('4초', 'c-tm')}마다 운석 ${N('4개', 'c-fire')}: 하나에 ${ad(R.meteor * b, 'c-fire')}`];
    case 'chain': return [own, `공격의 ${N('50%', 'c-bolt')}가 적 ${N('4마리', 'c-bolt')}에게 튐: 그 피해의 ${N(P(R.bounce), 'c-bolt')}`, `${N('3초', 'c-tm')}마다 하늘 번개 ${N('6번', 'c-bolt')}: 한 번에 ${ad(R.sky * b, 'c-bolt')}`];
    case 'pierce':return [own, `궁수 화살 ${N('1발 → 5발', 'c-atk')}: 한 발이 궁수 공격의 ${N(P(.6 + .3 * b), 'c-atk')}`, `화살과 마법이 적을 ${N('모두 관통', 'c-atk')}`];
    case 'wave':  return [own, `벨 때마다 검기 ${N('3개', 'c-atk')}: 하나에 ${ad(R.wave * b)} 피해, 관통`];
    case 'guard': return [own, `${N('6초', 'c-tm')}마다 보호막: ${hd(R.shield * b)}`, `보호막이 깨질 때 주변에 ${ad(R.burst * b)} 피해, 적을 날려 버림`];
    case 'merc':  return [own, `냉기 기사 합류${g === 'l' ? '(전설: 더 강함)' : ''}: ${N('0.7초', 'c-tm')}마다 얼음 베기 ${ad(R.merc[g], 'c-ice')}`, `${N('5초', 'c-tm')}마다 서리 폭발: ${ad(R.nova * b, 'c-ice')} 피해, 모두 빙결`];
    case 'spear': return [own, `${N('3초', 'c-tm')}마다 얼음 창 ${N('8개', 'c-ice')}: 하나에 ${ad(R.spear * b, 'c-ice')}, 관통, 냉기`, `창이 지나간 물웅덩이를 얼림`];
    case 'storm': return [own, `화염 회오리 ${N('3개', 'c-fire')}가 주위를 돎: 초당 ${ad(R.storm * 4 * b, 'c-fire')}, 화상`, `닿은 풀숲에 불이 번짐`];
  }
  return [];
}
function renderCards() {
  const boost = BOOST[S.pickIdx];
  $('cards').innerHTML = S.cardsNow.map((c, i) => { const d = CARDS[c.k];
    return `<div class="cwrap"><div class="card ${c.g}" data-i="${i}"><span class="gr">${GNAME[c.g]}</span>${boost > 1 ? `<span class="bst">후반 보정 ×${boost} 적용</span>` : ''}<img src="img2d/web/${d.icon}.webp" alt=""><b>${d.name}</b>
      <ul>${cardLines(c.k, c.g, boost).map(l => `<li>${l}</li>`).join('')}</ul><div class="note">괄호 안은 이 카드를 고른 뒤의 값</div></div>
      <button class="rr" data-r="${i}" ${c.rr ? '' : 'disabled'} title="${c.rr ? '이 카드만 다시 뽑기(1번)' : '이미 다시 뽑았습니다'}" aria-label="다시 뽑기"><svg viewBox="0 0 24 24" width="22" height="22"><path d="M20 12a8 8 0 1 1-2.34-5.66" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/><path d="M20 3.5v5h-5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></button></div>`; }).join('');
}
$('cards').addEventListener('click', ev => {
  const r = ev.target.closest('[data-r]');
  if (r) { const c = S.cardsNow[+r.dataset.r]; if (!c.rr) return; c.k = drawCard(c.g, S.cardsNow.map(x => x.k)); c.rr = 0; renderCards(); return; }
  const card = ev.target.closest('.card'); if (card) choose(+card.dataset.i);
});
function choose(i) {
  const k = S.cardsNow[i].k, g = S.cardsNow[i].g, c = CARDS[k], b = BOOST[S.pickIdx];
  S.aug.push({k, g, boost:b});
  S.lv[k] = (S.lv[k] || 0) + b;
  S.mul.atk += atkBonus(k, g, b);
  if (k === 'aspd') S.mul.spd += .5 * b;
  if (k === 'crit') S.mul.crit += .25 * b;
  if (k === 'hp') { const m = S.hpMax * (1 + .35 * b); S.hp += m - S.hpMax; S.hpMax = m; }
  if (c.el) S.el[c.el] = (S.el[c.el] || 0) + b;
  if (k === 'merc') S.party.push({k:'merc_ice', x:S.hero.x + 70, y:S.hero.y - 30, sz:g === 'l' ? 110 : 96, cd:0, rate:.7, dmg:BASE_ATK * R.merc[g], kind:'slash', reach:g === 'l' ? 160 : 130, el:'frost', bob:.7, ox:74, oy:-34, join:1});
  S.hp = Math.min(S.hpMax, S.hp + S.hpMax * .25);
  $('ovPick').classList.remove('on');
  S.pickIdx++; renderSlots();
  S.cine = {k, g, t:0, life:1.5};   // 고르는 순간 연출
  S.shake = 14;
  S.state = 'cine';
}

/* ---------- 전투 ---------- */
const alive = () => S.enemies.filter(e => e.hp > 0);
function nearestTo(p, maxD, filter) { let b = null, bd = maxD; for (const e of S.enemies) { if (e.hp <= 0 || (filter && !filter(e))) continue; const d = dist(p, e); if (d < bd) { bd = d; b = e; } } return b; }

function slashAt(p, ang, r, atk, col, wide) {
  S.fx.push({type:'slash', x:p.x, y:p.y - 30, a:ang, r, t:0, life:.24, c:col, w:wide});
  alive().forEach(e => { if (dist(p, e) < r + e.r) hit(e, atk, {els:p.el ? [p.el] : ELS()}); });
}
function partyAttack(p) {
  const atk = p.dmg * S.mul.atk;
  if (p.kind === 'slash') {
    const r = p.k === 'hero' ? reach() : p.reach;
    const t = nearestTo(p, r + 60);
    if (!t) return false;
    const ang = Math.atan2(t.y - p.y, t.x - p.x);
    const col = p.el === 'frost' || (p.k === 'hero' && S.el.frost) ? '#bfefff' : p.k === 'hero' && S.el.fire ? '#ffb347' : p.k === 'hero' && L('atk') ? '#ffe680' : '#ffffff';
    if (p.k === 'hero' && L('atk')) {   // 회전 베기
      S.fx.push({type:'spin', x:p.x, y:p.y - 20, r, t:0, life:.3, c:col});
      alive().forEach(e => { if (dist(p, e) < r + e.r) hit(e, atk, {els:ELS()}); });
    } else slashAt(p, ang, r, atk, col, p.k === 'hero' ? 1 : 1.3);
    if (p.k === 'hero' && L('aspd')) S.later.push({t:.12, f:() => slashAt(p, ang + Math.PI * .5, r, atk * .8, '#9ff3ff', 1)});
    if (p.k === 'hero' && L('wave')) [-.4, 0, .4].forEach(da => shoot(p, ang + da, {type:'wave', dmg:atk * R.wave * L('wave'), pierce:1, els:ELS(), size:1 + .3 * L('wave')}));
    p.lunge = .15; return true;
  }
  const t = nearestTo(p, 560);
  if (!t) return false;
  const ang = Math.atan2(t.y - (p.y - 40), t.x - p.x);
  if (p.kind === 'arrow') {
    if (L('pierce')) [-.5, -.25, 0, .25, .5].forEach(da => shoot(p, ang + da, {type:'arrow', dmg:atk * (.6 + .3 * L('pierce')), pierce:1, els:ELS(), big:1}));
    else shoot(p, ang, {type:'arrow', dmg:atk, els:ELS()});
  } else shoot(p, ang, {type:'orb', dmg:atk, splash:90, els:ELS(), pierce:L('pierce') > 0});
  return true;
}
function shoot(p, ang, o) {
  const sp = o.type === 'wave' ? 640 : o.type === 'spear' ? 720 : 820;
  S.shots.push({...o, x:p.x, y:p.y - 40, vx:Math.cos(ang) * sp, vy:Math.sin(ang) * sp, life:o.type === 'spear' ? 1.2 : .9, hitSet:new Set()});
}
function hit(e, dmg, o = {}) {
  if (e.hp <= 0) return;
  const els = o.els || [];
  const crit = !o.noCrit && Math.random() < S.mul.crit;
  let d = dmg * (crit ? (L('crit') ? 3 : 2) : 1);
  if (els.includes('frost') && e.boss) d *= 1.5;
  if (e.frozen > 0) d *= 1.3;
  if (!e.fly && S.props.some(p => p.k === 'obj_puddle' && p.on && dist(p, e) < 90)) d *= 1.2;
  e.hp -= d; e.flash = .08;
  if (crit || e.boss || e.elite || o.big || Math.random() < .35)
    S.texts.push({x:e.x + rnd(-14, 14), y:e.y - e.sz * .8, v:Math.round(d), crit, t:0, big:o.big,
      c:crit ? '#ff4d6a' : o.field ? '#ffb347' : els.includes('frost') ? '#a8e4ff' : els.includes('fire') ? '#ffa24a' : els.includes('bolt') ? '#fff36b' : '#ffe15a'});
  if (crit && L('crit')) { boom(e.x, e.y - 20, '#ff4d6a', 70, true); alive().forEach(o2 => { if (o2 !== e && dist(o2, e) < 80) hit(o2, dmg * R.critBoom, {noCrit:1}); }); S.shake = Math.max(S.shake, 3); }
  if (els.includes('fire')) { e.burnT = 3; fieldReact(e, 'fire'); }
  if (els.includes('frost')) {
    fieldReact(e, 'frost');
    e.chill++; if (e.chill >= (e.boss ? 5 : 2) && e.frozen <= 0) { e.chill = 0; e.frozen = e.boss ? 1 : 2; S.stats.freezes++; S.fx.push({type:'ice', x:e.x, y:e.y, t:0, life:.5, r:e.r + 16}); }
  }
  if (els.includes('bolt') && !o.chain && Math.random() < .5) {
    alive().filter(o2 => o2 !== e && dist(o2, e) < 260).slice(0, 4).forEach(o2 => { zap(e, o2); hit(o2, dmg * R.bounce, {els:['bolt'], chain:1}); });
    const pud = S.props.find(p => p.k === 'obj_puddle' && !p.on && dist(p, e) < 260 && p.cd <= 0);
    if (pud) waterArc(pud, dmg * 2);
  }
  if (o.splash) alive().forEach(o2 => { if (o2 !== e && dist(o2, e) < o.splash) hit(o2, dmg * .5, {noCrit:1}); });
  if (o.kb && !e.boss) { const a = Math.atan2(e.y - o.kb.y, e.x - o.kb.x); e.kb.x += Math.cos(a) * o.kb.f; e.kb.y += Math.sin(a) * o.kb.f; }
  if (e.hp <= 0) killed(e);
}
function killed(e) {
  S.stats.kills++;
  S.fx.push({type:'pop', x:e.x, y:e.y - e.sz * .3, t:0, life:.35, r:e.r * 1.4});
  if (e.burnT > 0 && L('ember')) {   // 불탄 적은 터진다(연쇄)
    S.stats.explodes++; boom(e.x, e.y - 10, '#ff8a2a', 120, true); S.shake = Math.max(S.shake, 2);
    S.later.push({t:.06, f:() => alive().forEach(o2 => { if (dist(o2, e) < 120) hit(o2, ATK() * R.boom * L('ember'), {els:['fire'], noCrit:1}); })});
  }
  if (e.frozen > 0 && S.el.frost) {   // 얼어붙은 적은 깨지며 파편
    S.fx.push({type:'shard', x:e.x, y:e.y - 20, t:0, life:.45});
    S.later.push({t:.05, f:() => alive().forEach(o2 => { if (dist(o2, e) < 95) hit(o2, ATK() * R.shatter * S.el.frost, {els:['frost'], noCrit:1}); })});
  }
  if (e.boss) { boom(e.x, e.y - 80, '#ffd34d', 300, true); S.shake = 20; S.won = true; S.state = 'over'; setTimeout(end, 900); }
}

/* ---------- 증강체가 붙이는 새 공격 ---------- */
function augSkills(dt) {
  const h = S.hero, tm = S.tm;
  if (L('hp') && (tm.thorn -= dt) <= 0) { tm.thorn = 4;
    S.fx.push({type:'ring', x:h.x, y:h.y, r:210, c:'#7dff9a', t:0, life:.45}); flashSlot('hp');
    alive().forEach(e => { if (dist(e, h) < 210) hit(e, S.hpMax * R.thorn * L('hp'), {kb:{x:h.x, y:h.y, f:160}, noCrit:1}); }); }
  if (S.el.frost && (L('frost') || L('merc')) && (tm.nova -= dt) <= 0) { tm.nova = 5;
    const r = 300; S.fx.push({type:'nova', x:h.x, y:h.y, r, t:0, life:.6}); S.shake = Math.max(S.shake, 6); flashSlot('frost'); flashSlot('merc');
    alive().forEach(e => { if (dist(e, h) < r) { hit(e, ATK() * R.nova * S.el.frost, {els:['frost'], noCrit:1}); if (!e.boss) e.frozen = 2; } });
    S.props.filter(p => p.k === 'obj_puddle' && !p.on && dist(p, h) < r + 120).forEach(p => fieldReact(p, 'frost')); }
  if (L('ember') && (tm.meteor -= dt) <= 0) { tm.meteor = 4; flashSlot('ember');
    const tg = alive().filter(e => dist(e, h) < 620).sort(() => Math.random() - .5).slice(0, 4);
    tg.forEach((e, i) => S.later.push({t:.1 * i, f:() => S.fx.push({type:'meteor', x:e.x, y:e.y, t:0, life:.5, done:0})})); }
  if (L('chain') && (tm.sky -= dt) <= 0) { tm.sky = 3; flashSlot('chain');
    alive().filter(e => dist(e, h) < 640).sort(() => Math.random() - .5).slice(0, 6).forEach((e, i) => S.later.push({t:.07 * i, f:() => {
      if (e.hp <= 0) return; S.fx.push({type:'sky', x:e.x, y:e.y, t:0, life:.3}); S.shake = Math.max(S.shake, 4);
      alive().forEach(o => { if (dist(o, e) < 90) hit(o, ATK() * R.sky * L('chain'), {els:['bolt'], chain:1, big:1}); });
      const pud = S.props.find(p => p.k === 'obj_puddle' && !p.on && dist(p, e) < 260 && p.cd <= 0); if (pud) waterArc(pud, 60 * L('chain')); }})); }
  if (L('guard') && (tm.guard -= dt) <= 0 && S.shield <= 0) { tm.guard = 6;
    S.shieldMax = S.shield = S.hpMax * R.shield * L('guard'); S.fx.push({type:'ring', x:h.x, y:h.y - 30, r:140, c:'#ffd34d', t:0, life:.5}); flashSlot('guard'); }
  if (L('spear') && (tm.spear -= dt) <= 0) { tm.spear = 3; flashSlot('spear'); S.shake = Math.max(S.shake, 5);
    for (let i = 0; i < 8; i++) shoot(h, i * Math.PI / 4 + S.t, {type:'spear', dmg:ATK() * R.spear * L('spear'), pierce:1, els:['frost'], big:1}); }
  if (L('storm')) {
    tm.orb += dt * 2.2;
    if ((tm.stormTick -= dt) <= 0) { tm.stormTick = .25;
      for (let i = 0; i < 3; i++) { const a = tm.orb + i * 2.094, ox = h.x + Math.cos(a) * 190, oy = h.y + Math.sin(a) * 120;
        alive().forEach(e => { if (Math.hypot(e.x - ox, e.y - oy) < 80) hit(e, ATK() * R.storm * L('storm'), {els:['fire'], noCrit:1}); });
        S.props.filter(p => p.k === 'obj_bush' && !p.on && Math.hypot(p.x - ox, p.y - oy) < 110).forEach(igniteBush); } }
  }
}

/* ---------- 필드 효과 (본문 4-3) ---------- */
function fieldReact(e, el) {
  if (el === 'fire') { const b = S.props.find(p => p.k === 'obj_bush' && !p.on && dist(p, e) < 130); if (b) igniteBush(b); }
  if (el === 'frost') { const p = S.props.find(q => q.k === 'obj_puddle' && !q.on && dist(q, e) < 140);
    if (p) { p.on = true; p.t = 12; S.stats.fieldIce++; label(p.x, p.y - 60, '물웅덩이가 얼어붙었습니다'); S.fx.push({type:'ice', x:p.x, y:p.y, t:0, life:.6, r:130}); } }
}
function igniteBush(b) { b.on = true; b.t = 7; b.tick = 0; S.stats.fieldFire++; label(b.x, b.y - 110, '풀숲에 불이 번졌습니다'); boom(b.x, b.y - 30, '#ff8a2a', 150, true); }
function waterArc(pud, dmg) {
  pud.cd = 1.5; S.stats.fieldBolt++;
  const list = alive().filter(e => !e.fly && dist(e, pud) < 300);
  list.forEach(e => { zap(pud, e); hit(e, dmg, {els:['bolt'], chain:1, field:1, noCrit:1}); });
  if (list.length) { label(pud.x, pud.y - 60, '전기가 물웅덩이를 타고 퍼집니다'); boom(pud.x, pud.y, '#fff36b', 180); S.shake = Math.max(S.shake, 4); }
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
  if (S.state === 'pick') { if ((S.pickTimer -= dt) <= 0) choose(Q.has('force') ? 0 : Q.has('best') ? bestIdx() : Math.floor(Math.random() * 3)); else $('pickTimer').textContent = `${Math.ceil(S.pickTimer)}초 안에 고르지 않으면 한 장을 무작위로 고릅니다`; return; }
  S.shake = Math.max(0, S.shake - dt * 30);
  if (S.state === 'cine') {
    const c = S.cine; c.t += dt; S.t += dt;
    if (c.t > .55 && !c.burst) { c.burst = 1; S.fx.push({type:'shock', x:S.hero.x, y:S.hero.y, t:0, life:.7, c:GCOL[c.g]}); S.shake = 16; }
    S.fx.forEach(f => f.t += dt); S.fx = S.fx.filter(f => f.t < f.life);
    if (c.t >= c.life) { S.cine = null; startWave(); }
    hud(); return;
  }
  if (S.state !== 'fight' && S.state !== 'over') return;
  S.t += dt;
  if (S.state === 'fight') { S.fightT += dt; if (S.wave === 15) S.bossT += dt; }

  if (S.queue.length && (S.spawnT -= dt) <= 0) { S.spawnT = S.wave === 15 ? .15 : .07; spawnFoe(S.queue.shift()); }
  if (S.wave === 15 && S.state === 'fight' && Math.random() < dt * .5) spawnFoe('ember_spirit');

  heroAI(dt);
  const h = S.hero; h.sz = heroSz();
  if (L('aspd')) S.trail.push({x:h.x, y:h.y, t:.25});
  S.trail.forEach(t => t.t -= dt); S.trail = S.trail.filter(t => t.t > 0).slice(-6);
  S.party.forEach((p, i) => {
    p.bob += dt * 6; if (p.lunge > 0) p.lunge -= dt; if (p.join > 0) p.join = Math.max(0, p.join - dt);
    if (i > 0) { p.x += (h.x + p.ox - p.x) * Math.min(1, dt * 3); p.y += (h.y + p.oy - p.y) * Math.min(1, dt * 3); }
  });

  const enr = S.enraged ? 2 : 1;
  alive().forEach(e => {
    e.bob += dt * 7; if (e.flash > 0) e.flash -= dt; if (e.lunge > 0) e.lunge -= dt;
    if (e.kb.x || e.kb.y) { e.x += e.kb.x * dt * 6; e.y += e.kb.y * dt * 6; e.kb.x *= .82; e.kb.y *= .82; if (Math.abs(e.kb.x) + Math.abs(e.kb.y) < 2) e.kb.x = e.kb.y = 0; }
    if (e.burnT > 0) { e.burnT -= dt; if (Math.random() < dt * 3) hit(e, ATK() * R.burn / 3 * Math.max(1, S.el.fire || 0), {noCrit:1}); }
    if (e.hp <= 0) return;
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
      if ((p.tick -= dt) <= 0) { p.tick = .5; alive().forEach(e => { if (!e.fly && dist(e, p) < 130) hit(e, ATK() * .64, {field:1, noCrit:1}); }); }
      if (S.phase2 && p.t <= 0) p.t = 1;
    }
    if (p.t <= 0) p.on = false;
  });

  if (S.state === 'fight') {
    S.party.forEach(p => { p.cd -= dt * S.mul.spd; if (p.cd <= 0 && partyAttack(p)) { p.cd = p.rate; flashSlotFor(p); } });
    augSkills(dt);
  }
  S.later.forEach(l => l.t -= dt); const due = S.later.filter(l => l.t <= 0); S.later = S.later.filter(l => l.t > 0); due.forEach(l => l.f());

  S.fx.forEach(f => {
    if (f.type === 'meteor' && f.t >= .4 && !f.done) { f.done = 1; boom(f.x, f.y, '#ff6a1f', 150, true); S.shake = Math.max(S.shake, 6);
      alive().forEach(e => { if (dist(e, f) < 140) hit(e, ATK() * R.meteor * L('ember'), {els:['fire'], big:1, kb:{x:f.x, y:f.y, f:90}}); });
      S.props.filter(p => p.k === 'obj_bush' && !p.on && dist(p, f) < 220).forEach(igniteBush); }
  });

  S.shots.forEach(s => {
    s.x += s.vx * dt; s.y += s.vy * dt; s.life -= dt;
    for (const e of S.enemies) {
      if (e.hp <= 0 || s.hitSet.has(e)) continue;
      const rr = e.r + (s.type === 'wave' ? 34 * (s.size || 1) : s.type === 'spear' ? 30 : 18);
      if (Math.hypot(e.x - s.x, e.y - (e.fly ? 30 : 20) - s.y) < rr) {
        s.hitSet.add(e); hit(e, s.dmg, {els:s.els, splash:s.splash, big:s.big});
        if (!s.pierce) { s.life = 0; if (s.splash) boom(s.x, s.y, '#c58cff', s.splash); break; }
      }
    }
    if (s.type === 'spear') { const p = S.props.find(q => q.k === 'obj_puddle' && !q.on && dist(q, s) < 90); if (p) fieldReact(s, 'frost'); }
  });
  S.shots = S.shots.filter(s => s.life > 0);
  S.fx.forEach(f => f.t += dt); S.fx = S.fx.filter(f => f.t < f.life);
  S.texts.forEach(t => t.t += dt); S.texts = S.texts.filter(t => t.t < (t.lab ? 1.6 : .7)).slice(-140);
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
function heroAI(dt) {   // 몹을 피해 돌며 사냥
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
  const sp = (165 + L('aspd') * 40) * dt;
  if (d > 6) { h.x += dx / d * Math.min(sp, d); h.y += dy / d * Math.min(sp, d); h.moving = true; } else h.moving = false;
  if (Math.abs(dx) > 4) h.face = dx < 0 ? -1 : 1;
}
function dmgParty(d) {
  if (S.shield > 0) { const a = Math.min(S.shield, d); S.shield -= a; d -= a;
    if (S.shield <= 0 && L('guard')) { const h = S.hero; S.fx.push({type:'shock', x:h.x, y:h.y, t:0, life:.5, c:'#ffd34d', r:260}); S.shake = Math.max(S.shake, 8);
      alive().forEach(e => { if (dist(e, h) < 260) hit(e, ATK() * R.burst * L('guard'), {kb:{x:h.x, y:h.y, f:240}, noCrit:1}); }); } }
  S.hp -= d;
}
function bossAct(b, dt, d) {
  const enr = S.enraged ? 2 : 1;
  if (d < 220) dmgParty(b.dps * dt * enr);
  if ((b.atkT -= dt) <= 0) {
    b.atkT = 5; b.lunge = .5;
    S.fx.push({type:'quake', x:b.x, y:b.y, t:0, life:.7, r:260}); S.shake = Math.max(S.shake, 8);
    if (dist(b, S.hero) < 320) dmgParty(80 * enr);
    for (let i = 0; i < 8; i++) spawnFoe('ember_spirit');
  }
  if (!S.phase2 && b.hp < b.max * .5) {
    S.phase2 = true; toast('2단계: 숲에 불을 지릅니다', '풀숲이 모두 화염 지대가 됩니다. 얼어붙은 물웅덩이가 불길을 막습니다');
    S.props.filter(p => p.k === 'obj_bush').forEach(igniteBush);
  }
  if (S.phase2) dmgParty((S.props.some(p => p.k === 'obj_puddle' && p.on) ? 4 : 16) * dt * enr);
  if (!S.enraged && S.bossT > 120) { S.enraged = true; toast('분노: 보스의 피해가 2배가 됩니다', '제한 시간 120초가 지났습니다'); }
}
function end() {
  S.state = 'end';
  $('resT').textContent = S.won ? `승리: 보스를 ${S.bossT.toFixed(0)}초 만에 잡았습니다` : '패배: 조금만 더 키우면 깰 수 있습니다';
  $('resL').textContent = S.won
    ? `기획서의 기준 세팅은 보스를 약 90초에 겨우 잡도록 맞춰져 있습니다. 이번 전투에서는 고른 증강체 4개와 필드 효과로 ${S.bossT.toFixed(0)}초 만에 보스를 잡았습니다.`
    : '증강체는 보스를 잡기 위한 전제입니다. 보스 약점(냉기)과 무대에 맞는 증강체를 고르면, 같은 성장으로 한 단계 더 나아갈 수 있습니다.';
  $('resA').innerHTML = S.aug.map(a => `<div><img src="img2d/web/${CARDS[a.k].icon}.webp" alt="">${CARDS[a.k].name}<br><small style="color:#7a8296">${GNAME[a.g]} ×${a.boost}</small></div>`).join('');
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
  if (p.k === 'hero') { ['atk','aspd','wave'].forEach(flashSlot); if (Math.random() < .3) flashSlot('crit'); }
  if (p.k === 'merc_ice') flashSlot('merc');
  if (p.k === 'ally_archer') flashSlot('pierce');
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
  cx.save();
  const sh = S.shake;
  cx.translate(-Math.round(S.cam.x) + (sh ? rnd(-sh, sh) * .6 : 0), -Math.round(S.cam.y) + (sh ? rnd(-sh, sh) * .6 : 0));
  cx.drawImage(ground, 0, 0);
  S.props.filter(p => p.k === 'obj_puddle').forEach(p => spr(p.on ? 'obj_puddle_ice' : 'obj_puddle', p.x, p.y + 22, 50));
  if (S.phase2) S.props.filter(p => p.k === 'obj_bush').forEach(p => { cx.save(); cx.globalAlpha = .28 + Math.sin(S.t * 6) * .06; cx.fillStyle = '#ff5a1f'; cx.beginPath(); cx.ellipse(p.x, p.y, 170, 70, 0, 0, 7); cx.fill(); cx.restore(); });
  const h = S.hero;
  const orbs = L('storm') ? [0, 1, 2].map(i => { const a = S.tm.orb + i * 2.094; return {x:h.x + Math.cos(a) * 190, y:h.y + Math.sin(a) * 120}; }) : [];
  const Ls = [];
  S.props.filter(p => p.k === 'obj_bush').forEach(p => Ls.push({y:p.y, d:() => spr(p.on ? 'obj_bush_fire' : 'obj_bush', p.x, p.y + 10, p.on ? 100 : 84)}));
  S.trail.forEach(t => Ls.push({y:t.y - 1, d:() => spr('hero', t.x, t.y, h.sz, {alpha:t.t * 1.4, filter:'brightness(1.6) hue-rotate(150deg)', flip:h.face < 0})}));
  S.party.forEach(p => Ls.push({y:p.y, d:() => {
    shadow(p.x, p.y, p.sz * .32);
    if (p.k === 'hero') aura(p);
    const by = Math.sin(p.bob) * (p.k === 'hero' && h.moving ? 4 : 2);
    spr(p.k, p.x + (p.lunge > 0 ? 6 * (p.face || 1) : 0), p.y + by, p.sz, {alpha:p.join ? 1 - p.join : 1, flip:p.k === 'hero' && p.face < 0,
      filter:p.k === 'hero' && S.cine && S.cine.t < .9 ? `brightness(${1.2 + Math.sin(S.cine.t * 30) * .5})` : undefined});
  }}));
  orbs.forEach(o => Ls.push({y:o.y, d:() => tornado(o.x, o.y, 1)}));
  S.enemies.forEach(e => Ls.push({y:e.y, d:() => {
    const by = Math.sin(e.bob) * (e.fly ? 8 : 2), fy = e.fly ? -40 : 0;
    shadow(e.x, e.y, e.r * 1.1);
    let f;
    if (e.frozen > 0) f = 'saturate(.3) brightness(1.4) sepia(.6) hue-rotate(160deg)';
    else if (e.flash > 0) f = 'brightness(2.4)';
    spr(e.k, e.x, e.y + by + fy + (e.lunge > 0 ? -10 : 0), e.sz * (e.lunge > 0 ? 1.06 : 1), {filter:f, flip:e.x < h.x && !e.boss});
    if (e.frozen > 0) { cx.save(); cx.globalAlpha = .45; cx.fillStyle = '#d6f4ff'; cx.strokeStyle = '#ffffff'; cx.lineWidth = 2; cx.beginPath();
      cx.moveTo(e.x, e.y - e.sz - 6 + fy); cx.lineTo(e.x + e.r + 8, e.y - e.sz * .4 + fy); cx.lineTo(e.x, e.y + 6 + fy); cx.lineTo(e.x - e.r - 8, e.y - e.sz * .4 + fy); cx.closePath(); cx.fill(); cx.stroke(); cx.restore(); }
    if (e.burnT > 0 && !e.boss) { cx.save(); cx.globalAlpha = .55; cx.fillStyle = '#ff7a2a'; for (let i = 0; i < 3; i++) { cx.beginPath(); cx.arc(e.x + Math.sin(S.t * 12 + i * 2) * 8, e.y - e.sz * (.3 + i * .2) + fy, e.r * (.6 - i * .15), 0, 7); cx.fill(); } cx.restore(); }
    if (e.elite || (e.hp < e.max && !e.boss)) { const w = e.elite ? 80 : 34; cx.fillStyle = 'rgba(0,0,0,.5)'; cx.fillRect(e.x - w / 2, e.y + 6, w, 5); cx.fillStyle = '#ff5a5a'; cx.fillRect(e.x - w / 2, e.y + 6, w * Math.max(0, e.hp / e.max), 5); }
  }}));
  Ls.sort((a, b) => a.y - b.y).forEach(o => o.d());

  S.shots.forEach(s => {
    cx.save(); cx.translate(s.x, s.y); cx.rotate(Math.atan2(s.vy, s.vx));
    const els = s.els || [], col = els.includes('frost') ? '#a8e4ff' : els.includes('fire') ? '#ff8a2a' : els.includes('bolt') ? '#fff36b' : '#ffffff';
    if (s.type === 'arrow') { const k = s.big ? 1.6 : 1; cx.scale(k, k);
      if (s.big) { cx.shadowColor = '#ffe680'; cx.shadowBlur = 12; }
      cx.strokeStyle = s.big ? '#ffe680' : '#6b4a2a'; cx.lineWidth = 3; cx.beginPath(); cx.moveTo(-26, 0); cx.lineTo(8, 0); cx.stroke(); cx.fillStyle = col; cx.beginPath(); cx.moveTo(14, 0); cx.lineTo(4, -5); cx.lineTo(4, 5); cx.fill(); }
    else if (s.type === 'orb') { const g = cx.createRadialGradient(0, 0, 2, 0, 0, 18); g.addColorStop(0, '#fff'); g.addColorStop(.4, els.length ? col : '#c58cff'); g.addColorStop(1, 'rgba(160,90,255,0)'); cx.fillStyle = g; cx.beginPath(); cx.arc(0, 0, 18, 0, 7); cx.fill(); }
    else if (s.type === 'wave') { const k = s.size || 1; cx.shadowColor = els.length ? col : '#bfefff'; cx.shadowBlur = 16; cx.strokeStyle = els.length ? col : 'rgba(225,245,255,.95)'; cx.lineWidth = 12 * k; cx.lineCap = 'round'; cx.beginPath(); cx.arc(-26 * k, 0, 56 * k, -1.15, 1.15); cx.stroke(); cx.strokeStyle = '#ffffff'; cx.lineWidth = 4 * k; cx.stroke(); }
    else if (s.type === 'spear') { cx.scale(1.8, 1.8); cx.shadowColor = '#8fd8ff'; cx.shadowBlur = 14; cx.fillStyle = '#e4f8ff'; cx.strokeStyle = '#3b8fd1'; cx.lineWidth = 2.5; cx.beginPath(); cx.moveTo(32, 0); cx.lineTo(-6, -9); cx.lineTo(-36, 0); cx.lineTo(-6, 9); cx.closePath(); cx.fill(); cx.stroke();
      cx.globalAlpha = .35; cx.fillStyle = '#a8e4ff'; cx.fillRect(-90, -4, 56, 8); }
    cx.restore();
  });
  S.bolts.forEach(b => { cx.save(); cx.strokeStyle = '#fff36b'; cx.shadowColor = '#fff36b'; cx.shadowBlur = 12; cx.lineWidth = 3.5; cx.beginPath(); cx.moveTo(b.ax, b.ay);
    for (let i = 1; i < 6; i++) { const t = i / 6; cx.lineTo(b.ax + (b.bx - b.ax) * t + rnd(-14, 14), b.ay + (b.by - b.ay) * t + rnd(-14, 14)); } cx.lineTo(b.bx, b.by); cx.stroke(); cx.restore(); });
  S.fx.forEach(f => {
    const k = f.t / f.life;
    cx.save();
    if (f.type === 'slash') { const w = f.w || 1; cx.globalAlpha = 1 - k; cx.shadowColor = f.c; cx.shadowBlur = 14 * w; cx.strokeStyle = f.c; cx.lineWidth = (12 * (1 - k) + 3) * w; cx.lineCap = 'round'; cx.beginPath(); cx.arc(f.x, f.y, f.r * (.7 + k * .3), f.a - 1.3, f.a + 1.3); cx.stroke(); }
    if (f.type === 'spin') { cx.globalAlpha = 1 - k; cx.shadowColor = f.c; cx.shadowBlur = 20; cx.strokeStyle = f.c; cx.lineCap = 'round';
      const a0 = k * Math.PI * 2.4;
      for (let i = 0; i < 3; i++) { cx.lineWidth = (16 - i * 5) * (1 - k * .5); cx.globalAlpha = (1 - k) * (1 - i * .28); cx.beginPath(); cx.ellipse(f.x, f.y, f.r * (.85 + i * .08), f.r * (.85 + i * .08) * .55, 0, a0 - 2.2 - i * .3, a0); cx.stroke(); }
      cx.globalAlpha = .18 * (1 - k); cx.fillStyle = f.c; cx.beginPath(); cx.ellipse(f.x, f.y, f.r, f.r * .55, 0, 0, 7); cx.fill(); }
    if (f.type === 'boom') { cx.globalAlpha = (1 - k) * (f.fill ? .6 : 1); if (f.fill) { const g = cx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r * (.4 + k)); g.addColorStop(0, '#fff6c0'); g.addColorStop(.5, f.c); g.addColorStop(1, 'rgba(255,120,40,0)'); cx.fillStyle = g; cx.beginPath(); cx.arc(f.x, f.y, f.r * (.4 + k), 0, 7); cx.fill(); }
      else { cx.strokeStyle = f.c; cx.lineWidth = 5 * (1 - k) + 1; cx.beginPath(); cx.arc(f.x, f.y, f.r * (.3 + k), 0, 7); cx.stroke(); } }
    if (f.type === 'pop') { cx.globalAlpha = 1 - k; cx.fillStyle = '#ffffff'; for (let i = 0; i < 6; i++) { const a = i * 1.05; cx.beginPath(); cx.arc(f.x + Math.cos(a) * f.r * k, f.y + Math.sin(a) * f.r * k * .6, 4 * (1 - k) + 1, 0, 7); cx.fill(); } }
    if (f.type === 'ice') { cx.globalAlpha = 1 - k; cx.strokeStyle = '#d6f4ff'; cx.lineWidth = 3; for (let i = 0; i < 8; i++) { const a = i * .785; cx.beginPath(); cx.moveTo(f.x, f.y - 10); cx.lineTo(f.x + Math.cos(a) * f.r * (.5 + k * .5), f.y - 10 + Math.sin(a) * f.r * .5 * (.5 + k * .5)); cx.stroke(); } }
    if (f.type === 'shard') { cx.globalAlpha = 1 - k; cx.fillStyle = '#e4f8ff'; cx.strokeStyle = '#6cc4ff'; for (let i = 0; i < 7; i++) { const a = i * .9, d = 70 * k; cx.save(); cx.translate(f.x + Math.cos(a) * d, f.y + Math.sin(a) * d * .6); cx.rotate(a); cx.beginPath(); cx.moveTo(10, 0); cx.lineTo(0, -4); cx.lineTo(-8, 0); cx.lineTo(0, 4); cx.closePath(); cx.fill(); cx.stroke(); cx.restore(); } }
    if (f.type === 'ring') { cx.globalAlpha = 1 - k; cx.strokeStyle = f.c; cx.shadowColor = f.c; cx.shadowBlur = 16; cx.lineWidth = 10 * (1 - k) + 2; cx.beginPath(); cx.ellipse(f.x, f.y, f.r * (.3 + k * .7), f.r * (.3 + k * .7) * .55, 0, 0, 7); cx.stroke(); }
    if (f.type === 'nova') { const r = f.r * (.2 + k * .8);
      cx.globalAlpha = .4 * (1 - k); cx.fillStyle = '#bfefff'; cx.beginPath(); cx.ellipse(f.x, f.y, r, r * .55, 0, 0, 7); cx.fill();
      cx.globalAlpha = 1 - k; cx.strokeStyle = '#ffffff'; cx.shadowColor = '#8fd8ff'; cx.shadowBlur = 20; cx.lineWidth = 8; cx.stroke();
      for (let i = 0; i < 14; i++) { const a = i * .449, x = f.x + Math.cos(a) * r, y = f.y + Math.sin(a) * r * .55; cx.fillStyle = '#e4f8ff'; cx.beginPath(); cx.moveTo(x, y - 34 * (1 - k)); cx.lineTo(x + 8, y); cx.lineTo(x - 8, y); cx.closePath(); cx.fill(); } }
    if (f.type === 'meteor') { if (f.t < .4) { const q = f.t / .4, mx = f.x + 260 * (1 - q), my = f.y - 520 * (1 - q);
        cx.globalAlpha = .35; cx.fillStyle = '#ff5a1f'; cx.beginPath(); cx.ellipse(f.x, f.y, 140 * q, 60 * q, 0, 0, 7); cx.fill();
        cx.globalAlpha = 1; const g = cx.createRadialGradient(mx, my, 2, mx, my, 34); g.addColorStop(0, '#fff6c0'); g.addColorStop(.5, '#ff8a2a'); g.addColorStop(1, 'rgba(255,80,20,0)'); cx.fillStyle = g; cx.beginPath(); cx.arc(mx, my, 34, 0, 7); cx.fill();
        cx.strokeStyle = 'rgba(255,140,40,.6)'; cx.lineWidth = 16; cx.lineCap = 'round'; cx.beginPath(); cx.moveTo(mx, my); cx.lineTo(mx + 90, my - 180); cx.stroke(); } }
    if (f.type === 'sky') { cx.globalAlpha = 1 - k; cx.strokeStyle = '#fff9b0'; cx.shadowColor = '#fff36b'; cx.shadowBlur = 24; cx.lineWidth = 7; cx.beginPath(); let x = f.x + rnd(-30, 30), y = f.y - 560; cx.moveTo(x, y);
      for (let i = 1; i <= 8; i++) { x = f.x + (i === 8 ? 0 : rnd(-26, 26)); y = f.y - 560 + i * 70; cx.lineTo(x, y); } cx.stroke(); cx.fillStyle = '#fff36b'; cx.globalAlpha = .5 * (1 - k); cx.beginPath(); cx.ellipse(f.x, f.y, 90, 36, 0, 0, 7); cx.fill(); }
    if (f.type === 'shock') { const r = (f.r || 700) * k; cx.globalAlpha = 1 - k; cx.strokeStyle = f.c; cx.shadowColor = f.c; cx.shadowBlur = 24; cx.lineWidth = 18 * (1 - k) + 2; cx.beginPath(); cx.ellipse(f.x, f.y - 20, r, r * .6, 0, 0, 7); cx.stroke(); }
    if (f.type === 'quake') { cx.globalAlpha = (1 - k) * .6; cx.fillStyle = '#ff6a2a'; cx.beginPath(); cx.ellipse(f.x, f.y, f.r * k, f.r * k * .45, 0, 0, 7); cx.fill(); }
    if (f.type === 'arrowE') { cx.strokeStyle = '#ff6a2a'; cx.lineWidth = 4; const x = f.x + (f.tx - f.x) * k, y = f.y + (f.ty - f.y) * k; cx.beginPath(); cx.moveTo(x, y); cx.lineTo(x - (f.tx - f.x) * .06, y - (f.ty - f.y) * .06); cx.stroke(); }
    cx.restore();
  });
  if (S.shield > 0) { cx.save(); const a = Math.min(1, S.shield / S.shieldMax); cx.globalAlpha = .18 + a * .14; cx.fillStyle = '#ffe680'; cx.beginPath(); cx.arc(h.x, h.y - 40, 130, 0, 7); cx.fill();
    cx.globalAlpha = .5 + a * .3; cx.strokeStyle = '#ffd34d'; cx.lineWidth = 4; cx.stroke(); cx.restore(); }
  S.texts.forEach(t => {
    cx.save(); const life = t.lab ? 1.6 : .7; cx.globalAlpha = 1 - Math.max(0, t.t / life - .6) * 2.5;
    const y = t.y - t.t * (t.lab ? 26 : 50), sc = t.lab ? 1 : t.t < .08 ? 1.6 - t.t * 7 : 1;
    cx.translate(t.x, y); cx.scale(sc, sc); cx.textAlign = 'center'; cx.lineJoin = 'round';
    cx.font = t.lab ? '800 20px Pre' : `900 ${t.crit ? 34 : t.big ? 28 : 21}px Pre`;
    cx.strokeStyle = 'rgba(40,20,0,.9)'; cx.lineWidth = 5; cx.strokeText(t.v, 0, 0); cx.fillStyle = t.c; cx.fillText(t.v, 0, 0);
    cx.restore();
  });
  cx.restore();
  if (S.phase2) { cx.save(); cx.globalAlpha = .1 + Math.sin(S.t * 3) * .03; cx.fillStyle = '#ff4a1a'; cx.fillRect(0, 0, W, H); cx.restore(); }
  if (S.cine) drawCine();
}
function tornado(x, y, s) {
  cx.save(); cx.globalAlpha = .9;
  for (let i = 0; i < 7; i++) { const yy = y - i * 22 * s, rr = (26 + i * 10) * s; cx.strokeStyle = i % 2 ? '#ffb347' : '#ff5a1f'; cx.shadowColor = '#ff8a2a'; cx.shadowBlur = 10; cx.lineWidth = 6 * s; cx.beginPath();
    cx.ellipse(x + Math.sin(S.t * 9 + i) * 8, yy, rr, rr * .34, 0, S.t * 8 + i, S.t * 8 + i + 4.4); cx.stroke(); }
  cx.restore();
}
function drawCine() {   // 증강체를 고른 순간: 화면이 멈추고, 아이콘이 크게 박히고, 충격파
  const c = S.cine, d = CARDS[c.k], col = GCOL[c.g];
  const a = c.t < .15 ? c.t / .15 : c.t > c.life - .3 ? (c.life - c.t) / .3 : 1;
  cx.save();
  cx.globalAlpha = .55 * a; cx.fillStyle = '#05070f'; cx.fillRect(0, 0, W, H);
  if (c.t < .12) { cx.globalAlpha = (1 - c.t / .12) * .8; cx.fillStyle = '#ffffff'; cx.fillRect(0, 0, W, H); }
  cx.globalAlpha = a;
  const g = cx.createLinearGradient(0, H / 2 - 110, 0, H / 2 + 110); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(.5, col + '55'); g.addColorStop(1, 'rgba(0,0,0,0)');
  cx.fillStyle = g; cx.fillRect(0, H / 2 - 110, W, 220);
  for (let i = 0; i < 18; i++) { const an = i / 18 * Math.PI * 2 + c.t * .6; cx.strokeStyle = col; cx.globalAlpha = a * .25; cx.lineWidth = 10; cx.beginPath(); cx.moveTo(W / 2 - 250, H / 2); cx.lineTo(W / 2 - 250 + Math.cos(an) * 260, H / 2 + Math.sin(an) * 260); cx.stroke(); }
  cx.globalAlpha = a;
  const im = IMG[d.icon], sc = c.t < .2 ? 2.2 - c.t / .2 * 1.2 : 1, sz = 170 * sc;
  cx.save(); cx.shadowColor = col; cx.shadowBlur = 40; cx.beginPath(); cx.arc(W / 2 - 250, H / 2, sz / 2, 0, 7); cx.fillStyle = '#141a2e'; cx.fill(); cx.lineWidth = 6; cx.strokeStyle = col; cx.stroke(); cx.clip();
  if (im.complete) cx.drawImage(im, W / 2 - 250 - sz / 2, H / 2 - sz / 2, sz, sz); cx.restore();
  const tx = W / 2 - 130 + (c.t < .25 ? (1 - c.t / .25) * 120 : 0);
  cx.textAlign = 'left'; cx.lineJoin = 'round';
  cx.font = '800 22px Pre'; cx.fillStyle = col; cx.fillText(`${GNAME[c.g]} 증강체 ${S.aug.length}/4`, tx, H / 2 - 40);
  cx.font = '900 58px Pre'; cx.strokeStyle = 'rgba(0,0,0,.7)'; cx.lineWidth = 8; cx.strokeText(d.name, tx, H / 2 + 22); cx.fillStyle = '#ffffff'; cx.fillText(d.name, tx, H / 2 + 22);
  cx.font = '600 19px Pre'; cx.fillStyle = '#e6ecfa'; wrap(d.desc, tx, H / 2 + 60, 560, 27);
  cx.restore();
}
function wrap(s, x, y, w, lh) { let line = ''; for (const ch of s) { if (cx.measureText(line + ch).width > w) { cx.fillText(line, x, y); line = ch.trim(); y += lh; } else line += ch; } cx.fillText(line, x, y); }
function aura(p) {
  if (!S.aug.length) return;
  const els = ELS(), cols = els.length ? els.map(e => e === 'frost' ? '#8fd8ff' : e === 'fire' ? '#ff8a2a' : '#fff36b') : ['#ffe9a0'];
  const R = 90 + S.aug.length * 10;
  cx.save();
  const g = cx.createRadialGradient(p.x, p.y - 40, 10, p.x, p.y - 40, R); g.addColorStop(0, cols[0] + '66'); g.addColorStop(1, cols[0] + '00');
  cx.fillStyle = g; cx.beginPath(); cx.arc(p.x, p.y - 40, R, 0, 7); cx.fill();
  cols.forEach((c, i) => { cx.strokeStyle = c; cx.globalAlpha = .9; cx.shadowColor = c; cx.shadowBlur = 10; cx.lineWidth = 4; cx.beginPath();
    cx.ellipse(p.x, p.y + 2, 50 + i * 12, 17 + i * 4, 0, S.t * 2.4 + i, S.t * 2.4 + i + Math.PI * 1.6); cx.stroke(); });
  cx.restore();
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

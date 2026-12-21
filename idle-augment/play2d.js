/* 증강체 기획서 프로토타입: 샘플 챕터 「잿불의 숲」
   소울 스트라이크식 탑다운 방치형 전투. 규칙은 기획서 3-2, 3-5, 4-3과 상세 기획서(샘플 챕터)를 따른다.
   유저가 검, 활, 지팡이 가운데 하나를 들고, 증강체가 공격이 나가는 방식을 바꾼다(능력치 퍼센트를 올리지 않는다). 수치는 프로토타입용 예시. */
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

/* ---------- 증강체 카드 ----------
   증강체는 능력치 퍼센트를 올리지 않고 공격이 나가는 방식을 바꾼다.
   종류 t: w 무기(든 무기의 카드만), e 속성, s 스킬, a 동료. 등급 g: n 일반, r 희귀, l 전설 */
const TNAME = {w:'무기', e:'속성', s:'스킬', a:'동료'};
const WNAME = {sword:'검', bow:'활', staff:'지팡이'};
const CARDS = {
  /* 검 */
  sw_double:{t:'w', w:'sword', g:'n', name:'이어 베기', desc:'한 번 벨 때마다 반대 방향으로 한 번 더 벱니다'},
  sw_spin:  {t:'w', w:'sword', g:'n', name:'회전 베기', desc:'앞만 베던 검이 주위를 한 바퀴 벱니다'},
  sw_dash:  {t:'w', w:'sword', g:'n', name:'돌진 베기', desc:'멀리 있는 적에게 달려들며 길 위의 적을 모두 벱니다'},
  sw_wave:  {t:'w', w:'sword', g:'r', name:'검기', icon:'icon_slash_wave', desc:'벨 때마다 검기 3개가 멀리 날아갑니다'},
  sw_quake: {t:'w', w:'sword', g:'r', name:'땅 가르기', desc:'3번째 베기마다 땅을 내려찍어 앞쪽 땅이 솟아오릅니다'},
  sw_clone: {t:'w', w:'sword', g:'r', name:'그림자 분신', desc:'분신 둘이 양옆에 나타나 함께 벱니다'},
  sw_throw: {t:'w', w:'sword', g:'l', name:'돌아오는 검', desc:'검을 던져 적을 꿰뚫고 다시 받습니다. 검이 원거리 무기가 됩니다'},
  sw_giant: {t:'w', w:'sword', g:'l', name:'거대한 검', desc:'검이 거대해져, 한 번 내려찍을 때 화면 절반을 벱니다'},
  /* 활 */
  bw_double:{t:'w', w:'bow', g:'n', name:'이중 사격', desc:'한 번 쏠 때마다 화살이 두 번 날아갑니다'},
  bw_pierce:{t:'w', w:'bow', g:'n', name:'꿰뚫는 화살', icon:'icon_pierce', desc:'화살이 적을 꿰뚫고 끝까지 날아갑니다'},
  bw_bounce:{t:'w', w:'bow', g:'n', name:'튕기는 화살', desc:'화살이 맞은 적에서 옆의 적에게 2번 튕깁니다'},
  bw_fan:   {t:'w', w:'bow', g:'r', name:'부채꼴 사격', desc:'화살 5발이 부채꼴로 퍼져 나갑니다'},
  bw_bomb:  {t:'w', w:'bow', g:'r', name:'폭발 화살', desc:'화살이 적에게 꽂힌 뒤 터집니다'},
  bw_rain:  {t:'w', w:'bow', g:'r', name:'화살비', desc:'3초마다 적이 몰린 곳에 화살비가 쏟아집니다'},
  bw_blade: {t:'w', w:'bow', g:'l', name:'활대 베기', desc:'화살 대신 활대로 크게 벱니다. 활이 근접 무기가 됩니다'},
  bw_snipe: {t:'w', w:'bow', g:'l', name:'모아 쏘기', desc:'힘을 모아 화면을 가로지르는 거대한 화살 한 발을 쏩니다'},
  /* 지팡이 */
  st_twin:  {t:'w', w:'staff', g:'n', name:'쌍둥이 구체', desc:'구체가 한 번에 두 개 날아갑니다'},
  st_burst: {t:'w', w:'staff', g:'n', name:'터지는 구체', desc:'구체가 맞은 자리에서 크게 터집니다'},
  st_return:{t:'w', w:'staff', g:'n', name:'돌아오는 구체', desc:'구체가 끝까지 날아갔다 돌아오며 한 번 더 맞힙니다'},
  st_orbit: {t:'w', w:'staff', g:'r', name:'맴도는 구체', desc:'구체 4개가 주인공 주위를 돌며 닿는 적을 때립니다'},
  st_split: {t:'w', w:'staff', g:'r', name:'갈라지는 구체', desc:'구체가 적에 맞으면 작은 구체 6개로 갈라집니다'},
  st_beam:  {t:'w', w:'staff', g:'r', name:'마법 광선', desc:'구체 대신 길 위의 적을 모두 태우는 광선을 쏩니다'},
  st_blade: {t:'w', w:'staff', g:'l', name:'마법 검', desc:'지팡이 끝에 마법 검이 생겨 근접 무기로 싸우고, 벨 때마다 추가 피해가 터집니다'},
  st_hole:  {t:'w', w:'staff', g:'l', name:'빨아들이는 구체', desc:'느린 큰 구체가 적을 한곳에 끌어모은 뒤 터집니다'},
  /* 속성: 파티의 모든 공격에 속성이 붙는다 */
  el_fire:  {t:'e', g:'n', el:'fire', name:'불씨', icon:'icon_ember', desc:'파티의 모든 공격에 불이 붙습니다'},
  el_frost: {t:'e', g:'n', el:'frost', name:'서리 칼날', icon:'icon_frost_blade', desc:'파티의 모든 공격이 적을 얼립니다'},
  el_bolt:  {t:'e', g:'n', el:'bolt', name:'연쇄 번개', icon:'icon_chain_lightning', desc:'파티의 모든 공격이 옆의 적에게 번개로 튑니다'},
  el_meteor:{t:'e', g:'r', el:'fire', name:'운석', desc:'모든 공격에 불이 붙고, 4초마다 운석이 떨어집니다'},
  el_nova:  {t:'e', g:'r', el:'frost', name:'서리 폭발', desc:'모든 공격이 얼리고, 5초마다 주위를 통째로 얼립니다'},
  el_sky:   {t:'e', g:'r', el:'bolt', name:'낙뢰', desc:'모든 공격에 번개가 붙고, 3초마다 하늘에서 번개가 떨어집니다'},
  el_storm: {t:'e', g:'l', el:'fire', name:'화염 폭풍', icon:'icon_fire_storm', desc:'화염 회오리 3개가 파티 주위를 돌며 불을 붙입니다'},
  el_spear: {t:'e', g:'l', el:'frost', name:'혹한의 창', icon:'icon_frost_spear', desc:'3초마다 얼음 창 8개가 사방으로 날아가 얼립니다'},
  /* 스킬: 6초마다 쓰는 주인공 스킬 「충격파」의 모습을 바꾼다 */
  sk_echo:  {t:'s', g:'n', name:'메아리', desc:'스킬을 쓰면 잠시 뒤 같은 스킬이 한 번 더 터집니다'},
  sk_wide:  {t:'s', g:'n', name:'넓은 울림', desc:'스킬이 훨씬 넓게 퍼지고 적을 밀어냅니다'},
  sk_zone:  {t:'s', g:'r', name:'남는 장판', desc:'스킬이 끝난 자리에 5초 동안 장판이 남습니다'},
  sk_burst: {t:'s', g:'r', name:'연쇄 폭발', desc:'스킬에 맞은 적이 그 자리에서 한 번씩 터집니다'},
  sk_storm: {t:'s', g:'l', name:'다섯 번의 충격파', desc:'스킬이 적을 따라가며 다섯 번 연달아 터집니다'},
  /* 동료 */
  al_follow:{t:'a', g:'n', name:'합동 공격', desc:'주인공이 3번 공격할 때마다 동료가 모두 함께 공격합니다'},
  al_thorn: {t:'a', g:'n', name:'가시 방패', icon:'icon_hp', desc:'동료가 4초마다 가시 파동을 일으켜 적을 밀어냅니다'},
  al_guard: {t:'a', g:'r', name:'수호 결계', icon:'icon_barrier', desc:'동료가 6초마다 보호막을 걸고, 깨질 때 적을 날려 버립니다'},
  al_merc:  {t:'a', g:'r', name:'용병 카드', icon:'icon_merc', desc:'냉기 기사가 이 전투에만 합류해 얼음 베기로 싸웁니다', merc:1},
  al_king:  {t:'a', g:'l', name:'용병 대장', icon:'icon_merc', desc:'냉기 기사가 합류하고, 5초마다 주위를 통째로 얼립니다', merc:1},
  al_all:   {t:'a', g:'l', name:'총공격', desc:'5초마다 동료가 모두 6번 연달아 공격합니다'},
};
const GNAME = {n:'일반', r:'희귀', l:'전설'}, GCOL = {n:'#cfd8ea', r:'#5aa8ff', l:'#ffb02e'};
const FLOW = {n:['n','n','r','r'], r:['r','n','n','r'], l:['l','n','n','n']};
const BOOST = [1, 1.2, 1.35, 1.5];
const PICK_AFTER = {3:1, 7:2, 11:3};

/* 그림이 없는 증강체의 아이콘: 공격이 나가는 모양을 그린 약도 */
const ICON = {};
(() => {
  const TC = {w:['#3d63d8','#22397f'], e:['#e2611b','#8c2f0c'], s:['#8a4fd8','#472186'], a:['#1f9d72','#0f5a41']};
  const D = {
    cres:(g, x, y, r, a, w = 8) => { g.lineWidth = w; g.beginPath(); g.arc(x, y, r, a - 1, a + 1); g.stroke(); },
    arrow:(g, x, y, a, l) => { g.save(); g.translate(x, y); g.rotate(a); g.lineWidth = 6; g.beginPath(); g.moveTo(0, 0); g.lineTo(l - 8, 0); g.stroke(); g.beginPath(); g.moveTo(l + 6, 0); g.lineTo(l - 12, -11); g.lineTo(l - 12, 11); g.fill(); g.restore(); },
    orb:(g, x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.save(); g.globalAlpha = .35; g.lineWidth = 5; g.beginPath(); g.arc(x, y, r + 7, 0, 7); g.stroke(); g.restore(); },
    star:(g, x, y, r) => { g.beginPath(); for (let i = 0; i < 16; i++) { const q = i % 2 ? r * .5 : r; g.lineTo(x + Math.cos(i * .3927) * q, y + Math.sin(i * .3927) * q); } g.closePath(); g.fill(); },
    sword:(g, x, y, a, l, w = 9) => { g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.moveTo(0, -w / 2); g.lineTo(l - w, -w / 2); g.lineTo(l, 0); g.lineTo(l - w, w / 2); g.lineTo(0, w / 2); g.closePath(); g.fill(); g.fillRect(-4, -w * 1.3, 6, w * 2.6); g.fillRect(-20, -4, 17, 8); g.restore(); },
    ring:(g, x, y, r, w = 6) => { g.lineWidth = w; g.beginPath(); g.ellipse(x, y, r, r * .55, 0, 0, 7); g.stroke(); },
    man:(g, x, y, s = 1) => { g.beginPath(); g.arc(x, y - 15 * s, 10 * s, 0, 7); g.fill(); g.beginPath(); g.ellipse(x, y + 8 * s, 12 * s, 15 * s, 0, 0, 7); g.fill(); },
  };
  const P = {
    sw_double:g => { D.cres(g, 40, 64, 44, -.25, 10); D.cres(g, 62, 64, 44, -.25, 10); },
    sw_spin:g => { D.man(g, 64, 64, .9); g.lineWidth = 10; g.beginPath(); g.ellipse(64, 68, 46, 28, 0, .5, 6); g.stroke(); D.arrow(g, 98, 88, -2.5, 6); },
    sw_dash:g => { D.sword(g, 52, 64, 0, 62, 13); g.lineWidth = 6; [44, 64, 84].forEach((y, i) => { g.beginPath(); g.moveTo(12, y); g.lineTo(30 - (i === 1 ? 6 : 0), y); g.stroke(); }); },
    sw_quake:g => { D.sword(g, 34, 26, 1.57, 58, 12); [58, 80, 102].forEach((x, i) => { g.beginPath(); g.moveTo(x - 10, 100); g.lineTo(x, 66 - i * 12); g.lineTo(x + 10, 100); g.fill(); }); },
    sw_clone:g => { g.globalAlpha = .45; D.man(g, 32, 68, 1.1); D.man(g, 96, 68, 1.1); g.globalAlpha = 1; D.man(g, 64, 66, 1.5); },
    sw_throw:g => { D.sword(g, 48, 82, -.75, 58, 12); g.lineWidth = 7; g.beginPath(); g.arc(62, 62, 46, 1.2, 3.9); g.stroke(); D.arrow(g, 76, 107, -.35, 12); },
    sw_giant:g => { D.sword(g, 36, 94, -.8, 92, 28); },
    bw_double:g => { D.arrow(g, 22, 48, 0, 76); D.arrow(g, 22, 82, 0, 76); },
    bw_bounce:g => { D.arrow(g, 18, 96, -.95, 44); D.arrow(g, 50, 46, .75, 36); D.arrow(g, 82, 80, -.8, 30); },
    bw_fan:g => { [-.8, -.4, 0, .4, .8].forEach(a => D.arrow(g, 26, 64, a, 72)); },
    bw_bomb:g => { D.star(g, 84, 62, 32); D.arrow(g, 14, 64, 0, 40); },
    bw_rain:g => { [32, 56, 80, 104].forEach((x, i) => D.arrow(g, x, 18 + (i % 2) * 18, 1.75, 58)); },
    bw_blade:g => { g.lineWidth = 9; g.beginPath(); g.arc(24, 64, 42, -1.2, 1.2); g.stroke(); g.lineWidth = 3; g.beginPath(); g.moveTo(39, 25); g.lineTo(39, 103); g.stroke(); D.cres(g, 58, 64, 46, 0, 10); },
    bw_snipe:g => { g.save(); g.scale(1.7, 1.7); D.arrow(g, 10, 38, 0, 46); g.restore(); g.lineWidth = 4; [36, 92].forEach(y => { g.beginPath(); g.moveTo(16, y); g.lineTo(72, y); g.stroke(); }); },
    st_twin:g => { D.orb(g, 44, 46, 17); D.orb(g, 84, 82, 17); },
    st_burst:g => { D.star(g, 64, 64, 46); },
    st_return:g => { D.orb(g, 92, 50, 17); g.lineWidth = 7; g.beginPath(); g.arc(62, 62, 38, .6, 2.7); g.stroke(); D.arrow(g, 32, 86, -2, 14); },
    st_orbit:g => { D.man(g, 64, 66, .9); D.ring(g, 64, 66, 46, 4); [[18, 66], [110, 66], [64, 40], [64, 93]].forEach(p => D.orb(g, p[0], p[1], 10)); },
    st_split:g => { D.orb(g, 40, 64, 18); [-.7, 0, .7].forEach(a => { D.orb(g, 40 + Math.cos(a) * 58, 64 + Math.sin(a) * 58, 9); }); },
    st_beam:g => { D.orb(g, 26, 64, 14); g.fillRect(30, 52, 86, 24); g.globalAlpha = .4; g.fillRect(30, 42, 86, 44); },
    st_blade:g => { g.lineWidth = 9; g.beginPath(); g.moveTo(20, 108); g.lineTo(50, 78); g.stroke(); D.sword(g, 54, 74, -.785, 66, 18); },
    st_hole:g => { D.orb(g, 64, 64, 20); g.lineWidth = 6; [0, 1.57, 3.14, 4.71].forEach(a => { g.beginPath(); g.arc(64 + Math.cos(a) * 22, 64 + Math.sin(a) * 22, 26, a - .4, a + 1.4); g.stroke(); }); },
    el_meteor:g => { D.orb(g, 46, 82, 22); g.lineWidth = 9; [[66, 60, 100, 24], [54, 52, 76, 22], [76, 74, 108, 48]].forEach(p => { g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(p[2], p[3]); g.stroke(); }); },
    el_nova:g => { g.lineWidth = 8; for (let i = 0; i < 6; i++) { const a = i * 1.047; g.beginPath(); g.moveTo(64, 64); g.lineTo(64 + Math.cos(a) * 44, 64 + Math.sin(a) * 44); g.stroke(); D.orb(g, 64 + Math.cos(a) * 44, 64 + Math.sin(a) * 44, 5); } },
    el_sky:g => { g.beginPath(); [[74, 12], [34, 72], [60, 72], [48, 116], [96, 50], [68, 50]].forEach(p => g.lineTo(p[0], p[1])); g.closePath(); g.fill(); },
    sk_echo:g => { D.ring(g, 64, 64, 22, 8); g.globalAlpha = .55; D.ring(g, 64, 64, 46, 8); },
    sk_wide:g => { D.ring(g, 64, 64, 28, 8); [0, 1.57, 3.14, 4.71].forEach(a => D.arrow(g, 64 + Math.cos(a) * 30, 64 + Math.sin(a) * 22, a, 18)); },
    sk_zone:g => { g.globalAlpha = .5; g.beginPath(); g.ellipse(64, 74, 48, 27, 0, 0, 7); g.fill(); g.globalAlpha = 1; D.ring(g, 64, 74, 48, 6); [[44, 58], [64, 46], [84, 58]].forEach(p => D.orb(g, p[0], p[1], 6)); },
    sk_burst:g => { D.star(g, 42, 46, 24); D.star(g, 88, 54, 20); D.star(g, 60, 92, 22); },
    sk_storm:g => { [[28, 90], [46, 66], [66, 48], [86, 38], [104, 30]].forEach((p, i) => D.ring(g, p[0], p[1], 14 + i * 3, 6)); },
    al_follow:g => { D.man(g, 30, 44, .9); D.man(g, 30, 94, .9); D.arrow(g, 48, 44, .3, 48); D.arrow(g, 48, 92, -.3, 48); },
    al_all:g => { [30, 64, 98].forEach(y => { D.man(g, 24, y, .6); D.arrow(g, 40, y, 0, 22); D.arrow(g, 72, y, 0, 32); }); },
  };
  for (const k in CARDS) {
    const d = CARDS[k];
    if (d.icon) { ICON[k] = {src:`img2d/web/${d.icon}.webp`, im:IMG[d.icon]}; continue; }
    const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
    const col = d.el ? {fire:['#f0702a','#8c2f0c'], frost:['#3fa9e8','#144f86'], bolt:['#e0a800','#7a5200']}[d.el] : TC[d.t];
    const gr = g.createLinearGradient(0, 0, 0, 128); gr.addColorStop(0, col[0]); gr.addColorStop(1, col[1]);
    g.fillStyle = gr; g.beginPath(); g.arc(64, 64, 62, 0, 7); g.fill(); g.lineWidth = 4; g.strokeStyle = '#141a2e'; g.stroke();
    g.beginPath(); g.arc(64, 64, 60, 0, 7); g.clip();
    g.translate(64, 64); g.scale(.8, .8); g.translate(-64, -64);
    g.fillStyle = g.strokeStyle = '#fff'; g.lineCap = g.lineJoin = 'round'; g.shadowColor = 'rgba(0,0,0,.45)'; g.shadowOffsetY = 4; P[k](g);
    ICON[k] = {src:c.toDataURL(), im:c};
  }
})();

/* ---------- 적 ---------- */
const FOE = {
  ember_spirit:{hp:120, dps:7, sp:74, sz:44, r:16},
  fire_golem:{hp:3200, dps:22, sp:42, sz:104, r:40, elite:1},
  fire_archer:{hp:290, dps:0, sp:60, sz:62, r:20, ranged:1},
  ash_bat:{hp:150, dps:4, sp:112, sz:50, r:18, fly:1},
  boss_ember_lord:{hp:85000, dps:18, sp:26, sz:250, r:90, boss:1},
};
function waveFoes(w) {
  if (w <= 3) return [['ember_spirit', 30 + w * 8]];
  if (w <= 7) return [['ember_spirit', 50], ['fire_golem', w === 5 || w === 7 ? 2 : 0]];
  if (w <= 11) return [['ember_spirit', 44], ['ash_bat', 14], ['fire_archer', 6]];
  if (w <= 14) return [['ember_spirit', 60], ['ash_bat', 14], ['fire_archer', 4], ['fire_golem', w === 14 ? 3 : 1]];
  return [['boss_ember_lord', 1], ['ember_spirit', 20]];
}

/* ---------- 상태 ---------- */
let S, WEAPON = Q.get('w') || 'sword';
const L = k => S.lv[k] || 0;   // 그 증강체를 가진 만큼(보정 포함)
function reset() {
  S = {state:'start', wave:0, t:0, fightT:0, bossT:0, speed:FAST || 1, queue:[], spawnT:0,
    party:[], enemies:[], props:[], shots:[], fx:[], texts:[], bolts:[], later:[], trail:[],
    aug:[], lv:{}, flow:null, pickIdx:0, cam:{x:WW / 2 - W / 2, y:WH / 2 - H / 2},
    hp:2800, hpMax:2800, shield:0, shieldMax:0, el:{}, weapon:WEAPON, nAtk:0, zones:[], dealt:0,
    tm:{nova:2, meteor:2, sky:1.5, thorn:2, guard:0, spear:1, orb:0, orbT:0, stormTick:0, skill:3, rain:1, all:2, dash:0},
    shake:0, cine:null,
    stats:{fieldFire:0, fieldIce:0, fieldBolt:0, freezes:0, explodes:0, kills:0}, phase2:false, enraged:false, won:false, slotFlash:[0,0,0,0]};
  const al = {sword:{k:'hero', sz:80, rate:.7, dmg:70, kind:'slash', reach:105}, bow:{k:'ally_archer', sz:80, rate:.75, dmg:70, kind:'arrow'}, staff:{k:'ally_mage', sz:80, rate:1.3, dmg:95, kind:'orb'}};
  const [a1, a2] = ['sword','bow','staff'].filter(w => w !== WEAPON);
  S.party = [   // 주인공은 유저가 고른 무기를 들고, 나머지 두 무기는 동료가 든다
    {k:WPN[WEAPON].img, main:1, x:WW / 2, y:WH / 2, sz:94, cd:0, bob:0, ox:0, oy:0},
    {...al[a1], x:WW / 2 - 60, y:WH / 2 + 40, cd:.3, bob:1.3, ox:-62, oy:38},
    {...al[a2], x:WW / 2 + 55, y:WH / 2 + 45, cd:.6, bob:2.1, ox:60, oy:42},
  ];
  S.hero = S.party[0]; S.hero.tgt = {x:WW / 2, y:WH / 2}; S.hero.retT = 0; S.hero.face = 1;
  const spots = [[.3,.3],[.7,.28],[.22,.62],[.5,.72],[.8,.66],[.42,.42],[.62,.5],[.35,.85],[.88,.4],[.12,.4],[.55,.2],[.7,.85]];
  spots.forEach((p, i) => S.props.push({k:i % 2 ? 'obj_puddle' : 'obj_bush', x:p[0] * WW, y:p[1] * WH, on:false, t:0, cd:0}));
}
/* 기술 피해 비율: 공격력(또는 최대 체력)의 몇 배인지. 카드 설명과 전투가 이 표를 같이 읽는다 */
const R = {double:.8, spin:1.15, dash:2.3, wave:.55, quake:2.6, clone:.9, throwS:1.4, giant:3.4,
  arrow2:.8, pierceA:1, bounce:.75, fan:.7, bomb:1.1, rain:.6, blade:1.9, snipe:7.5,
  twin:.8, burstO:.8, ret:.9, orbit:.75, split:.7, beam:1.3, mblade:1.7, mbladeX:.9, hole:.35, holeX:3.4,
  burn:.35, boom:.8, meteor:2.2, nova:1.3, shatter:.6, sky:1.7, zap:.45, storm:.6, spear:2.2,
  skill:1.6, echo:.8, zone:.35, sburst:1.2, thorn:.8, shield:.25, guard:1.6, merc:1.2, king:1.7};
const BASE_ATK = 120;
const ATK = () => BASE_ATK;
const WPN = {sword:{img:'hero', rate:.55, mul:1.15}, bow:{img:'ally_archer', rate:.55, mul:1.05}, staff:{img:'ally_mage', rate:.7, mul:1.35}};
const reach = () => L('sw_giant') ? 270 : L('bw_blade') ? 170 + (L('bw_pierce') ? 50 : 0) : L('st_blade') ? 165 : 115;
const heroSz = () => 94 + S.aug.length * 6;
const ELS = () => Object.keys(S.el);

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
  const sc = f.boss ? 1 : 1 + .1 * (S.wave - 1), hp = f.hp * sc;
  S.enemies.push({k, x, y, ...f, hp, max:hp, dps:f.dps * (1 + .05 * (S.wave - 1)), burnT:0, chill:0, frozen:0, flash:0, atkT:rnd(.5, 2), bob:rnd(0, 6), lunge:0, kb:{x:0, y:0}});
}

/* ---------- 증강체 고르기 ---------- */
function openPick() {
  S.state = 'pick';
  const idx = S.pickIdx;
  if (idx === 0) { const r = Math.random(); S.flow = FLOW[Q.get('flow') || (r < .08 ? 'l' : r < .40 ? 'r' : 'n')]; }
  const g = S.flow[idx];
  S.cardsNow = [];
  for (let i = 0; i < 3; i++) S.cardsNow.push({k:drawCard(g, S.cardsNow.map(c => c.k)), g, rr:1});
  const force = (Q.get('force') || '').split(',')[idx];   // 테스트용: ?force=sw_wave,el_frost,...
  if (force && CARDS[force]) { S.cardsNow[0].k = force; S.cardsNow[0].g = CARDS[force].g; }
  S.pickTimer = AUTO ? .5 : 10;
  $('pickT').textContent = `증강체 선택 ${idx + 1}/4, ${['챕터 시작', '3웨이브 뒤', '7웨이브 뒤', '11웨이브 뒤'][idx]}`;
  $('pickS').innerHTML = `이번 선택은 <b>${GNAME[g]}</b> 등급입니다. 무기, 속성, 스킬, 동료 증강체가 섞여 나옵니다${BOOST[idx] > 1 ? ` (후반 보정 ×${BOOST[idx]}, 카드의 피해에 이미 반영)` : ''}.<br>지금 무기 <b>${WNAME[S.weapon]}</b>, 공격력 <b>${ATK()}</b>. 카드 아래 버튼으로 카드마다 1번 다시 뽑을 수 있습니다.`;
  renderCards(); $('ovPick').classList.add('on');
}
/* 카드 3장은 서로 다른 종류에서 나온다. exclude: 지금 화면에 있는 다른 카드, not: 다시 뽑기로 버리는 카드 */
function drawCard(g, exclude, not) {
  const owned = S.aug.map(a => a.k), has = S.aug.some(a => CARDS[a.k].merc), types = exclude.map(k => CARDS[k].t);
  const ok = Object.keys(CARDS).filter(k => { const c = CARDS[k]; return c.g === g && (!c.w || c.w === S.weapon) && !exclude.includes(k) && k !== not && !owned.includes(k) && !(c.merc && has); });
  const fresh = ok.filter(k => !types.includes(CARDS[k].t)), pool = fresh.length ? fresh : ok;
  const ts = [...new Set(pool.map(k => CARDS[k].t))], t = ts[Math.floor(Math.random() * ts.length)], c = pool.filter(k => CARDS[k].t === t);   // 종류를 먼저 고르고, 그 안에서 한 장
  return c[Math.floor(Math.random() * c.length)];
}
function bestIdx() {   // 테스트용(?best): 냉기 우선
  const sc = k => (CARDS[k].el === 'frost' || CARDS[k].merc ? 3 : CARDS[k].t === 'w' ? 2 : 1);
  return S.cardsNow.reduce((b, c, i) => sc(c.k) > sc(S.cardsNow[b].k) ? i : b, 0);
}
/* 카드 설명: 공격이 어떻게 바뀌는지와, 그 공격이 주는 피해 */
const N = (v, c) => `<em class="${c}">${v}</em>`;
const P = v => Math.round(v * 100) + '%';
function cardLines(k, b) {
  const wm = WPN[S.weapon].mul;
  const num = (v, c) => `<em class="${c} big">${Math.round(v)}</em> 피해`;
  const ad = (r, c = 'c-atk') => `${num(ATK() * r * b, c)} <small>(공격력 ${ATK()}의 ${P(r * b)})</small>`;
  const wd = r => `${num(ATK() * r * b * wm, 'c-atk')} <small>(공격력 ${ATK()}의 ${P(r * b * wm)})</small>`;   // 무기 공격
  const hit0 = Math.round(ATK() * wm), NM = {hero:'검사', ally_archer:'궁수', ally_mage:'마법사', merc_ice:'용병'};
  const allies = n => S.party.slice(1).map(p => `${NM[p.k]} ${N(Math.round(p.dmg * b), 'c-atk')}`).join(', ') + ` 피해${n}`;
  const el = {fire:[`모든 공격에 화상: ${N('3초', 'c-fire')} 동안 초당 ${ad(R.burn, 'c-fire')}`, `불탄 적은 죽을 때 폭발: ${ad(R.boom, 'c-fire')}`],
    frost:[`${N('2번', 'c-ice')} 맞은 적은 ${N('2초', 'c-ice')} 동안 빙결(보스 5번, 1초)`, `언 적이 죽으면 파편: ${ad(R.shatter, 'c-ice')}`],
    bolt:[`공격이 옆의 적 ${N('3마리', 'c-bolt')}에게 튐`, `튄 번개: ${num(hit0 * R.zap * b, 'c-bolt')} <small>(기본 공격 ${hit0}의 ${P(R.zap * b)})</small>`]}[CARDS[k].el] || [];
  switch (k) {
    case 'sw_double': return [`2번째 베기: ${wd(R.double)}`];
    case 'sw_spin':   return [`베는 범위: ${N('앞쪽 → 주위 전체', 'c-atk')}`, `회전 베기: ${wd(R.spin)}`];
    case 'sw_dash':   return [`${N('1.5초', 'c-tm')}마다 돌진, 길 위의 적: ${wd(R.dash)}`];
    case 'sw_wave':   return [`검기 ${N('3개', 'c-atk')}: 하나에 ${wd(R.wave)}`, `검기는 적을 꿰뚫음`];
    case 'sw_quake':  return [`솟는 땅: ${wd(R.quake)}`, `앞쪽 ${N('5칸', 'c-tm')}까지 이어짐`];
    case 'sw_clone':  return [`분신 ${N('2명', 'c-atk')}: 하나에 ${wd(R.clone)}`];
    case 'sw_throw':  return [`싸움 방식: ${N('근접 → 원거리', 'c-atk')}`, `날아갈 때와 돌아올 때 각각 ${wd(R.throwS)}`];
    case 'sw_giant':  return [`내려찍기: ${wd(R.giant)}`, `범위 ${N('2배 이상', 'c-atk')}, 공격은 느려짐`];
    case 'bw_double': return [`2번째 화살: ${wd(R.arrow2)}`];
    case 'bw_pierce': return [`화살 한 발이 길 위의 적을 ${N('모두 꿰뚫음', 'c-atk')}`, `화살: ${wd(R.pierceA)}`];
    case 'bw_bounce': return [`튕긴 화살: ${wd(R.bounce)}`, `튕기는 횟수 ${N('2번', 'c-atk')}`];
    case 'bw_fan':    return [`화살 ${N('1발 → 5발', 'c-atk')}: 한 발에 ${wd(R.fan)}`];
    case 'bw_bomb':   return [`폭발: 주위의 적에게 ${wd(R.bomb)}`];
    case 'bw_rain':   return [`화살 ${N('14발', 'c-atk')}: 한 발에 ${wd(R.rain)}`];
    case 'bw_blade':  return [`싸움 방식: ${N('원거리 → 근접', 'c-atk')}`, `활대 베기: ${wd(R.blade)}, 적을 밀어냄`];
    case 'bw_snipe':  return [`${N('1.6초', 'c-tm')} 동안 힘을 모아 한 발`, `거대한 화살: ${wd(R.snipe)}, 모두 꿰뚫음`];
    case 'st_twin':   return [`구체 ${N('1개 → 2개', 'c-atk')}: 하나에 ${wd(R.twin)}`];
    case 'st_burst':  return [`폭발: 주위의 적에게 ${wd(R.burstO)}`];
    case 'st_return': return [`갈 때와 올 때 각각 ${wd(R.ret)}`, `구체가 적을 꿰뚫음`];
    case 'st_orbit':  return [`구체 ${N('4개', 'c-atk')}: 닿을 때마다 ${wd(R.orbit)}`];
    case 'st_split':  return [`작은 구체 ${N('6개', 'c-atk')}: 하나에 ${wd(R.split)}`];
    case 'st_beam':   return [`공격 모양: ${N('구체 → 광선', 'c-atk')}`, `광선: 길 위의 적 모두에게 ${wd(R.beam)}`];
    case 'st_blade':  return [`싸움 방식: ${N('원거리 → 근접', 'c-atk')}`, `마법 검: ${wd(R.mblade)}`, `벨 때마다 추가 폭발: ${wd(R.mbladeX)}`];
    case 'st_hole':   return [`${N('1.6초', 'c-tm')} 동안 주위의 적을 끌어당김`, `마지막 폭발: ${wd(R.holeX)}`];
    case 'el_fire': case 'el_frost': case 'el_bolt': return el;
    case 'el_meteor': return [el[0], `운석 ${N('4개', 'c-fire')}: 하나에 ${ad(R.meteor, 'c-fire')}`];
    case 'el_nova':   return [el[0], `서리 폭발: ${ad(R.nova, 'c-ice')}, 모두 빙결`];
    case 'el_sky':    return [el[0], `번개 ${N('6번', 'c-bolt')}: 한 번에 ${ad(R.sky, 'c-bolt')}`];
    case 'el_storm':  return [`회오리: 초당 ${ad(R.storm * 4, 'c-fire')}`, el[0], `닿은 풀숲에 불이 번짐`];
    case 'el_spear':  return [`얼음 창: 하나에 ${ad(R.spear, 'c-ice')}, 꿰뚫음`, el[0], `창이 지나간 물웅덩이를 얼림`];
    case 'sk_echo':   return [`2번째 충격파: ${ad(R.echo)}`];
    case 'sk_wide':   return [`범위 ${N('240 → 400', 'c-atk')}`, `충격파: ${ad(R.skill)}`];
    case 'sk_zone':   return [`장판 위의 적: 0.5초마다 ${ad(R.zone)}`, `파티의 속성이 장판에도 붙음`];
    case 'sk_burst':  return [`폭발: 주위의 적에게 ${ad(R.sburst)}`];
    case 'sk_storm':  return [`충격파 ${N('1번 → 5번', 'c-atk')}: 한 번에 ${ad(R.skill)}`];
    case 'al_follow': return [`한 번에 ${allies('')}`];
    case 'al_thorn':  return [`가시 파동: ${ad(R.thorn, 'c-hp')}`];
    case 'al_guard':  return [`보호막: <em class="c-hp big">${Math.round(S.hpMax * R.shield * b)}</em> 흡수 <small>(최대 체력 ${S.hpMax}의 ${P(R.shield * b)})</small>`, `깨질 때 폭발: ${ad(R.guard)}`];
    case 'al_merc':   return [`얼음 베기: ${N('0.7초', 'c-tm')}마다 ${ad(R.merc, 'c-ice')}`, `한 전투에 용병은 1명만`];
    case 'al_king':   return [`얼음 베기: ${N('0.7초', 'c-tm')}마다 ${ad(R.king, 'c-ice')}`, `서리 폭발: ${ad(R.nova, 'c-ice')}`, `한 전투에 용병은 1명만`];
    case 'al_all':    return [`한 번에 ${allies(`, ${N('6번', 'c-atk')} 연속`)}`];
  }
  return [];
}
function renderCards() {
  const boost = BOOST[S.pickIdx];
  $('cards').innerHTML = S.cardsNow.map((c, i) => { const d = CARDS[c.k];
    return `<div class="cwrap"><div class="card ${c.g}" data-i="${i}"><span class="ty t-${d.t}">${TNAME[d.t]}${d.w ? ', ' + WNAME[d.w] : ''}</span><span class="gr">${GNAME[c.g]}</span><img src="${ICON[c.k].src}" alt=""><b>${d.name}</b>
      <p>${d.desc}</p><ul>${cardLines(c.k, boost).map(l => `<li>${l}</li>`).join('')}</ul></div>
      <button class="rr" data-r="${i}" ${c.rr ? '' : 'disabled'} title="${c.rr ? '이 카드만 다시 뽑기(1번)' : '이미 다시 뽑았습니다'}" aria-label="다시 뽑기"><svg viewBox="0 0 24 24" width="22" height="22"><path d="M20 12a8 8 0 1 1-2.34-5.66" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/><path d="M20 3.5v5h-5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></button></div>`; }).join('');
}
$('cards').addEventListener('click', ev => {
  const r = ev.target.closest('[data-r]');
  if (r) { const i = +r.dataset.r, c = S.cardsNow[i]; if (!c.rr) return; const k = drawCard(c.g, S.cardsNow.filter((_, j) => j !== i).map(x => x.k), c.k); if (k) c.k = k; c.rr = 0; renderCards(); return; }
  const card = ev.target.closest('.card'); if (card) choose(+card.dataset.i);
});
function choose(i) {
  const k = S.cardsNow[i].k, g = S.cardsNow[i].g, c = CARDS[k], b = BOOST[S.pickIdx];
  S.aug.push({k, g, boost:b});
  S.lv[k] = b;
  if (c.el) S.el[c.el] = Math.max(S.el[c.el] || 0, b);
  if (c.merc) S.party.push({k:'merc_ice', x:S.hero.x + 70, y:S.hero.y - 30, sz:g === 'l' ? 112 : 96, cd:0, rate:.7, dmg:ATK() * (g === 'l' ? R.king : R.merc) * b, kind:'slash', reach:g === 'l' ? 165 : 130, el:'frost', bob:.7, ox:74, oy:-34, join:1});
  S.hp = Math.min(S.hpMax, S.hp + S.hpMax * .25);
  $('ovPick').classList.remove('on');
  S.pickIdx++; renderSlots();
  S.cine = {k, g, t:0, life:1.5};   // 고르는 순간 연출
  S.shake = 14;
  S.state = 'cine';
}

/* ---------- 전투 ---------- */
const alive = () => S.enemies.filter(e => e.hp > 0);
function nearestTo(p, maxD, filter) { let b = null, bd = maxD; for (const e of S.enemies) { if (e.hp <= 0 || (filter && !filter(e))) continue; const d = dist(p, e) - (e.boss ? e.r * .7 : 0); if (d < bd) { bd = d; b = e; } } return b; }
const elCol = (els, d) => els.includes('frost') ? '#bfefff' : els.includes('fire') ? '#ffb347' : els.includes('bolt') ? '#fff36b' : d;
const inR = (e, x, y, r) => Math.hypot(e.x - x, e.y - y) < r + e.r;
const area = (x, y, r, dmg, o) => alive().forEach(e => { if (inR(e, x, y, r)) hit(e, dmg, o); });
const later = (t, f) => S.later.push({t, f});

function slashAt(p, ang, r, atk, col, wide, o = {}) {
  S.fx.push({type:'slash', x:p.x, y:p.y - 30, a:ang, r, t:0, life:.24, c:col, w:wide});
  alive().forEach(e => { if (dist(p, e) < r + e.r) hit(e, atk, {els:p.el ? [p.el] : ELS(), ...o}); });
}
function spinAt(p, r, atk, col) { S.fx.push({type:'spin', x:p.x, y:p.y - 20, r, t:0, life:.3, c:col}); area(p.x, p.y, r, atk, {els:ELS()}); }

/* 주인공의 기본 공격: 든 무기에 따라 다르고, 무기 증강체가 모양을 바꾼다 */
function heroAttack(h) {
  const w = S.weapon, A = ATK() * WPN[w].mul, els = ELS(), melee = (w === 'sword' && !L('sw_throw')) || L('bw_blade') || L('st_blade');
  const rng = melee ? reach() : 620, col = elCol(els, w === 'staff' ? '#d9a8ff' : '#ffffff');
  let t = nearestTo(h, melee ? rng + 30 : rng);
  if (w === 'sword' && L('sw_dash') && S.tm.dash <= 0) {   // 돌진 베기
    const d = alive().filter(e => { const q = dist(h, e); return q > 120 && q < 420; }).sort((a, b) => dist(h, b) - dist(h, a))[0];
    if (d) { S.tm.dash = 1.5; const x0 = h.x, y0 = h.y, a = Math.atan2(d.y - y0, d.x - x0), len = Math.max(60, dist(h, d) - 50);
      alive().forEach(e => { const u = (e.x - x0) * Math.cos(a) + (e.y - y0) * Math.sin(a), v = Math.abs(-(e.x - x0) * Math.sin(a) + (e.y - y0) * Math.cos(a)); if (u > -20 && u < len + 60 && v < 60 + e.r) hit(e, A * R.dash * L('sw_dash'), {els, big:1}); });
      for (let i = 0; i < 6; i++) S.trail.push({x:x0 + Math.cos(a) * len * i / 6, y:y0 + Math.sin(a) * len * i / 6, t:.2 + i * .04});
      S.fx.push({type:'dash', x:x0, y:y0 - 30, x2:x0 + Math.cos(a) * len, y2:y0 - 30 + Math.sin(a) * len, c:col, t:0, life:.3});
      h.x = x0 + Math.cos(a) * len; h.y = y0 + Math.sin(a) * len; h.retT = 0; S.shake = Math.max(S.shake, 5); flashSlot('sw_dash'); return true; }
  }
  if (!t) return false;
  const from = {x:h.x, y:h.y - 40}, ang = Math.atan2(t.y - (melee ? h.y : from.y + 20), t.x - h.x);
  h.face = Math.cos(ang) < 0 ? -1 : 1; h.lunge = .15; S.nAtk++;
  if (w === 'sword') {
    if (L('sw_throw')) {
      const n = L('sw_double') ? 2 : 1;
      for (let i = 0; i < n; i++) shoot(h, ang + (n > 1 ? (i - .5) * .5 : 0), {type:'blade', dmg:A * R.throwS * L('sw_throw'), pierce:1, els, ret:.42, life:3, size:L('sw_spin') ? 1.7 : 1.1, sp:900});
    } else {
      const m = L('sw_giant') ? R.giant * L('sw_giant') : 1, one = (k, a) => {
        if (L('sw_giant')) { S.fx.push({type:'giant', x:h.x, y:h.y - 20, a, r:rng, c:col, t:0, life:.4}); S.shake = Math.max(S.shake, 7); }
        if (L('sw_spin')) spinAt(h, rng, A * m * k * R.spin * L('sw_spin'), col);
        else { S.fx.push({type:'slash', x:h.x, y:h.y - 30, a, r:rng, t:0, life:.24, c:col, w:L('sw_giant') ? 2.2 : 1});
          alive().forEach(e => { if (dist(h, e) < rng + e.r && Math.cos(Math.atan2(e.y - h.y, e.x - h.x) - a) > -.1) hit(e, A * m * k, {els, big:!!L('sw_giant')}); }); } };
      one(1, ang);
      if (L('sw_double')) later(.13, () => one(R.double * L('sw_double'), ang + .5));
    }
    if (L('sw_wave')) [-.35, 0, .35].forEach(da => shoot(h, ang + da, {type:'wave', dmg:A * R.wave * L('sw_wave'), pierce:1, els, size:1.25}));
    if (L('sw_clone')) [-1, 1].forEach(s => { const c = {x:h.x - Math.sin(ang) * 80 * s, y:h.y + Math.cos(ang) * 60 * s}; S.fx.push({type:'clone', ...c, t:0, life:.35, face:h.face}); later(.06, () => slashAt({...c, el:null}, ang, 115, A * R.clone * L('sw_clone'), '#a58cff', 1)); });
    if (L('sw_quake') && S.nAtk % 3 === 0) { flashSlot('sw_quake');
      for (let i = 1; i <= 5; i++) later(.05 * i, () => { const x = h.x + Math.cos(ang) * 75 * i, y = h.y + Math.sin(ang) * 75 * i; S.fx.push({type:'spike', x, y, t:0, life:.45, s:1 + i * .12, c:elCol(els, '#c99a63')}); area(x, y, 52, A * R.quake * L('sw_quake') * .5, {els, big:1, noCrit:1}); S.shake = Math.max(S.shake, 5); }); }
  } else if (w === 'bow') {
    if (L('bw_blade')) {
      const one = k => { slashAt(h, ang, rng, A * R.blade * L('bw_blade') * k, elCol(els, '#c8ffb0'), 1.6, {kb:{x:h.x, y:h.y, f:50}}); };
      one(1); if (L('bw_double')) later(.13, () => one(R.arrow2 * L('bw_double')));
      if (L('bw_bounce') && t) { const o = alive().filter(e => e !== t && dist(e, t) < 320).slice(0, 3); o.forEach(e => { zap(t, e); hit(e, A * R.bounce * L('bw_bounce'), {els}); }); }
    } else {
      const as = L('bw_fan') ? [-.5, -.25, 0, .25, .5] : [0], m = L('bw_snipe') ? R.snipe * L('bw_snipe') : L('bw_fan') ? R.fan * L('bw_fan') : 1;
      const vol = k => as.forEach(da => shoot(h, ang + da, {type:'arrow', dmg:A * m * k * (L('bw_pierce') ? R.pierceA * L('bw_pierce') : 1), pierce:!!(L('bw_pierce') || L('bw_snipe')), els, big:L('bw_snipe') ? 1 : 0, size:L('bw_snipe') ? 4 : L('bw_fan') ? 1.6 : 1.3, bounce:L('bw_bounce') ? 2 : 0, bomb:L('bw_bomb'), life:L('bw_snipe') ? 1.3 : .9}));
      vol(1); if (L('bw_double')) later(.13, () => vol(R.arrow2 * L('bw_double')));
      if (L('bw_snipe')) { S.shake = Math.max(S.shake, 8); boom(h.x + Math.cos(ang) * 50, h.y - 40 + Math.sin(ang) * 50, '#ffe680', 70, true); }
    }
  } else {
    if (L('st_blade')) {
      const one = (k, a) => { slashAt(h, a, rng, A * R.mblade * L('st_blade') * k, elCol(els, '#d08cff'), 1.8); boom(h.x + Math.cos(a) * rng * .7, h.y - 20 + Math.sin(a) * rng * .7, '#c06bff', L('st_burst') ? 130 : 85, true);
        area(h.x + Math.cos(a) * rng * .7, h.y + Math.sin(a) * rng * .7, L('st_burst') ? 130 : 85, A * R.mbladeX * L('st_blade') * k * (L('st_burst') ? 1.5 : 1), {els, noCrit:1}); };
      one(1, ang); if (L('st_twin')) later(.12, () => one(R.twin * L('st_twin'), ang + .4)); if (L('st_return')) later(.24, () => one(R.ret * L('st_return') * .7, ang + Math.PI));
    } else if (L('st_beam')) {
      (L('st_twin') ? [-.13, .13] : [0]).forEach(da => { const a = ang + da, len = 680, k = L('st_twin') ? R.twin * L('st_twin') : 1;
        S.fx.push({type:'beam', x:h.x, y:h.y - 40, a, len, c:elCol(els, '#d08cff'), t:0, life:.3});
        const fire = (kk) => alive().forEach(e => { const ex = e.x - h.x, ey = e.y - h.y, u = ex * Math.cos(a) + ey * Math.sin(a), v = Math.abs(-ex * Math.sin(a) + ey * Math.cos(a)); if (u > 0 && u < len && v < 34 + e.r) { hit(e, A * R.beam * L('st_beam') * k * kk, {els}); if (L('st_burst') && Math.random() < .3) { boom(e.x, e.y, '#c58cff', 80, true); area(e.x, e.y, 80, A * R.burstO * L('st_burst') * .5, {noCrit:1}); } } });
        fire(1); if (L('st_return')) later(.15, () => fire(R.ret * L('st_return') * .6)); });
    } else {
      const as = L('st_twin') ? [-.16, .16] : [0], k = L('st_twin') ? R.twin * L('st_twin') : 1;
      if (L('st_hole')) as.forEach(da => shoot(h, ang + da, {type:'hole', dmg:A * R.hole * L('st_hole') * k, xd:A * R.holeX * L('st_hole') * k, pierce:1, els, sp:210, life:1.6, tick:0, big:1, rr:L('st_burst') ? 240 : 180}));
      else as.forEach(da => shoot(h, ang + da, {type:'orb', dmg:A * k * (L('st_return') ? R.ret * L('st_return') : 1), els, size:1.5, pierce:!!L('st_return'), ret:L('st_return') ? .5 : 0, life:L('st_return') ? 3 : .9, sp:L('st_return') ? 760 : 820, xb:L('st_burst') ? A * R.burstO * L('st_burst') : 0, split:L('st_split') ? A * R.split * L('st_split') : 0}));
    }
  }
  if (L('al_follow') && S.nAtk % 3 === 0) { flashSlot('al_follow'); S.party.forEach((p, i) => { if (i) later(.05 * i, () => allyAttack(p, L('al_follow'))); }); }
  ['sw_double','sw_spin','sw_wave','sw_clone','sw_throw','sw_giant','bw_double','bw_pierce','bw_bounce','bw_fan','bw_bomb','bw_blade','bw_snipe','st_twin','st_burst','st_return','st_split','st_beam','st_blade','st_hole'].forEach(flashSlot);
  return true;
}
const heroRate = () => WPN[S.weapon].rate * (L('sw_giant') ? 1.7 : L('bw_snipe') ? 2.9 : L('st_hole') ? 2.2 : L('sw_throw') ? 1.35 : 1);
function allyAttack(p, k = 1) {
  const atk = p.dmg * k;
  if (p.kind === 'slash') { const t = nearestTo(p, p.reach + 60); if (!t) return false;
    slashAt(p, Math.atan2(t.y - p.y, t.x - p.x), p.reach, atk, p.el === 'frost' ? '#bfefff' : elCol(ELS(), '#ffffff'), 1.2); p.lunge = .15; return true; }
  const t = nearestTo(p, 560); if (!t) return false;
  const ang = Math.atan2(t.y - (p.y - 40), t.x - p.x);
  shoot(p, ang, p.kind === 'arrow' ? {type:'arrow', dmg:atk, els:ELS(), size:1} : {type:'orb', dmg:atk, els:ELS(), size:1, xb:atk * .5});
  return true;
}
function shoot(p, ang, o) {
  const sp = o.sp || (o.type === 'wave' ? 640 : o.type === 'spear' ? 720 : 820);
  S.shots.push({x:p.x, y:p.y - 40, vx:Math.cos(ang) * sp, vy:Math.sin(ang) * sp, life:o.type === 'spear' ? 1.2 : .9, age:0, spd:sp, hitSet:new Set(), ...o});
}
/* 주인공 스킬 「충격파」: 6초마다. 스킬 증강체가 모습을 바꾼다 */
function castSkill() {
  const r = L('sk_wide') ? 400 : 240, d = ATK() * R.skill * (L('sk_wide') || 1), els = ELS(), h = S.hero;
  const one = (x, y, k) => {
    S.fx.push({type:'ring', x, y, r:r * 1.05, c:elCol(els, '#c9a6ff'), t:0, life:.5}); S.fx.push({type:'wave0', x, y, r, c:elCol(els, '#b58cff'), t:0, life:.4}); S.shake = Math.max(S.shake, 6);
    const hs = alive().filter(e => inR(e, x, y, r));
    hs.forEach(e => hit(e, d * k, {els, noCrit:1, big:1, kb:L('sk_wide') ? {x, y, f:140} : null}));
    if (L('sk_burst')) hs.slice(0, 14).forEach((e, i) => later(.1 + .03 * i, () => { boom(e.x, e.y - 15, '#d08cff', 80, true); area(e.x, e.y, 70, ATK() * R.sburst * L('sk_burst') * k, {els, noCrit:1}); }));
    if (L('sk_zone')) S.zones.push({x, y, r:r * .8, t:5, tick:0, d:ATK() * R.zone * L('sk_zone') * k});
  };
  if (L('sk_storm')) { for (let i = 0; i < 5; i++) later(.28 * i, () => { const t = i ? alive().filter(e => dist(e, h) < 560).sort(() => Math.random() - .5)[0] : null; one(t ? t.x : h.x, t ? t.y : h.y, L('sk_storm')); }); }
  else one(h.x, h.y, 1);
  if (L('sk_echo')) later(.7, () => one(h.x, h.y, R.echo / R.skill * L('sk_echo') * (L('sk_storm') || 1)));
  ['sk_echo','sk_wide','sk_zone','sk_burst','sk_storm'].forEach(flashSlot);
}
function hit(e, dmg, o = {}) {
  if (e.hp <= 0) return;
  const els = o.els || [];
  const crit = !o.noCrit && Math.random() < .08;
  let d = dmg * (crit ? 2 : 1);
  if (els.includes('frost') && e.boss) d *= 1.5;
  if (e.frozen > 0) d *= 1.2;
  if (!e.fly && S.props.some(p => p.k === 'obj_puddle' && p.on && dist(p, e) < 90)) d *= 1.2;
  S.dealt += Math.min(d, e.hp);
  e.hp -= d; e.flash = .08;
  if (crit || e.boss || e.elite || o.big || Math.random() < .35)
    S.texts.push({x:e.x + rnd(-14, 14), y:e.y - e.sz * .8, v:Math.round(d), crit, t:0, big:o.big,
      c:crit ? '#ff4d6a' : o.field ? '#ffb347' : els.includes('frost') ? '#a8e4ff' : els.includes('fire') ? '#ffa24a' : els.includes('bolt') ? '#fff36b' : '#ffe15a'});
  if (els.includes('fire')) { e.burnT = 3; fieldReact(e, 'fire'); }
  if (els.includes('frost')) {
    fieldReact(e, 'frost');
    e.chill++; if (e.chill >= (e.boss ? 5 : 2) && e.frozen <= 0 && !(e.boss && e.imm > 0)) { e.chill = 0; e.frozen = e.boss ? 1 : 2; if (e.boss) e.imm = 4; S.stats.freezes++; S.fx.push({type:'ice', x:e.x, y:e.y, t:0, life:.5, r:e.r + 16}); }
  }
  if (els.includes('bolt') && !o.chain && Math.random() < .6) {
    alive().filter(o2 => o2 !== e && dist(o2, e) < 260).slice(0, 3).forEach(o2 => { zap(e, o2); hit(o2, dmg * R.zap * S.el.bolt, {els:['bolt'], chain:1}); });
    const pud = S.props.find(p => p.k === 'obj_puddle' && !p.on && dist(p, e) < 260 && p.cd <= 0);
    if (pud) waterArc(pud, ATK() * .7 * S.el.bolt);
  }
  if (o.kb && !e.boss) { const a = Math.atan2(e.y - o.kb.y, e.x - o.kb.x); e.kb.x += Math.cos(a) * o.kb.f; e.kb.y += Math.sin(a) * o.kb.f; }
  if (e.hp <= 0) killed(e);
}
function killed(e) {
  S.stats.kills++;
  S.fx.push({type:'pop', x:e.x, y:e.y - e.sz * .3, t:0, life:.35, r:e.r * 1.4});
  if (e.burnT > 0 && S.el.fire) {   // 불탄 적은 터진다(연쇄)
    S.stats.explodes++; boom(e.x, e.y - 10, '#ff8a2a', 110, true); S.shake = Math.max(S.shake, 2);
    later(.06, () => area(e.x, e.y, 95, ATK() * R.boom * S.el.fire, {els:['fire'], noCrit:1}));
  }
  if (e.frozen > 0 && S.el.frost) {   // 얼어붙은 적은 깨지며 파편
    S.fx.push({type:'shard', x:e.x, y:e.y - 20, t:0, life:.45});
    later(.05, () => area(e.x, e.y, 80, ATK() * R.shatter * S.el.frost, {els:['frost'], noCrit:1}));
  }
  if (e.boss) { boom(e.x, e.y - 80, '#ffd34d', 300, true); S.shake = 20; S.won = true; S.state = 'over'; setTimeout(end, 900); }
}

/* ---------- 주기적으로 나가는 공격 ---------- */
function frostNova(k) { const h = S.hero, r = 300; S.fx.push({type:'nova', x:h.x, y:h.y, r, t:0, life:.6}); S.shake = Math.max(S.shake, 6);
  alive().forEach(e => { if (dist(e, h) < r + e.r) { hit(e, ATK() * R.nova * k, {els:['frost'], noCrit:1, big:1}); if (!e.boss) e.frozen = 2; } });
  S.props.filter(p => p.k === 'obj_puddle' && !p.on && dist(p, h) < r + 120).forEach(p => fieldReact(p, 'frost')); }
function augSkills(dt) {
  const h = S.hero, tm = S.tm;
  if (tm.dash > 0) tm.dash -= dt;
  if ((tm.skill -= dt) <= 0 && nearestTo(h, 260)) { tm.skill = 6; castSkill(); }
  if (L('al_thorn') && (tm.thorn -= dt) <= 0) { tm.thorn = 4;
    S.fx.push({type:'ring', x:h.x, y:h.y, r:230, c:'#7dff9a', t:0, life:.45}); flashSlot('al_thorn');
    alive().forEach(e => { if (dist(e, h) < 230 + e.r) hit(e, ATK() * R.thorn * L('al_thorn'), {kb:{x:h.x, y:h.y, f:160}, noCrit:1}); }); }
  if ((L('el_nova') || L('al_king')) && (tm.nova -= dt) <= 0) { tm.nova = 5; frostNova(L('el_nova') || L('al_king')); flashSlot('el_nova'); flashSlot('al_king'); }
  if (L('el_meteor') && (tm.meteor -= dt) <= 0) { tm.meteor = 4; flashSlot('el_meteor');
    const c = alive().filter(e => dist(e, h) < 620).sort(() => Math.random() - .5); for (let i = 0; i < 4 && c.length; i++) { const e = c[i % c.length]; later(.1 * i, () => S.fx.push({type:'meteor', x:e.x, y:e.y, t:0, life:.5, done:0})); } }
  if (L('el_sky') && (tm.sky -= dt) <= 0) { tm.sky = 3; flashSlot('el_sky');
    const c = alive().filter(e => dist(e, h) < 640).sort(() => Math.random() - .5);
    for (let i = 0; i < 6 && c.length; i++) { const e = c[i % c.length]; later(.07 * i, () => { if (e.hp <= 0) return; S.fx.push({type:'sky', x:e.x, y:e.y, t:0, life:.3}); S.shake = Math.max(S.shake, 4);
      area(e.x, e.y, 70, ATK() * R.sky * L('el_sky'), {els:['bolt'], chain:1, big:1, noCrit:1});
      const pud = S.props.find(p => p.k === 'obj_puddle' && !p.on && dist(p, e) < 260 && p.cd <= 0); if (pud) waterArc(pud, ATK() * .7 * L('el_sky')); }); } }
  if (L('al_guard') && (tm.guard -= dt) <= 0 && S.shield <= 0) { tm.guard = 6;
    S.shieldMax = S.shield = S.hpMax * R.shield * L('al_guard'); S.fx.push({type:'ring', x:h.x, y:h.y - 30, r:140, c:'#ffd34d', t:0, life:.5}); flashSlot('al_guard'); }
  if (L('al_all') && (tm.all -= dt) <= 0) { tm.all = 5; flashSlot('al_all'); S.party.forEach((p, i) => { if (!i) return; boom(p.x, p.y - 40, '#ffd34d', 60); for (let n = 0; n < 6; n++) later(.13 * n + .03 * i, () => allyAttack(p, L('al_all'))); }); }
  if (L('el_spear') && (tm.spear -= dt) <= 0) { tm.spear = 3; flashSlot('el_spear'); S.shake = Math.max(S.shake, 5);
    for (let i = 0; i < 8; i++) shoot(h, i * Math.PI / 4 + S.t, {type:'spear', dmg:ATK() * R.spear * L('el_spear'), pierce:1, els:['frost'], big:1}); }
  if (L('bw_rain') && (tm.rain -= dt) <= 0) { const t = alive().filter(e => dist(e, h) < 600).sort((a, b) => b.r - a.r || Math.random() - .5)[0];
    if (t) { tm.rain = 3; flashSlot('bw_rain'); const x = t.x, y = t.y; for (let i = 0; i < 14; i++) later(.05 * i, () => { const ax = x + rnd(-120, 120), ay = y + rnd(-75, 75); S.fx.push({type:'rain', x:ax, y:ay, t:0, life:.3, c:elCol(ELS(), '#ffe680')}); later(.18, () => area(ax, ay, 48, ATK() * WPN.bow.mul * R.rain * L('bw_rain'), {els:ELS(), noCrit:1})); }); } }
  tm.orb += dt * 2.6;
  if (L('st_orbit') && (tm.orbT -= dt) <= 0) { tm.orbT = .2; orbitPos().forEach(o => area(o.x, o.y, 34, ATK() * WPN.staff.mul * R.orbit * L('st_orbit') * (L('st_burst') ? 1.2 : 1), {els:ELS(), noCrit:1})); }
  if (L('el_storm') && (tm.stormTick -= dt) <= 0) { tm.stormTick = .25;
    stormPos().forEach(o => { area(o.x, o.y, 60, ATK() * R.storm * L('el_storm'), {els:['fire'], noCrit:1});
      S.props.filter(p => p.k === 'obj_bush' && !p.on && Math.hypot(p.x - o.x, p.y - o.y) < 110).forEach(igniteBush); }); }
  S.zones.forEach(z => { z.t -= dt; if ((z.tick -= dt) <= 0) { z.tick = .5; area(z.x, z.y, z.r, z.d, {els:ELS(), noCrit:1}); } }); S.zones = S.zones.filter(z => z.t > 0);
}
const stormPos = () => [0, 1, 2].map(i => { const a = S.tm.orb + i * 2.094; return {x:S.hero.x + Math.cos(a) * 190, y:S.hero.y + Math.sin(a) * 120}; });
const orbitPos = () => [0, 1, 2, 3].map(i => { const a = S.tm.orb * 1.5 + i * 1.571; return {x:S.hero.x + Math.cos(a) * 125, y:S.hero.y + Math.sin(a) * 80}; });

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
  
  S.trail.forEach(t => t.t -= dt); S.trail = S.trail.filter(t => t.t > 0).slice(-8);
  S.party.forEach((p, i) => {
    p.bob += dt * 6; if (p.lunge > 0) p.lunge -= dt; if (p.join > 0) p.join = Math.max(0, p.join - dt);
    if (i > 0) { p.x += (h.x + p.ox - p.x) * Math.min(1, dt * 3); p.y += (h.y + p.oy - p.y) * Math.min(1, dt * 3); }
  });

  const enr = S.enraged ? 2 : 1;
  alive().forEach(e => {
    e.bob += dt * 7; if (e.imm > 0) e.imm -= dt; if (e.flash > 0) e.flash -= dt; if (e.lunge > 0) e.lunge -= dt;
    if (e.kb.x || e.kb.y) { e.x += e.kb.x * dt * 6; e.y += e.kb.y * dt * 6; e.kb.x *= .82; e.kb.y *= .82; if (Math.abs(e.kb.x) + Math.abs(e.kb.y) < 2) e.kb.x = e.kb.y = 0; }
    if (e.burnT > 0) { e.burnT -= dt; if ((e.burnK = (e.burnK || 0) - dt) <= 0) { e.burnK = .5; hit(e, ATK() * R.burn * .5 * (S.el.fire || 1), {noCrit:1}); } }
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
      if ((p.tick -= dt) <= 0) { p.tick = .5; alive().forEach(e => { if (!e.fly && dist(e, p) < 130) hit(e, ATK() * .3, {field:1, noCrit:1}); }); }
      if (S.phase2 && p.t <= 0) p.t = 1;
    }
    if (p.t <= 0) p.on = false;
  });

  if (S.state === 'fight') {
    S.party.forEach(p => { p.cd -= dt; if (p.cd <= 0 && (p.main ? heroAttack(p) : allyAttack(p))) p.cd = p.main ? heroRate() : p.rate; });
    augSkills(dt);
  }
  S.later.forEach(l => l.t -= dt); const due = S.later.filter(l => l.t <= 0); S.later = S.later.filter(l => l.t > 0); due.forEach(l => l.f());

  S.fx.forEach(f => {
    if (f.type === 'meteor' && f.t >= .4 && !f.done) { f.done = 1; boom(f.x, f.y, '#ff6a1f', 150, true); S.shake = Math.max(S.shake, 6);
      alive().forEach(e => { if (dist(e, f) < 140) hit(e, ATK() * R.meteor * L('el_meteor'), {els:['fire'], big:1, kb:{x:f.x, y:f.y, f:90}}); });
      S.props.filter(p => p.k === 'obj_bush' && !p.on && dist(p, f) < 220).forEach(igniteBush); }
  });

  S.shots.forEach(s => {
    s.age += dt; s.life -= dt;
    if (s.ret && s.age > s.ret) {   // 돌아오는 검, 돌아오는 구체
      if (!s.back) { s.back = 1; s.hitSet.clear(); }
      const a = Math.atan2(h.y - 40 - s.y, h.x - s.x); s.vx = Math.cos(a) * s.spd; s.vy = Math.sin(a) * s.spd;
      if (Math.hypot(h.x - s.x, h.y - 40 - s.y) < 40) s.life = 0;
    }
    s.x += s.vx * dt; s.y += s.vy * dt;
    if (s.type === 'hole') {   // 적을 끌어모은 뒤 터진다
      const fin = s.life <= 0; s.tick -= dt;
      alive().forEach(e => { const dx = s.x - e.x, dy = s.y + 20 - e.y, d = Math.hypot(dx, dy) || 1; if (d < s.rr + e.r && !e.boss && !fin) { e.x += dx / d * Math.min(d, 330 * dt); e.y += dy / d * Math.min(d, 330 * dt); } });
      if (s.tick <= 0) { s.tick = .2; area(s.x, s.y + 20, 90, s.dmg, {els:s.els, noCrit:1}); }
      if (fin) { boom(s.x, s.y + 10, '#b46bff', s.rr, true); S.shake = Math.max(S.shake, 9); area(s.x, s.y + 20, s.rr, s.xd, {els:s.els, big:1, noCrit:1}); }
      return;
    }
    for (const e of S.enemies) {
      if (e.hp <= 0 || s.hitSet.has(e)) continue;
      const rr = e.r + (s.type === 'wave' ? 34 * (s.size || 1) : s.type === 'spear' ? 30 : s.type === 'blade' ? 46 * s.size : 14 + 6 * (s.size || 1) * (s.big ? 1.6 : 1));
      if (Math.hypot(e.x - s.x, e.y - (e.fly ? 30 : e.boss ? 60 : 20) - s.y) < rr) {
        s.hitSet.add(e); hit(e, s.dmg, {els:s.els, big:s.big});
        if (s.xb) { boom(e.x, e.y - 15, elCol(s.els || [], '#c58cff'), 95, true); area(e.x, e.y, 85, s.xb, {els:s.els, noCrit:1}); }
        if (s.bomb) { const x = e.x, y = e.y; later(.3, () => { boom(x, y - 15, '#ff9a3d', 105, true); S.shake = Math.max(S.shake, 3); area(x, y, 90, ATK() * WPN.bow.mul * R.bomb * s.bomb, {els:s.els, noCrit:1}); }); }
        if (s.split) { const sd = s.split; s.split = 0; for (let i = 0; i < 6; i++) { S.shots.push({type:'orb', x:s.x, y:s.y, vx:Math.cos(i * 1.047) * 520, vy:Math.sin(i * 1.047) * 520, life:.55, age:0, spd:520, dmg:sd, els:s.els, size:.8, hitSet:new Set([e])}); } }
        if (s.bounce) { const n = alive().filter(o => o !== e && !s.hitSet.has(o) && dist(o, e) < 340).sort((a, b) => dist(a, e) - dist(b, e))[0];
          if (n) { const a = Math.atan2(n.y - 20 - s.y, n.x - s.x); S.shots.push({...s, vx:Math.cos(a) * 820, vy:Math.sin(a) * 820, life:.6, age:0, dmg:ATK() * WPN.bow.mul * R.bounce * L('bw_bounce'), bounce:s.bounce - 1, pierce:false, hitSet:new Set(s.hitSet)}); } s.bounce = 0; }
        if (!s.pierce) { s.life = 0; break; }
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
      const far = S.weapon !== 'sword' && !L('bw_blade') && !L('st_blade') || L('sw_throw') ? 1.9 : 1;
      if (d < 110 * far) h.tgt = {x:h.x - Math.cos(ang) * 140 + Math.cos(ang + side * 1.57) * 120, y:h.y - Math.sin(ang) * 140 + Math.sin(ang + side * 1.57) * 120};
      else if (d > 200 * far) h.tgt = {x:near.x - Math.cos(ang) * 110 * far, y:near.y - Math.sin(ang) * 110 * far};
      else h.tgt = {x:h.x + Math.cos(ang + side * 1.57) * 140, y:h.y + Math.sin(ang + side * 1.57) * 140};
    }
    h.tgt.x = Math.max(160, Math.min(WW - 160, h.tgt.x)); h.tgt.y = Math.max(160, Math.min(WH - 160, h.tgt.y));
  }
  const dx = h.tgt.x - h.x, dy = h.tgt.y - h.y, d = Math.hypot(dx, dy);
  const sp = 165 * dt;
  if (d > 6) { h.x += dx / d * Math.min(sp, d); h.y += dy / d * Math.min(sp, d); h.moving = true; } else h.moving = false;
  if (Math.abs(dx) > 4) h.face = dx < 0 ? -1 : 1;
}
function dmgParty(d) {
  if (S.shield > 0) { const a = Math.min(S.shield, d); S.shield -= a; d -= a;
    if (S.shield <= 0 && L('al_guard')) { const h = S.hero; S.fx.push({type:'shock', x:h.x, y:h.y, t:0, life:.5, c:'#ffd34d', r:260}); S.shake = Math.max(S.shake, 8);
      alive().forEach(e => { if (dist(e, h) < 260) hit(e, ATK() * R.guard * L('al_guard'), {kb:{x:h.x, y:h.y, f:240}, noCrit:1}); }); } }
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
    ? `${WNAME[S.weapon]}${S.weapon === 'staff' ? '를' : '을'} 들고 증강체 4개로 바꾼 공격입니다. 다른 무기를 들거나 다른 증강체를 고르면 같은 챕터에서도 전혀 다르게 싸웁니다.`
    : '증강체는 보스를 잡기 위한 전제입니다. 보스 약점(냉기)과 무대에 맞는 증강체를 고르면, 같은 성장으로 한 단계 더 나아갈 수 있습니다. 무기를 바꿔 도전할 수도 있습니다.';
  $('resA').innerHTML = S.aug.map(a => `<div><img src="${ICON[a.k].src}" alt="">${CARDS[a.k].name}<br><small style="color:#7a8296">${TNAME[CARDS[a.k].t]}, ${GNAME[a.g]}</small></div>`).join('');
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
  for (let i = 0; i < 4; i++) { const a = S.aug[i]; h += `<div class="slot${a ? ' on' : ''}">${a ? `<img src="${ICON[a.k].src}" alt="">` : `<span>${i + 1}</span>`}</div>`; }
  $('slots').innerHTML = h;
}
function flashSlot(k) { const i = S.aug.findIndex(a => a.k === k); if (i >= 0) S.slotFlash[i] = .3; }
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
  const orbs = L('el_storm') ? stormPos() : [];
  S.zones.forEach(z => { cx.save(); cx.globalAlpha = .3 * Math.min(1, z.t); cx.fillStyle = elCol(ELS(), '#a86bff'); cx.beginPath(); cx.ellipse(z.x, z.y, z.r, z.r * .55, 0, 0, 7); cx.fill(); cx.globalAlpha = .8 * Math.min(1, z.t); cx.strokeStyle = '#fff'; cx.lineWidth = 3; cx.setLineDash([18, 12]); cx.lineDashOffset = -S.t * 40; cx.stroke(); cx.restore(); });
  const Ls = [];
  S.props.filter(p => p.k === 'obj_bush').forEach(p => Ls.push({y:p.y, d:() => spr(p.on ? 'obj_bush_fire' : 'obj_bush', p.x, p.y + 10, p.on ? 100 : 84)}));
  S.trail.forEach(t => Ls.push({y:t.y - 1, d:() => spr(h.k, t.x, t.y, h.sz, {alpha:t.t * 1.4, filter:'brightness(1.6) hue-rotate(150deg)', flip:h.face < 0})}));
  S.party.forEach(p => Ls.push({y:p.y, d:() => {
    shadow(p.x, p.y, p.sz * .32);
    if (p.main) aura(p);
    const by = Math.sin(p.bob) * (p.main && h.moving ? 4 : 2);
    spr(p.k, p.x + (p.lunge > 0 ? 6 * (p.face || 1) : 0), p.y + by, p.sz, {alpha:p.join ? 1 - p.join : 1, flip:p.main && p.face < 0,
      filter:p.main && S.cine && S.cine.t < .9 ? `brightness(${1.2 + Math.sin(S.cine.t * 30) * .5})` : undefined});
  }}));
  orbs.forEach(o => Ls.push({y:o.y, d:() => tornado(o.x, o.y, 1)}));
  if (L('st_orbit')) orbitPos().forEach(o => Ls.push({y:o.y, d:() => glow(o.x, o.y - 30, 26, elCol(ELS(), '#c06bff'))}));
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
    if (s.type === 'arrow') { const k = s.size || 1; cx.scale(k, k);
      if (k > 1.1) { cx.shadowColor = els.length ? col : '#ffe680'; cx.shadowBlur = 12; }
      cx.strokeStyle = k > 1.1 ? (els.length ? col : '#ffe680') : '#6b4a2a'; cx.lineWidth = 3; cx.beginPath(); cx.moveTo(-26, 0); cx.lineTo(8, 0); cx.stroke(); cx.fillStyle = col; cx.beginPath(); cx.moveTo(14, 0); cx.lineTo(4, -5); cx.lineTo(4, 5); cx.fill(); }
    else if (s.type === 'blade') { cx.rotate(S.t * 26); const k = s.size * 1.5; cx.scale(k, k); cx.shadowColor = els.length ? col : '#bfefff'; cx.shadowBlur = 16; cx.fillStyle = '#eef6ff'; cx.strokeStyle = '#2b3f78'; cx.lineWidth = 2; cx.beginPath(); cx.moveTo(-14, -5); cx.lineTo(26, -5); cx.lineTo(36, 0); cx.lineTo(26, 5); cx.lineTo(-14, 5); cx.closePath(); cx.fill(); cx.stroke(); cx.fillStyle = '#e0a93a'; cx.fillRect(-18, -11, 5, 22); cx.fillRect(-32, -3, 15, 6); cx.globalAlpha = .25; cx.fillStyle = '#cfe8ff'; cx.beginPath(); cx.arc(0, 0, 36, 0, 7); cx.fill(); }
    else if (s.type === 'hole') { cx.rotate(-Math.atan2(s.vy, s.vx)); const r = 46 + Math.sin(S.t * 14) * 4; cx.globalAlpha = .22; cx.fillStyle = '#7a2fd0'; cx.beginPath(); cx.ellipse(0, 25, s.rr, s.rr * .55, 0, 0, 7); cx.fill(); cx.globalAlpha = 1; const g = cx.createRadialGradient(0, 0, 6, 0, 0, r); g.addColorStop(0, '#12051f'); g.addColorStop(.55, '#4a1590'); g.addColorStop(.8, els.length ? col : '#d08cff'); g.addColorStop(1, 'rgba(180,100,255,0)'); cx.fillStyle = g; cx.beginPath(); cx.arc(0, 0, r, 0, 7); cx.fill(); cx.strokeStyle = '#f0dcff'; cx.lineWidth = 4; for (let i = 0; i < 4; i++) { const a = S.t * 9 + i * 1.57; cx.beginPath(); cx.arc(Math.cos(a) * 20, Math.sin(a) * 20, 34, a, a + 1.1); cx.stroke(); } }
    else if (s.type === 'orb') { cx.scale(s.size || 1, s.size || 1); const g = cx.createRadialGradient(0, 0, 2, 0, 0, 18); g.addColorStop(0, '#fff'); g.addColorStop(.4, els.length ? col : '#c58cff'); g.addColorStop(1, 'rgba(160,90,255,0)'); cx.fillStyle = g; cx.beginPath(); cx.arc(0, 0, 18, 0, 7); cx.fill(); }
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
    if (f.type === 'dash') { cx.globalAlpha = 1 - k; cx.strokeStyle = f.c; cx.shadowColor = f.c; cx.shadowBlur = 18; cx.lineCap = 'round'; cx.lineWidth = 46 * (1 - k); cx.beginPath(); cx.moveTo(f.x, f.y); cx.lineTo(f.x2, f.y2); cx.stroke(); }
    if (f.type === 'clone') { cx.restore(); cx.save(); spr(h.k, f.x, f.y, h.sz * .95, {alpha:.65 * (1 - k * .6), filter:'brightness(.75) saturate(.5) hue-rotate(60deg)', flip:f.face < 0}); }
    if (f.type === 'spike') { const q = k < .3 ? k / .3 : 1, hh = 84 * f.s * q; cx.globalAlpha = k > .6 ? (1 - k) / .4 : 1; cx.fillStyle = f.c; cx.strokeStyle = '#4a3218'; cx.lineWidth = 3; [[-26, .6], [22, .7], [0, 1]].forEach(([o, m]) => { cx.beginPath(); cx.moveTo(f.x + o - 17, f.y + 8); cx.lineTo(f.x + o + 3, f.y + 8 - hh * m); cx.lineTo(f.x + o + 19, f.y + 8); cx.closePath(); cx.fill(); cx.stroke(); }); }
    if (f.type === 'giant') { const sw = Math.min(1, k * 2.2), a = f.a - 1.4 + sw * 1.6; cx.globalAlpha = 1 - k; cx.translate(f.x, f.y); cx.rotate(a); cx.shadowColor = f.c; cx.shadowBlur = 24; cx.fillStyle = '#eef6ff'; cx.strokeStyle = '#2b3f78'; cx.lineWidth = 5; const l = f.r * 1.05; cx.beginPath(); cx.moveTo(40, -24); cx.lineTo(l - 40, -24); cx.lineTo(l, 0); cx.lineTo(l - 40, 24); cx.lineTo(40, 24); cx.closePath(); cx.fill(); cx.stroke(); cx.fillStyle = '#e0a93a'; cx.fillRect(30, -44, 14, 88); }
    if (f.type === 'beam') { cx.translate(f.x, f.y); cx.rotate(f.a); cx.globalAlpha = 1 - k; cx.shadowColor = f.c; cx.shadowBlur = 26; cx.fillStyle = f.c; const bw = 52 * (1 - k * .7); cx.fillRect(20, -bw / 2, f.len, bw); cx.fillStyle = '#ffffff'; cx.fillRect(20, -bw / 5, f.len, bw / 2.5); }
    if (f.type === 'rain') { const q = Math.min(1, k / .6); cx.globalAlpha = k > .6 ? (1 - k) / .4 : 1; cx.strokeStyle = f.c; cx.shadowColor = f.c; cx.shadowBlur = 10; cx.lineWidth = 5; const y = f.y - 420 * (1 - q); cx.beginPath(); cx.moveTo(f.x + 12 * (1 - q), y - 62); cx.lineTo(f.x, y); cx.stroke(); cx.fillStyle = '#fff'; cx.beginPath(); cx.moveTo(f.x, y + 8); cx.lineTo(f.x - 7, y - 10); cx.lineTo(f.x + 7, y - 10); cx.fill(); }
    if (f.type === 'wave0') { cx.globalAlpha = .45 * (1 - k); cx.fillStyle = f.c; cx.beginPath(); cx.ellipse(f.x, f.y, f.r * (.4 + k * .6), f.r * (.4 + k * .6) * .55, 0, 0, 7); cx.fill(); }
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
function glow(x, y, r, c) { cx.save(); const g = cx.createRadialGradient(x, y, 2, x, y, r); g.addColorStop(0, '#ffffff'); g.addColorStop(.45, c); g.addColorStop(1, c + '00'); cx.fillStyle = g; cx.beginPath(); cx.arc(x, y, r, 0, 7); cx.fill(); cx.restore(); }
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
  const im = ICON[c.k].im, sc = c.t < .2 ? 2.2 - c.t / .2 * 1.2 : 1, sz = 170 * sc;
  cx.save(); cx.shadowColor = col; cx.shadowBlur = 40; cx.beginPath(); cx.arc(W / 2 - 250, H / 2, sz / 2, 0, 7); cx.fillStyle = '#141a2e'; cx.fill(); cx.lineWidth = 6; cx.strokeStyle = col; cx.stroke(); cx.clip();
  if (im.complete !== false) cx.drawImage(im, W / 2 - 250 - sz / 2, H / 2 - sz / 2, sz, sz); cx.restore();
  const tx = W / 2 - 130 + (c.t < .25 ? (1 - c.t / .25) * 120 : 0);
  cx.textAlign = 'left'; cx.lineJoin = 'round';
  cx.font = '800 22px Pre'; cx.fillStyle = col; cx.fillText(`${GNAME[c.g]} ${TNAME[d.t]} 증강체 ${S.aug.length}/4`, tx, H / 2 - 40);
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
reset();
let last = performance.now();
function loop(now) {
  const dt = Math.min(.05, (now - last) / 1000); last = now;
  for (let i = 0; i < S.speed; i++) update(dt);
  draw(); requestAnimationFrame(loop);
}
if (!Q.has('sim')) requestAnimationFrame(loop);
renderSlots(); updWaves(); hud();
function begin(w) { WEAPON = w; const sp = S.speed; reset(); S.speed = sp; $('ovStart').classList.remove('on'); $('ovRes').classList.remove('on'); $('bossbox').style.display = 'none'; renderSlots(); updWaves(); hud(); openPick(); }
document.querySelectorAll('.wpn').forEach(b => b.onclick = () => begin(b.dataset.w));
$('btnAgain').onclick = () => { $('ovRes').classList.remove('on'); $('ovStart').classList.add('on'); };
['sp1','sp2'].forEach((id, i) => $(id).onclick = () => { S.speed = i + 1; $('sp1').classList.toggle('on', i === 0); $('sp2').classList.toggle('on', i === 1); });
if (AUTO) setTimeout(() => begin(WEAPON), 300);
/* 테스트용(?sim): 화면을 그리지 않고 한 전투를 끝까지 계산한다 */
window.__sim = (w, pick) => { begin(w); let n = 0; while (S.state !== 'over' && S.state !== 'end' && n++ < 60000) { if (S.state === 'pick') choose(pick === 'best' ? bestIdx() : Math.floor(Math.random() * 3)); else if (S.state === 'cine') { S.cine = null; startWave(); } else update(1 / 30); }
  return {w, won:S.won, wave:S.wave, bossT:+S.bossT.toFixed(0), t:+S.fightT.toFixed(0), hp:+(S.hp / S.hpMax).toFixed(2), flow:S.flow[0], aug:S.aug.map(a => a.k)}; };
window.__S = () => S;
})();

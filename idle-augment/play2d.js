/* 증강체 기획서 프로토타입: 챕터 3개(잿불의 숲, 서리 설원, 천둥 늪), 무기 3종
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
const inPud = (p, e) => { const a = (e.x - p.x) / p.r, b = (e.y - p.y) / (p.r * .4); return a * a + b * b < 1.15; };   // 웅덩이 위에 서 있는지
const wetOf = e => e.fly ? null : S.props.find(p => p.k === 'obj_puddle' && inPud(p, e));
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

function fit() { const s = Math.min(innerWidth / W, innerHeight / H); $('stage').style.transform = `scale(${s})`; }
addEventListener('resize', fit); fit();

/* ---------- 그림 ---------- */
const IMG = {};
['hero','ally_mage','ally_archer','merc_ice','ember_spirit','fire_golem','fire_archer','ash_bat','boss_ember_lord',
 ...['ember_spirit','fire_golem','fire_archer','ash_bat','boss_ember_lord'].flatMap(n => [n + '_ice', n + '_water']), 'merc_fire','merc_bolt','pond','pond_snow','pond_swamp','pond_ice',

 'icon_atk','icon_aspd','icon_crit','icon_hp','icon_frost_blade','icon_ember','icon_chain_lightning','icon_pierce','icon_slash_wave',
 'icon_barrier','icon_frost_spear','icon_fire_storm','icon_merc'].forEach(n => { const im = new Image(); im.src = `img2d/web/${n}.webp`; IMG[n] = im; });

/* ---------- 챕터: 같은 규칙, 다른 약점과 적과 보스 ----------
   몬스터 그림은 원본의 색만 바꿔 속성을 나눈다(tools/idle-augment/recolor.py) */
const CHAP = {
  forest:{name:'잿불의 숲', foe:'화염', weak:'frost', suf:'', boss:'잿불 군주', bush:'obj_bush', pud:'obj_puddle', c:'#ff5a1f', c2:'#ffb347',
    tip:'작은 적이 떼로 몰려옵니다', p2:['2단계: 보스가 강해집니다', '공격이 빨라지고 넓어집니다'],
    g:['#6fae3c','rgba(90,150,45,.35)','rgba(140,200,80,.25)','rgba(184,140,92,.85)','rgba(150,110,70,.35)','#4f8f2c','#8fcf55','rgba(20,40,10,.45)'],
    spots:'pbpbpbpbpbpbpbppbpbp', w:w => w <= 3 ? [['ember_spirit', 30 + w * 8]] : w <= 7 ? [['ember_spirit', 50], ['fire_golem', w === 5 || w === 7 ? 2 : 0]] : w <= 11 ? [['ember_spirit', 44], ['ash_bat', 14], ['fire_archer', 6]] : [['ember_spirit', 60], ['ash_bat', 14], ['fire_archer', 4], ['fire_golem', w === 14 ? 3 : 1]]},
  snow:{name:'서리 설원', foe:'냉기', weak:'fire', suf:'_ice', boss:'서리 군주', bush:'obj_bush_ice', pud:'obj_puddle_ice', c:'#4aa8ff', c2:'#bfe6ff',
    tip:'단단한 골렘이 자주 나옵니다', p2:['2단계: 보스가 강해집니다', '공격이 빨라지고 넓어집니다'],
    g:['#dbe7f2','rgba(190,210,230,.5)','rgba(255,255,255,.55)','rgba(168,192,216,.55)','rgba(130,160,190,.35)','#a9c0d6','#ffffff','rgba(40,70,110,.4)'],
    spots:'bpbbpbbpbbpbbpbbpbbp', w:w => w <= 3 ? [['ember_spirit', 22 + w * 6], ['fire_golem', w === 3 ? 1 : 0]] : w <= 7 ? [['ember_spirit', 34], ['fire_golem', 2]] : w <= 11 ? [['ember_spirit', 30], ['fire_golem', 2], ['fire_archer', 6]] : [['ember_spirit', 40], ['fire_golem', w === 14 ? 4 : 3], ['fire_archer', 5]]},
  swamp:{name:'천둥 늪', foe:'물', weak:'bolt', suf:'_water', boss:'늪의 군주', bush:'obj_bush', pud:'obj_puddle_water', c:'#22c48a', c2:'#9dffd6',
    tip:'빠른 박쥐와 궁수가 많습니다', p2:['2단계: 보스가 강해집니다', '공격이 빨라지고 넓어집니다'],
    g:['#5a5348','rgba(80,96,66,.45)','rgba(110,104,84,.35)','rgba(66,54,66,.75)','rgba(40,34,44,.4)','#6f7d4c','#8d9a62','rgba(10,14,14,.55)'],
    spots:'ppbppppbpppbppppbppp', w:w => w <= 3 ? [['ember_spirit', 20 + w * 6], ['ash_bat', 8]] : w <= 7 ? [['ember_spirit', 26], ['ash_bat', 22], ['fire_archer', 3]] : w <= 11 ? [['ember_spirit', 26], ['ash_bat', 18], ['fire_archer', 9]] : [['ember_spirit', 34], ['ash_bat', 24], ['fire_archer', 7], ['fire_golem', w === 14 ? 2 : 1]]},
};
const EN = {fire:'화염', frost:'냉기', bolt:'번개'}, MERC = {fire:'merc_fire', frost:'merc_ice', bolt:'merc_bolt'};
let TH = CHAP.forest, chapKey = 'forest';
const GR = {};
function groundOf(key) {   // 챕터마다 한 번만 그림
  if (GR[key]) return GR[key];
  const c = GR[key] = document.createElement('canvas'), t = CHAP[key].g; c.width = WW; c.height = WH; const g = c.getContext('2d');
  g.fillStyle = t[0]; g.fillRect(0, 0, WW, WH);
  const G0 = g; { const b = document.createElement('canvas'); b.width = WW / 4; b.height = WH / 4; const g = b.getContext('2d'); g.filter = 'blur(3px)'; g.scale(.25, .25);   // 바닥 얼룩은 작게 그려 부드럽게 늘린다
  for (let i = 0; i < 900; i++) { g.fillStyle = Math.random() < .5 ? t[1] : t[2]; g.beginPath(); g.ellipse(rnd(0, WW), rnd(0, WH), rnd(20, 90), rnd(12, 50), rnd(0, 3), 0, 7); g.fill(); }
  for (let i = 0; i < 38; i++) {
    const x = rnd(100, WW - 100), y = rnd(100, WH - 100), r = rnd(60, 170);
    g.fillStyle = t[3]; for (let k = 0; k < 7; k++) { g.beginPath(); g.ellipse(x + rnd(-r, r) * .6, y + rnd(-r, r) * .4, r * rnd(.4, .8), r * rnd(.25, .5), rnd(0, 3), 0, 7); g.fill(); }
    g.fillStyle = t[4]; for (let k = 0; k < 20; k++) { g.beginPath(); g.arc(x + rnd(-r, r) * .7, y + rnd(-r, r) * .4, rnd(2, 5), 0, 7); g.fill(); }
  }
  G0.imageSmoothingQuality = 'high'; G0.drawImage(b, 0, 0, WW, WH); }
  for (let i = 0; i < 1100; i++) { const x = rnd(0, WW), y = rnd(0, WH), n = 3 + Math.floor(rnd(0, 3)); g.fillStyle = Math.random() < .5 ? t[5] : t[6]; g.globalAlpha = .75; for (let k = 0; k < n; k++) { const q = x + (k - n / 2) * 4, b = (k - n / 2) * 3 + rnd(-2, 2), l = rnd(7, 15); g.beginPath(); g.moveTo(q - 1.8, y); g.quadraticCurveTo(q + b * .2, y - l * .6, q + b, y - l); g.quadraticCurveTo(q + b * .4 + 1.6, y - l * .5, q + 1.8, y); g.fill(); } } g.globalAlpha = 1;
  if (key === 'forest') for (let i = 0; i < 160; i++) { g.fillStyle = ['#fff6d6','#ffd1e3','#fff07a'][i % 3]; g.beginPath(); g.arc(rnd(0, WW), rnd(0, WH), 3, 0, 7); g.fill(); }
  const vg = g.createRadialGradient(WW / 2, WH / 2, 500, WW / 2, WH / 2, 1500); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, t[7]); g.fillStyle = vg; g.fillRect(0, 0, WW, WH);
  return c;
}

/* ---------- 증강체 카드 ----------
   증강체는 능력치 퍼센트를 올리지 않고 공격이 나가는 방식을 바꾼다.
   종류 t: w 무기(든 무기의 카드만), e 속성, s 스킬, a 동료. 등급 g: n 일반, r 희귀, l 전설 */
const TNAME = {w:'무기', e:'속성', s:'스킬', a:'동료', h:'생존'};
const WNAME = {sword:'검', bow:'활', staff:'지팡이'};
/* 캐릭터 고유 공격, 특성, 스킬. 스킬 증강체(t:'s')는 이 스킬을 바꾼다 */
const CLASS = {   // q: 전투 중 잠깐 볼 때 쓰는 한 줄 설명
  sword:{name:'전사', role:'가까이서 버티며 베는 돌격형', hp:3000, atk:'3단 베기', atkQ:'3번째는 피해 1.8배, 벨 때마다 체력 회복',
    trait:'투지', traitQ:'가득 차면 빨라지고, 벨 때마다 회복합니다', traitN:['광폭화', '6초'],
    s:[{k:'cs_dash', name:'강철 돌격', cd:8, q:'돌진해 기절시키고, 보호막을 얻습니다'}, {k:'cs_whirl', name:'회오리 베기', cd:11, q:'12번 베는 동안 받는 피해가 40% 줄어듭니다'}]},
  bow:{name:'궁수', role:'맞힐수록 빨라지는 속사형', hp:1700, atk:'조준 사격', atkQ:'3번째 화살은 피해 2배, 적을 꿰뚫습니다',
    trait:'사냥꾼의 표식', traitQ:'3번 맞은 적에게 표식이 터집니다', traitN:['추가 피해', '168'],
    s:[{k:'cs_roll', name:'후퇴 사격', cd:7, q:'뒤로 물러나며 꿰뚫는 화살 7발을 쏩니다'}, {k:'cs_haste', name:'속사', cd:0, pas:1, q:'10번 맞히면 다 쌓이고, 화살이 1발 늘어납니다'}]},
  staff:{name:'마법사', role:'넓은 곳을 한 번에 휩쓰는 폭발형', hp:2250, atk:'마력 구체', atkQ:'4번째 구체는 크게 부풀어 폭발합니다',
    trait:'마나 충전', traitQ:'스킬을 쓰면 기본 공격이 두 번씩 나갑니다', traitN:['지속', '4초'],
    s:[{k:'cs_volley', name:'마력 탄막', cd:7, q:'구체 8개가 저마다 다른 적을 쫓아가 터집니다'}, {k:'cs_star', name:'별의 낙하', cd:12, q:'큰 별이 떨어져 적을 1초 동안 기절시킵니다'}]},
};
const CARDS = {
  /* 검 */
  sw_double:{t:'w', w:'sword', g:'n', name:'이어 베기', desc:'한 번 벨 때마다 반대 방향으로 한 번 더 벱니다'},
  sw_spin:  {t:'w', w:'sword', g:'n', name:'회전 베기', desc:'앞만 베던 검이 주위를 한 바퀴 벱니다'},
  sw_dash:  {t:'w', w:'sword', g:'n', name:'돌진 베기', desc:'멀리 있는 적에게 달려들며 길 위의 적을 모두 벱니다'},
  sw_throw: {t:'w', w:'sword', g:'r', name:'돌아오는 검', desc:'3번째 베기마다 검을 던져 적을 꿰뚫고 다시 받습니다'},
  sw_quake: {t:'w', w:'sword', g:'r', name:'땅 가르기', desc:'3번째 베기마다 땅을 내려찍어 앞쪽 땅이 솟아오릅니다'},
  sw_clone: {t:'w', w:'sword', g:'r', name:'그림자 분신', desc:'분신 둘이 양옆에 나타나 함께 벱니다'},
  sw_wave:  {t:'w', w:'sword', g:'l', name:'검기', icon:'icon_slash_wave', desc:'벨 때마다 거대한 검기 3개가 화면 끝까지 날아갑니다. 검이 원거리 무기가 됩니다'},
  sw_giant: {t:'w', w:'sword', g:'l', name:'거대한 검', desc:'검이 거대해져 한 번에 화면 절반을 내려찍고, 받는 피해가 줄어듭니다'},
  sw_counter:{t:'w', w:'sword', g:'n', name:'반격', desc:'맞을 때마다 주위를 한 바퀴 베어 되갚습니다'},
  /* 활 */
  bw_double:{t:'w', w:'bow', g:'n', name:'이중 사격', desc:'한 번 쏠 때마다 화살이 두 번 날아갑니다'},
  bw_pierce:{t:'w', w:'bow', g:'n', name:'꿰뚫는 화살', icon:'icon_pierce', desc:'화살이 적을 꿰뚫고 끝까지 날아갑니다'},
  bw_bounce:{t:'w', w:'bow', g:'n', name:'튕기는 화살', desc:'화살이 맞은 적에서 옆의 적에게 2번 튕깁니다'},
  bw_fan:   {t:'w', w:'bow', g:'r', name:'부채꼴 사격', desc:'화살 5발이 부채꼴로 퍼져 나갑니다'},
  bw_bomb:  {t:'w', w:'bow', g:'r', name:'폭발 화살', desc:'화살이 적에게 꽂힌 뒤 터집니다'},
  bw_rain:  {t:'w', w:'bow', g:'r', name:'화살비', desc:'3초마다 적이 몰린 곳에 화살비가 쏟아집니다'},
  bw_blade: {t:'w', w:'bow', g:'l', name:'활대 베기', desc:'화살 대신 활대로 크게 벱니다. 가까이서 싸우는 대신 받는 피해가 줄어듭니다'},
  bw_snipe: {t:'w', w:'bow', g:'l', name:'모아 쏘기', desc:'힘을 모아 화면을 가로지르는 거대한 화살 한 발을 쏩니다'},
  bw_homing:{t:'w', w:'bow', g:'n', name:'쫓는 화살', desc:'3번째 공격마다 적을 끝까지 쫓는 화살 3발이 나갑니다'},
  /* 지팡이 */
  st_twin:  {t:'w', w:'staff', g:'n', name:'쌍둥이 구체', desc:'구체가 한 번에 두 개 날아갑니다'},
  st_burst: {t:'w', w:'staff', g:'n', name:'터지는 구체', desc:'구체가 맞은 자리에서 크게 터집니다'},
  st_return:{t:'w', w:'staff', g:'n', name:'돌아오는 구체', desc:'구체가 끝까지 날아갔다 돌아오며 한 번 더 맞힙니다'},
  st_orbit: {t:'w', w:'staff', g:'r', name:'맴도는 구체', desc:'구체 4개가 주인공 주위를 돌며 닿는 적을 때립니다'},
  st_split: {t:'w', w:'staff', g:'r', name:'갈라지는 구체', desc:'구체가 적에 맞으면 작은 구체 6개로 갈라집니다'},
  st_beam:  {t:'w', w:'staff', g:'r', name:'마법 광선', desc:'구체 대신 길 위의 적을 모두 태우는 광선을 쏩니다'},
  st_blade: {t:'w', w:'staff', g:'l', name:'마법 검', desc:'지팡이 끝에 마법 검이 생겨 가까이서 크게 베고, 받는 피해가 줄어듭니다'},
  st_hole:  {t:'w', w:'staff', g:'l', name:'거대한 구체', desc:'느린 큰 구체가 지나가는 적을 계속 때리고, 끝에서 크게 터집니다'},
  st_chain: {t:'w', w:'staff', g:'n', name:'튕기는 구체', desc:'구체가 맞은 적에서 옆의 적에게 2번 튕깁니다'},
  /* 속성: 파티의 모든 공격에 속성이 붙는다 */
  el_fire:  {t:'e', g:'n', el:'fire', name:'불씨', icon:'icon_ember', desc:'파티의 모든 공격에 불이 붙습니다'},
  el_frost: {t:'e', g:'n', el:'frost', name:'서리 칼날', icon:'icon_frost_blade', desc:'파티의 모든 공격이 적을 얼립니다'},
  el_bolt:  {t:'e', g:'n', el:'bolt', name:'연쇄 번개', icon:'icon_chain_lightning', desc:'파티의 모든 공격이 옆의 적에게 번개로 튑니다'},
  el_meteor:{t:'e', g:'r', el:'fire', name:'운석', desc:'모든 공격에 불이 붙고, 4초마다 운석이 떨어집니다'},
  el_nova:  {t:'e', g:'r', el:'frost', name:'서리 폭발', desc:'모든 공격이 얼리고, 5초마다 주위를 통째로 얼립니다'},
  el_sky:   {t:'e', g:'r', el:'bolt', name:'낙뢰', desc:'모든 공격에 번개가 붙고, 3초마다 하늘에서 번개가 떨어집니다'},
  el_storm: {t:'e', g:'l', el:'fire', name:'화염 폭풍', icon:'icon_fire_storm', desc:'화염 회오리 3개가 파티 주위를 돌며 불을 붙입니다'},
  el_spear: {t:'e', g:'l', el:'frost', name:'혹한의 창', icon:'icon_frost_spear', desc:'3초마다 얼음 창 8개가 나란히 날아가, 길 위의 적을 모두 쓸고 얼립니다'},
  el_judge: {t:'e', g:'l', el:'bolt', name:'천벌', desc:'4초마다 화면의 모든 적에게 벼락이 떨어집니다'},
  /* 스킬: 캐릭터의 고유 스킬 2개를 바꾼다. 전설은 캐릭터 전용 */
  sk_echo:  {t:'s', g:'n', name:'메아리', desc:'고유 스킬을 쓰면 잠시 뒤 같은 스킬이 한 번 더 나갑니다'},
  sk_wide:  {t:'s', g:'n', name:'넓은 울림', desc:'고유 스킬이 닿는 범위가 훨씬 넓어집니다'},
  sk_zone:  {t:'s', g:'r', name:'남는 장판', desc:'고유 스킬을 쓴 자리에 5초 동안 장판이 남습니다'},
  sk_burst: {t:'s', g:'r', name:'연쇄 폭발', desc:'고유 스킬에 맞은 적이 그 자리에서 한 번씩 터집니다'},
  sk_rage:  {t:'s', w:'sword', g:'l', name:'대지의 분노', desc:'돌격이 끝난 자리에서 땅이 사방으로 솟고, 회오리가 적을 빨아들입니다'},
  sk_hunt:  {t:'s', w:'bow', g:'l', name:'사냥의 시간', desc:'속사가 다 쌓이면 화살이 2발 늘어나고, 3번째 공격마다 화살비가 쏟아집니다'},
  sk_star:  {t:'s', w:'staff', g:'l', name:'별의 붕괴', desc:'별이 3개 연달아 떨어지고, 마력 탄막의 구체가 8개에서 14개로 늘어납니다'},
  /* 생존: 최대 체력에 비례해 싸운다. 버티면서 이기는 길(사용자 2026-12-21) */
  hp_thorn: {t:'h', g:'n', name:'가시 갑옷', desc:'맞을 때마다 갑옷의 가시가 주위의 적을 찌릅니다'},
  hp_leech: {t:'h', g:'n', name:'생명 흡수', desc:'적을 쓰러뜨릴 때마다 체력을 회복합니다'},
  hp_quake: {t:'h', g:'r', name:'대지의 심장', desc:'4초마다 땅을 울려 주위의 적을 모두 때립니다'},
  hp_revive:{t:'h', g:'r', name:'불굴', desc:'쓰러지면 한 번 다시 일어나며 주위를 날려 버립니다'},
  hp_titan: {t:'h', g:'l', name:'거인의 힘', desc:'몸이 커지고 체력이 크게 늘며, 공격할 때마다 충격파가 퍼집니다'},
  /* 동료 */
  al_follow:{t:'a', g:'n', name:'합동 공격', desc:'주인공이 3번 공격할 때마다 동료가 모두 함께 공격합니다'},
  al_thorn: {t:'a', g:'n', name:'가시 방패', icon:'icon_hp', desc:'동료가 4초마다 가시 파동을 일으켜 적을 밀어냅니다'},
  al_guard: {t:'a', g:'r', name:'수호 결계', icon:'icon_barrier', desc:'동료가 보호막을 걸고, 깨질 때 적을 날려 버립니다'},
  al_merc:  {t:'a', g:'r', name:'용병 카드', icon:'icon_merc', desc:'{E} 기사가 이번 도전 동안 합류해, 멀리서 창을 던져 적을 꿰뚫습니다', merc:1},
  al_king:  {t:'a', g:'l', name:'용병 대장', icon:'icon_merc', desc:'{E} 기사가 합류해 창을 던지고, 5초마다 {E} 폭발로 주위를 휩씁니다', merc:1},
  al_all:   {t:'a', g:'l', name:'총공격', desc:'5초마다 동료가 모두 6번 연달아 공격합니다'},
};
const descOf = k => CARDS[k].desc.replace(/\{E\}/g, EN[TH.weak]);
const GNAME = {n:'일반', r:'희귀', l:'전설'}, GCOL = {n:'#cfd8ea', r:'#5aa8ff', l:'#ffb02e'};
/* 난이도: 보통은 증강체 4번, 어려움은 6번. 어려움은 적과 보스가 강하고 보스 패턴이 빨리 온다(사용자 2026-12-21) */
const PLAN = {
  n:{name:'보통', at:[1, 2, 3, 4], boost:[1, 1, 1, 1], foe:1, dmg:2.3, gap:1, boss:.68, bdmg:1.75, heal:1, p2:.5, pct:0, chain:0},
  h:{name:'어려움', at:[1, 2, 3, 4], boost:[1, 1, 1, 1], foe:1.2, dmg:2.4, gap:.95, boss:.74, bdmg:1.8, heal:1, p2:.5, pct:0, chain:0},
  /* 관리자의 시험(사용자 2026-12-22: 예전 프로토타입을 이 모드로): 15웨이브, 전투 중 4번 고르기, 정해진 등급 순서, 기록 경쟁 */
  t:{name:'관리자의 시험', trial:1, order:'rnlr', at:[0, 3, 7, 11], boost:[1, 1.2, 1.35, 1.5], foe:1.7, dmg:2.3, gap:1, boss:.18, bdmg:1, heal:1, p2:.5, pct:0, chain:0},
  u:{name:'관리자의 시험, 어려움', trial:1, order:'rnlrnl', at:[0, 2, 4, 7, 10, 13], boost:[1, 1.1, 1.2, 1.3, 1.4, 1.5], foe:2.8, dmg:2.9, gap:.8, boss:.32, bdmg:1, heal:.85, p2:.5, pct:0, chain:0}};
const KIND = {n:['n', 't'], h:['h', 'u']}, hardM = () => MODE === 'h' || MODE === 'u', setMode = (hard, trial) => KIND[hard ? 'h' : 'n'][trial ? 1 : 0];   // 난이도와 모드는 따로 고른다
let MODE = 'n';
/* 서리 설원은 단단한 골렘이 많아 같은 배수면 훨씬 어렵다. 어려움에서만 보스 체력과 피해를 따로 낮춘다(사용자 2026-12-21: 숲은 쉽고 설원은 못 깸) */
const EASE = {};
const PLX = {}; const PL = () => { const e = MODE === 'h' && EASE[chapKey]; if (!e) return PLAN[MODE]; const k = MODE + chapKey; return PLX[k] = PLX[k] || {...PLAN[MODE], boss:PLAN[MODE].boss * e.boss, dmg:PLAN[MODE].dmg * e.dmg, foe:PLAN[MODE].foe * e.foe}; };
const TR = () => !!PLAN[MODE].trial;
const atName = i => TR() ? (PL().at[i] ? PL().at[i] + '웨이브 뒤' : '시험 시작') : `${i + 1}장째`;
/* 챕터는 웨이브 1개와 보스전(사용자 2026-12-22 21시 11분). 증강체는 보스에게 졌을 때만 1장씩, 최대 4장(사용자 2026-12-22) */
/* 보스전의 세 가지 목표(사용자 2026-12-22 20시 30분): 보스 처치, 대규모 적 모두 처치, 버티기. 모두 30초(12/22 21시 11분 20초가 짧다는 의견으로 30초로 통일) */
const GOAL = {boss:{k:'boss', t:30, n:'보스 처치', d:'30초 안에 보스를 잡습니다'}, kill:{k:'kill', t:30, n:'모두 처치', d:'30초 안에 대규모 적을 모두 잡습니다'}, live:{k:'live', t:30, n:'버티기', d:'몰려오는 적에게서 30초를 버팁니다'}};
const goalOf = c => GOAL[{forest:'boss', snow:'kill', swamp:'live'}[c]], goal = () => TR() ? GOAL.boss : goalOf(chapKey), isB = () => goal().k === 'boss';
/* 시험용: 성장이 없는 프로토타입이라, 무기마다 막히는 정도가 같도록 보스 체력(숲), 적 체력(설원), 적 피해(늪)를 맞춘다 */
const STUCK = {forest:{sword:.165, bow:.285, staff:.195}, snow:{sword:3.2, bow:4, staff:3.07}, swamp:{sword:5.6, bow:2.5, staff:2.85}};
const stuck = () => TR() ? 1 : (window.__ST || STUCK)[chapKey][S.weapon];
const army = () => goal().k === 'kill' ? [['ember_spirit', 110], ['ash_bat', 36], ['fire_archer', 8]] : [['ember_spirit', 420], ['ash_bat', 110], ['fire_archer', 40]];
const SEQ1 = [5, 15], SEQ2 = Array.from({length:15}, (_, i) => i + 1), SEQ = () => TR() ? SEQ2 : SEQ1, NEED = .3;   // NEED: 보스 체력을 이만큼 깎아야 증강체를 받는다(일부러 지는 것 방지)

/* 그림이 없는 증강체의 아이콘: 공격이 나가는 모양을 그린 약도 */
const ICON = {};
(() => {
  const TC = {w:['#3d63d8','#22397f'], e:['#e2611b','#8c2f0c'], s:['#8a4fd8','#472186'], h:['#d8465f','#7d1d33'], a:['#1f9d72','#0f5a41']};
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
    st_hole:g => { D.orb(g, 64, 64, 34); D.ring(g, 64, 64, 50, 6); },
    el_meteor:g => { D.orb(g, 46, 82, 22); g.lineWidth = 9; [[66, 60, 100, 24], [54, 52, 76, 22], [76, 74, 108, 48]].forEach(p => { g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(p[2], p[3]); g.stroke(); }); },
    el_nova:g => { g.lineWidth = 8; for (let i = 0; i < 6; i++) { const a = i * 1.047; g.beginPath(); g.moveTo(64, 64); g.lineTo(64 + Math.cos(a) * 44, 64 + Math.sin(a) * 44); g.stroke(); D.orb(g, 64 + Math.cos(a) * 44, 64 + Math.sin(a) * 44, 5); } },
    el_sky:g => { g.beginPath(); [[74, 12], [34, 72], [60, 72], [48, 116], [96, 50], [68, 50]].forEach(p => g.lineTo(p[0], p[1])); g.closePath(); g.fill(); },
    sk_echo:g => { D.ring(g, 64, 64, 22, 8); g.globalAlpha = .55; D.ring(g, 64, 64, 46, 8); },
    sk_wide:g => { D.ring(g, 64, 64, 28, 8); [0, 1.57, 3.14, 4.71].forEach(a => D.arrow(g, 64 + Math.cos(a) * 30, 64 + Math.sin(a) * 22, a, 18)); },
    sk_zone:g => { g.globalAlpha = .5; g.beginPath(); g.ellipse(64, 74, 48, 27, 0, 0, 7); g.fill(); g.globalAlpha = 1; D.ring(g, 64, 74, 48, 6); [[44, 58], [64, 46], [84, 58]].forEach(p => D.orb(g, p[0], p[1], 6)); },
    sk_burst:g => { D.star(g, 42, 46, 24); D.star(g, 88, 54, 20); D.star(g, 60, 92, 22); },
    sk_rage:g => { [[24, 100, 26], [46, 100, 48], [70, 100, 70], [94, 100, 44], [112, 100, 24]].forEach(([x, y, q]) => { g.beginPath(); g.moveTo(x - 11, y); g.lineTo(x, y - q); g.lineTo(x + 11, y); g.fill(); }); },
    sk_hunt:g => { D.ring(g, 64, 92, 36, 7); [38, 64, 90].forEach((x, i) => D.arrow(g, x, 14 + (i % 2) * 8, 1.6, 48)); },
    sk_star:g => { D.star(g, 64, 64, 34); D.ring(g, 64, 64, 54, 6); },
    cs_dash:g => { D.sword(g, 48, 64, 0, 70, 20); g.lineWidth = 7; [40, 64, 88].forEach((y, i) => { g.beginPath(); g.moveTo(8, y); g.lineTo(i === 1 ? 24 : 36, y); g.stroke(); }); },
    cs_whirl:g => { D.sword(g, 64, 64, -.6, 50, 12); g.lineWidth = 9; g.beginPath(); g.arc(64, 64, 46, .2, 2.6); g.stroke(); g.beginPath(); g.arc(64, 64, 46, 3.4, 5.4); g.stroke(); },
    cs_roll:g => { D.man(g, 32, 70, 1.2); [-.45, 0, .45].forEach(a => D.arrow(g, 54, 64, a, 46)); },
    cs_haste:g => { [40, 64, 88].forEach((y, i) => { D.arrow(g, 34 + (i === 1 ? 14 : 0), y, 0, 62); g.lineWidth = 5; g.beginPath(); g.moveTo(8, y); g.lineTo(22 + (i === 1 ? 14 : 0), y); g.stroke(); }); },
    cs_volley:g => { [[-.9, 50], [-.3, 60], [.3, 60], [.9, 50]].forEach(([a, l]) => { g.lineWidth = 5; g.beginPath(); g.moveTo(20, 64); g.quadraticCurveTo(50, 64 + a * 66, 34 + Math.cos(a) * l, 64 + Math.sin(a) * l); g.stroke(); D.orb(g, 36 + Math.cos(a) * l, 64 + Math.sin(a) * l, 9); }); },
    cs_star:g => { D.ring(g, 64, 96, 46, 6); g.save(); g.translate(70, 60); g.rotate(.3); g.beginPath(); for (let i = 0; i < 10; i++) { const q = i % 2 ? 13 : 29, a = i * .6283 - 1.571; g.lineTo(Math.cos(a) * q, Math.sin(a) * q); } g.closePath(); g.fill(); g.restore(); g.lineWidth = 6; [[30, 14, 46, 36], [54, 6, 64, 24]].forEach(v => { g.beginPath(); g.moveTo(v[0], v[1]); g.lineTo(v[2], v[3]); g.stroke(); }); },
    at_sword:g => { D.sword(g, 34, 92, -.785, 78, 16); g.lineWidth = 7; g.beginPath(); g.moveTo(32, 74); g.lineTo(52, 94); g.stroke(); }, at_bow:g => { g.lineWidth = 8; g.beginPath(); g.arc(44, 64, 46, -1.25, 1.25); g.stroke(); g.lineWidth = 3; g.beginPath(); g.moveTo(58, 20); g.lineTo(36, 64); g.lineTo(58, 108); g.stroke(); D.arrow(g, 34, 64, 0, 66); }, at_staff:g => { D.orb(g, 82, 42, 20); g.lineWidth = 9; g.beginPath(); g.moveTo(26, 112); g.lineTo(66, 60); g.stroke(); },
    tr_sword:g => { g.beginPath(); g.moveTo(64, 14); g.quadraticCurveTo(108, 60, 92, 92); g.quadraticCurveTo(64, 124, 36, 92); g.quadraticCurveTo(26, 66, 46, 50); g.quadraticCurveTo(50, 66, 60, 66); g.quadraticCurveTo(68, 44, 64, 14); g.fill(); }, tr_bow:g => { g.lineWidth = 7; g.beginPath(); g.arc(64, 64, 36, 0, 7); g.stroke(); [0, 1.571, 3.142, 4.712].forEach(a => { g.beginPath(); g.moveTo(64 + Math.cos(a) * 22, 64 + Math.sin(a) * 22); g.lineTo(64 + Math.cos(a) * 52, 64 + Math.sin(a) * 52); g.stroke(); }); D.orb(g, 64, 64, 6); }, tr_staff:g => { g.beginPath(); g.moveTo(74, 10); g.lineTo(32, 72); g.lineTo(58, 72); g.lineTo(50, 118); g.lineTo(98, 52); g.lineTo(70, 52); g.closePath(); g.fill(); },
    sw_counter:g => { D.sword(g, 36, 96, -.785, 70, 14); g.lineWidth = 8; g.beginPath(); g.arc(64, 64, 48, 2.6, 5.2); g.stroke(); D.arrow(g, 86, 23, .6, 8); },
    bw_homing:g => { g.lineWidth = 6; [[30, -1], [98, 1]].forEach(([y, s]) => { g.beginPath(); g.moveTo(14, y); g.quadraticCurveTo(60, y + s * 14, 84, 64 + s * -10 * s); g.stroke(); }); D.arrow(g, 14, 64, 0, 78); D.ring(g, 104, 64, 14, 5); },
    st_chain:g => { D.orb(g, 24, 88, 13); D.orb(g, 64, 38, 13); D.orb(g, 104, 88, 13); g.lineWidth = 6; g.beginPath(); g.moveTo(32, 76); g.lineTo(56, 50); g.moveTo(72, 50); g.lineTo(96, 76); g.stroke(); },
    el_judge:g => { [[30, .7], [64, 1], [98, .7]].forEach(([x, s]) => { g.beginPath(); [[8, 8], [-14, 60], [0, 60], [-8, 108], [20, 48], [5, 48], [16, 8]].forEach(p => g.lineTo(x + p[0] * s, 8 + p[1] * s)); g.closePath(); g.fill(); }); },
    hp_thorn:g => { for (let i = 0; i < 8; i++) { const a = i * .785; g.beginPath(); g.moveTo(64 + Math.cos(a) * 58, 64 + Math.sin(a) * 58); g.lineTo(64 + Math.cos(a + .3) * 32, 64 + Math.sin(a + .3) * 32); g.lineTo(64 + Math.cos(a - .3) * 32, 64 + Math.sin(a - .3) * 32); g.fill(); } D.orb(g, 64, 64, 28); },
    hp_leech:g => { g.beginPath(); g.moveTo(64, 104); g.bezierCurveTo(4, 62, 22, 18, 64, 46); g.bezierCurveTo(106, 18, 124, 62, 64, 104); g.fill(); D.arrow(g, 64, 124, -1.571, 1); },
    hp_quake:g => { g.save(); g.translate(20, -8); g.scale(.7, .7); g.beginPath(); g.moveTo(64, 104); g.bezierCurveTo(4, 62, 22, 18, 64, 46); g.bezierCurveTo(106, 18, 124, 62, 64, 104); g.fill(); g.restore(); D.ring(g, 64, 94, 28, 6); D.ring(g, 64, 94, 52, 6); },
    hp_revive:g => { g.beginPath(); g.moveTo(64, 104); g.bezierCurveTo(4, 62, 22, 18, 64, 46); g.bezierCurveTo(106, 18, 124, 62, 64, 104); g.fill(); g.lineWidth = 7; g.beginPath(); g.arc(64, 64, 58, 3.6, 5.8); g.stroke(); },
    hp_titan:g => { g.beginPath(); g.arc(64, 28, 15, 0, 7); g.fill(); g.beginPath(); g.moveTo(22, 52); g.quadraticCurveTo(64, 38, 106, 52); g.lineTo(88, 80); g.lineTo(80, 116); g.lineTo(48, 116); g.lineTo(40, 80); g.closePath(); g.fill(); g.lineWidth = 15; g.beginPath(); g.moveTo(24, 58); g.lineTo(12, 88); g.moveTo(104, 58); g.lineTo(116, 88); g.stroke(); },
    al_follow:g => { D.man(g, 30, 44, .9); D.man(g, 30, 94, .9); D.arrow(g, 48, 44, .3, 48); D.arrow(g, 48, 92, -.3, 48); },
    al_all:g => { [30, 64, 98].forEach(y => { D.man(g, 24, y, .6); D.arrow(g, 40, y, 0, 22); D.arrow(g, 72, y, 0, 32); }); },
  };
  const ALL = {...CARDS}; for (const c in CLASS) { CLASS[c].s.forEach(x => ALL[x.k] = {t:'w'}); ALL['at_' + c] = {t:'a'}; ALL['tr_' + c] = {t:'e'}; }
  for (const k in ALL) {
    const d = ALL[k];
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
  ember_spirit:{hp:120, dps:7, sp:78, sz:36, r:13},
  fire_golem:{hp:3200, dps:22, sp:40, sz:178, r:62, elite:1},
  fire_archer:{hp:290, dps:0, sp:60, sz:66, r:20, ranged:1},
  ash_bat:{hp:150, dps:4, sp:114, sz:42, r:15, fly:1},
  boss_ember_lord:{hp:165000, dps:18, sp:26, sz:420, r:140, boss:1},
};
const waveFoes = w => w === 15 && !isB() ? army() : w === 15 ? [['boss_ember_lord', 1], ['ember_spirit', 20]] : TH.w(w);

/* ---------- 상태 ---------- */
let S, WEAPON = Q.get('w') || 'sword';
const L = k => S.lv[k] || 0;   // 그 증강체를 가진 만큼(보정 포함)
function reset() {
  S = {state:'start', wave:0, step:-1, fails:0, grant:0, got:false, bossLeft:1, t:0, fightT:0, bossT:0, queue:[], spawnT:0,
    party:[], enemies:[], props:[], shots:[], fx:[], texts:[], bolts:[], later:[], trail:[],
    aug:[], lv:{}, flow:null, pickIdx:0, cam:{x:WW / 2 - W / 2, y:WH / 2 - H / 2},
    hp:CLASS[WEAPON].hp, hpMax:CLASS[WEAPON].hp, calm:9, flee:false, fleeT:0, fleeCd:0, rage:0, zerk:0, charge:0, whirl:0, wt:0, hst:0, hstT:0, sk:[2.5, 6], shield:0, shieldMax:0, el:{}, en:{}, weapon:WEAPON, nAtk:0, zones:[], haz:[], hold:0, dealt:0, shockT:0, react:{},
    tm:{nova:2, meteor:2, sky:1.5, thorn:2, guard:0, spear:1, orb:0, orbT:0, stormTick:0, rain:1, all:2, dash:0},
    shake:0, cine:null,
    stats:{fieldFire:0, fieldIce:0, fieldBolt:0, freezes:0, explodes:0, kills:0}, phase2:false, late:false, won:false, slotFlash:[0,0,0,0,0,0]};
  const al = {sword:{k:'hero', sz:SZ, rate:.7, dmg:70, kind:'slash', reach:105, hp:1500, w:'sword'}, bow:{k:'ally_archer', sz:SZ, rate:.75, dmg:70, kind:'arrow', hp:1100, w:'bow'}, staff:{k:'ally_mage', sz:SZ, rate:1.3, dmg:95, kind:'orb', hp:1000, w:'staff'}};
  for (const k in al) { al[k].hpMax = al[k].hp; al[k].down = 0; al[k].scd = 5; }
  const [a1, a2] = ['sword','bow','staff'].filter(w => w !== WEAPON);
  S.party = [   // 주인공은 유저가 고른 무기를 들고, 나머지 두 무기는 동료가 든다
    {k:WPN[WEAPON].img, main:1, x:WW / 2, y:WH / 2, sz:86, cd:0, bob:0, ox:0, oy:0},
    {...al[a1], x:WW / 2 - 60, y:WH / 2 + 40, cd:.3, bob:1.3, ox:-62, oy:38},
    {...al[a2], x:WW / 2 + 55, y:WH / 2 + 45, cd:.6, bob:2.1, ox:60, oy:42},
  ];
  S.hero = S.party[0]; S.hero.tgt = {x:WW / 2, y:WH / 2}; S.hero.retT = 0; S.hero.face = 1;
  // 물웅덩이는 크고 많게(사용자 2026-12-21): 5x4 칸에 하나씩 놓아 어디서 싸워도 근처에 무대가 있다
  for (let i = 0; i < 20; i++) { const pud = TH.spots[i] === 'p', c = i % 5, r = Math.floor(i / 5);
    S.props.push({k:pud ? 'obj_puddle' : 'obj_bush', r:pud ? rnd(185, 250) : 0, x:(c + .5) / 5 * (WW - 240) + 120 + rnd(-90, 90), y:(r + .5) / 4 * (WH - 260) + 140 + rnd(-60, 60), on:false, t:0, cd:0}); }
}
/* 기술 피해 비율: 공격력(또는 최대 체력)의 몇 배인지. 카드 설명과 전투가 이 표를 같이 읽는다 */
const R = {double:.8, spin:1.15, dash:2.3, wave:.8, quake:2.6, clone:.9, throwS:1.9, giant:2.2,
  arrow2:.8, pierceA:1, bounce:.75, fan:.7, bomb:1.1, rain:.6, blade:1.9, snipe:7.5,
  twin:.8, burstO:.8, ret:.9, orbit:.75, split:.7, beam:1.3, mblade:1.7, mbladeX:.9, hole:.5, holeX:3.4,
  burn:.35, blaze:.2, boom:.8, meteor:2.2, nova:1.3, shatter:.6, sky:1.7, zap:.45, storm:.6, spear:1.6,
  skill:1.6, echo:.8, zone:.35, sburst:1.2, thorn:.8, shield:.2, shieldCd:10, guard:1.6, merc:1.2, king:1.7,
  counter:1.1, homing:.6, chain:.65, judge:2.6,   // 새 증강체
  hThorn:.08, hLeech:.01, hQuake:.18, hRev:.8, hTitan:.08, hTitanUp:1.6};   // 생존: 최대 체력의 몇 배인지
const BASE_ATK = 120;
const ATK = () => BASE_ATK;
const WPN = {sword:{img:'hero', rate:.45, mul:1}, bow:{img:'ally_archer', rate:.5, mul:1.35}, staff:{img:'ally_mage', rate:.65, mul:1.7}};
const reach = () => L('sw_giant') ? 270 : L('bw_blade') ? 170 + (L('bw_pierce') ? 50 : 0) : L('st_blade') ? 165 : 115;
const SZ = 78, heroSz = () => L('hp_titan') ? 108 : 86;   // 사용자 2026-12-21: 주인공은 동료보다 살짝만 크게(머리 위 표시와 발밑 고리로도 구분)
const ELS = () => Object.keys(S.el);

function startWave() {
  S.wave = SEQ()[++S.step];
  (S.wtm = S.wtm || []).push(Math.round(S.fightT)); S.queue = [];
  waveFoes(S.wave).forEach(([k, c]) => { for (let i = 0; i < c; i++) S.queue.push(k); });
  if (S.wave === 15 && isB()) S.queue.sort((a, b) => (b === 'boss_ember_lord') - (a === 'boss_ember_lord'));
  else S.queue.sort(() => Math.random() - .5);
  S.spawnT = 0; S.state = 'fight'; S.wTot = S.queue.length; S.bg = null;
  updWaves(); bossTxt = '';
  if (S.wave === 15) {
    if (!TR()) S.sk = [.3, 1.2];   // 짧은 보스전에서도 스킬을 여러 번 쓰도록 준비된 상태로 시작
    S.total = S.queue.length; $('bossbox').style.display = 'block'; $('bossName').textContent = isB() ? TH.boss : `${TH.boss}의 군대`;
    toast(S.aug.length && !TR() ? `${S.fails + 1}번째 도전: ${goal().n}` : `보스전: ${goal().n}`, goal().d);
  }
  else if (S.wave === 9) toast('궁수와 공중 적', '멀리서 쏘는 적이 나옵니다');
  else if (S.wave === 5) toast('단단한 적이 나옵니다', TH.tip);
}
function spawnFoe(k) {
  const f = FOE[k], a = Math.random() * Math.PI * 2, d = f.boss ? 420 : rnd(620, 760);
  const x = Math.max(60, Math.min(WW - 60, S.hero.x + Math.cos(a) * d)), y = Math.max(60, Math.min(WH - 60, S.hero.y + Math.sin(a) * d * .75));
  const last = S.wave === 15 && !isB(), sc = f.boss ? PL().boss * (TR() ? 1 : stuck() / PL().boss * (MODE === 'h' ? 1.12 : 1)) : last ? (goal().k === 'kill' ? 2.2 * stuck() : 1.5) * PL().foe : PL().foe * (1 + .1 * (S.wave - 1)), hp = f.hp * sc;
  S.enemies.push({k, x, y, ...f, hp, max:hp, dps:f.dps * (1 + .05 * (S.wave - 1)), burnT:0, chill:0, frozen:0, flash:0, atkT:rnd(.5, 2), bob:rnd(0, 6), lunge:0, kb:{x:0, y:0}});
}

/* ---------- 증강체 고르기 ---------- */
function paintAuto() { const b = $('btnAutoP'); b.setAttribute('aria-pressed', !!OPT.auto); b.textContent = OPT.auto ? '자동 선택 켜짐' : '자동 선택 꺼짐'; }
function setAuto(v) { OPT.auto = v ? 1 : 0; SAVE.opt = OPT; save(); if (S.state === 'pick') { S.autoT = 2; S.autoHold = 0; if (!v) pickLine(); } paintAuto(); }
function autoPick(dt) {   // 켜 두면 2초 동안 고를 카드를 보여 주고 고른다. 그사이 유저가 카드를 누르면 이번에는 직접 고른다
  if (!OPT.auto || S.autoHold || Q.has('sim')) return;
  const i = bestIdx(), c = S.cardsNow[i]; if (S.sel !== i) { S.sel = i; S.hov = -1; paintDetail(); }
  S.autoT -= dt; $('pickS').innerHTML = `자동 선택: ${Math.max(1, Math.ceil(S.autoT))}초 뒤 <b class="g-${c.g}">${CARDS[c.k].name}</b> 증강체를 고릅니다. 다른 카드를 누르면 직접 고를 수 있습니다`;
  if (S.autoT <= 0) choose(i);
}
const pickLine = () => { const g = S.cardsNow[0].g; $('pickS').innerHTML = `${!TR() && S.cut ? `${S.late ? '시간이 모자랐습니다. ' : ''}${cutText(S.cut)}. ` : ''}이번 선택은 <b class="g-${g}">${GNAME[g]}</b> 등급입니다. ${TR() ? '고를 때까지 전투가 멈춰 있습니다' : S.grant - S.pickIdx > 1 ? `${S.grant - S.pickIdx}장을 고르면 보스에게 다시 도전할 수 있습니다` : '고르면 보스에게 다시 도전할 수 있습니다'}`; };
function openPick() {
  S.state = 'pick';
  const idx = S.pickIdx;
  const g = Q.get('flow') || (TR() ? PL().order[idx] : 'nrl'[Math.floor(Math.random() * 3)]);   // 세 등급이 같은 확률(사용자 결정 2026-12-21)
  S.sel = -1; S.hov = -1;
  S.cardsNow = [];
  for (let i = 0; i < 3; i++) S.cardsNow.push({k:drawCard(g, S.cardsNow.map(c => c.k)), g, rr:1});
  const force = (Q.get('force') || '').split(',')[idx];   // 테스트용: ?force=sw_wave,el_frost,...
  if (force && CARDS[force]) { S.cardsNow[0].k = force; S.cardsNow[0].g = CARDS[force].g; }
  S.pickTimer = .5; S.autoT = 2; S.autoHold = 0;
  $('pickT').textContent = `증강체 선택 ${idx + 1}/${TR() ? PL().at.length : S.grant || PL().at.length}, ${TR() ? atName(idx) : `${S.fails}번째 패배 뒤`}`;
  pickLine(); paintAuto();
  $('ovPick').classList.toggle('farm', !!S.bg); $('pickF').hidden = !S.bg;
  renderCards(); $('ovPick').classList.add('on');
}
/* 카드 3장은 서로 다른 종류에서 나온다. exclude: 지금 화면에 있는 다른 카드, not: 다시 뽑기로 버리는 카드 */
function drawCard(g, exclude, not) {
  const owned = S.aug.map(a => a.k), has = S.aug.some(a => CARDS[a.k].merc), types = exclude.map(k => CARDS[k].t);
  const ok = Object.keys(CARDS).filter(k => { const c = CARDS[k]; return c.g === g && (!c.w || c.w === S.weapon) && !exclude.includes(k) && k !== not && !owned.includes(k) && !(c.merc && has); });
  const fresh = ok.filter(k => !types.includes(CARDS[k].t)), pool = fresh.length ? fresh : ok;
  const ts = [...new Set(pool.map(k => CARDS[k].t))], t = ts[Math.floor(Math.random() * ts.length)], c = pool.filter(k => CARDS[k].t === t);   // 종류를 먼저 고르고, 그 안에서 한 장
  const bag = c.flatMap(k => CARDS[k].el && S.el[CARDS[k].el] ? [k, k, k] : [k]);   // 이미 고른 속성은 같은 등급의 다른 속성보다 3배 잘 나온다
  return bag[Math.floor(Math.random() * bag.length)];
}
/* 속성 단계: 같은 속성 증강체를 2장, 3장 모으면 기본 속성 효과가 한 단계씩 커진다(사용자 2026-12-21).
   전에는 두 장째부터 기본 효과가 그대로라 손해처럼 느껴졌다. 전투, 카드, 설명창이 모두 이 표를 쓴다 */
const ESET = {
  fire:[{n:'번지는 불길', d:'화상 피해가 2배가 되고, 불탄 적이 죽은 자리에 불길이 3초 남습니다'}, {n:'업화', d:'화상 피해가 3배가 되고, 폭발 피해가 2배, 불길이 1.6배 넓어집니다'}],
  frost:[{n:'깊은 한기', d:'언 적이 받는 피해가 20%에서 40%로 늘고, 파편이 옆의 적까지 얼립니다'}, {n:'절대 영도', d:'한 번만 맞아도 얼고(보스는 3번), 언 적이 받는 피해가 60% 늘어납니다'}],
  bolt:[{n:'거센 번개', d:'번개가 6마리에게 튀고, 맞은 적에게도 한 번 더 떨어집니다'}, {n:'뇌신의 분노', d:'공격마다 반드시 번개가 튀고, 튄 번개 피해가 2배가 됩니다'}]};
const ELC = {fire:'#ffb347', frost:'#a8e4ff', bolt:'#fff36b'};
const elN = el => S.aug.filter(a => CARDS[a.k].el === el).length;   // 지금 모은 장수(용병은 세지 않는다)
const setLine = (el, n) => `<strong style="color:${ELC[el]}">${EN[el]} ${n}장, ${ESET[el][n - 2].n}</strong>: ${ESET[el][n - 2].d}`;
/* 자동 선택: 이번 챕터의 약점에 맞는 카드를 먼저, 그다음 무기 카드를 고른다. 다시 뽑기는 쓰지 않는다(본문 3-9) */
function bestIdx() {
  const live = goal().k === 'live', sc = k => live && (CARDS[k].t === 'h' || k === 'al_guard') ? 4 : CARDS[k].el === TH.weak || CARDS[k].merc ? 3 : CARDS[k].t === 'w' ? 2 : 1;
  return S.cardsNow.reduce((b, c, i) => sc(c.k) > sc(S.cardsNow[b].k) ? i : b, 0);
}
/* 카드 설명: 공격이 어떻게 바뀌는지와, 그 공격이 주는 피해 */
const N = (v, c) => `<em class="${c}">${v}</em>`;
const P = v => Math.round(v * 100) + '%';
const ACT = () => CLASS[S.weapon].s.filter(x => !x.pas);   // 직접 쓰는 스킬(지속 효과 제외)
const SKN = () => ACT().map(x => x.name).join(', ');
const SKD = {cs_dash:2.2, cs_whirl:.5, cs_roll:1.25, cs_volley:.85, cs_star:3.6}, SKU = {cs_dash:'한 번에', cs_whirl:'0.2초마다', cs_roll:'화살 한 발에', cs_volley:'구체 하나에', cs_star:'한 번에'};
const skNow = k => ACT().map(x => `${x.name}: ${SKU[x.k]} <em class="c-atk big">${Math.round(ATK() * SKD[x.k] * k)}</em> 피해`);
function cardLines(k, b) {
  const wm = WPN[S.weapon].mul;
  const num = (v, c) => `<em class="${c} big">${Math.round(v)}</em> 피해`;
  const ad = (r, c = 'c-atk') => `${num(ATK() * r * b, c)} <small>(공격력 ${ATK()}의 ${P(r * b)})</small>`;
  const wd = r => `${num(ATK() * r * b * wm, 'c-atk')} <small>(공격력 ${ATK()}의 ${P(r * b * wm)})</small>`;   // 무기 공격
  const hd = r => `${num(S.hpMax * r * b, 'c-hp')} <small>(최대 체력 ${S.hpMax}의 ${P(r * b)})</small>`;   // 생존: 최대 체력 비례
  const hit0 = Math.round(ATK() * wm), NM = {hero:'전사', ally_archer:'궁수', ally_mage:'마법사', merc_ice:'용병', merc_fire:'용병', merc_bolt:'용병'};
  const allies = n => S.party.slice(1).map(p => `${NM[p.k]} ${N(Math.round(p.dmg * b), 'c-atk')}`).join(', ') + ` 피해${n}`;
  const el = {fire:[`모든 공격에 화상: ${N('3초', 'c-fire')} 동안 초당 ${ad(R.burn, 'c-fire')}`, `불탄 적은 죽을 때 폭발: ${ad(R.boom, 'c-fire')}`],
    frost:[`${N('2번', 'c-ice')} 맞은 적은 ${N('2초', 'c-ice')} 동안 빙결(보스 5번, 1초)`, `언 적이 죽으면 파편: ${ad(R.shatter, 'c-ice')}`],
    bolt:[`공격이 옆의 적 ${N('3마리', 'c-bolt')}에게 튐`, `튄 번개: ${num(hit0 * R.zap * b, 'c-bolt')} <small>(기본 공격 ${hit0}의 ${P(R.zap * b)})</small>`]}[CARDS[k].el] || [];
  switch (k) {
    case 'sw_double': return [`2번째 베기: ${wd(R.double)}`];
    case 'sw_spin':   return [`베는 범위: ${N('앞쪽 → 주위 전체', 'c-atk')}`, `회전 베기: ${wd(R.spin)}`];
    case 'sw_dash':   return [`${N('1.5초', 'c-tm')}마다 돌진, 길 위의 적: ${wd(R.dash)}`];
    case 'sw_wave':   return [`싸움 방식: ${N('근접 → 원거리', 'c-atk')}`, `검기 ${N('3개', 'c-atk')}: 하나에 ${wd(R.wave)}`, `길 위의 적을 모두 꿰뚫음`, `원거리라서 벨 때 차는 체력 회복이 없음`];
    case 'sw_quake':  return [`솟는 땅: ${wd(R.quake)}`, `앞쪽 ${N('5칸', 'c-tm')}까지 이어짐`];
    case 'sw_clone':  return [`분신 ${N('2명', 'c-atk')}: 하나에 ${wd(R.clone)}`];
    case 'sw_throw':  return [`날아갈 때와 돌아올 때 각각 ${wd(R.throwS)}`];
    case 'sw_giant':  return [`내려찍기: ${wd(R.giant)}`, `범위 ${N('2배 이상', 'c-atk')}`, L('sw_wave') ? '검기와 함께면 원거리라 피해 감소 없음' : `가까이서 싸우는 대신 받는 피해 ${N('30% 감소', 'c-def')}`];
    case 'bw_double': return [`2번째 화살: ${wd(R.arrow2)}`];
    case 'bw_pierce': return [`화살 한 발이 길 위의 적을 ${N('모두 꿰뚫음', 'c-atk')}`, `화살: ${wd(R.pierceA)}`];
    case 'bw_bounce': return [`튕긴 화살: ${wd(R.bounce)}`, `튕기는 횟수 ${N('2번', 'c-atk')}`];
    case 'bw_fan':    return [`화살 ${N('1발 → 5발', 'c-atk')}: 한 발에 ${wd(R.fan)}`];
    case 'bw_bomb':   return [`폭발: 주위의 적에게 ${wd(R.bomb)}`];
    case 'bw_rain':   return [`화살 ${N('14발', 'c-atk')}: 한 발에 ${wd(R.rain)}`];
    case 'bw_blade':  return [`싸움 방식: ${N('원거리 → 근접', 'c-atk')}`, `활대 베기: 주위의 적을 밀어내며 모두에게 ${wd(R.blade)}`, `가까이서 싸우는 대신 받는 피해 ${N('30% 감소', 'c-def')}`];
    case 'bw_snipe':  return [`${N('1.5초', 'c-tm')} 동안 힘을 모아 한 발`, `거대한 화살: ${wd(R.snipe)}, 모두 꿰뚫음`];
    case 'st_twin':   return [`구체 ${N('1개 → 2개', 'c-atk')}: 하나에 ${wd(R.twin)}`];
    case 'st_burst':  return [`폭발: 주위의 적에게 ${wd(R.burstO)}`];
    case 'st_return': return [`갈 때와 올 때 각각 ${wd(R.ret)}`, `구체가 적을 꿰뚫음`];
    case 'st_orbit':  return [`구체 ${N('4개', 'c-atk')}: 닿을 때마다 ${wd(R.orbit)}`];
    case 'st_split':  return [`작은 구체 ${N('6개', 'c-atk')}: 하나에 ${wd(R.split)}`];
    case 'st_beam':   return [`공격 모양: ${N('구체 → 광선', 'c-atk')}`, `광선: 길 위의 적 모두에게 ${wd(R.beam)}`];
    case 'st_blade':  return [`싸움 방식: ${N('원거리 → 근접', 'c-atk')}`, `마법 검: ${wd(R.mblade)}`, `벨 때마다 추가 폭발: ${wd(R.mbladeX)}`, `가까이서 싸우는 대신 받는 피해 ${N('30% 감소', 'c-def')}`];
    case 'st_hole':   return [`지나가는 동안 ${N('0.2초', 'c-tm')}마다 ${wd(R.hole)}`, `마지막 폭발: ${wd(R.holeX)}`];
    case 'sw_counter': return [`${N('0.6초', 'c-tm')}마다 한 번까지, 주위의 적에게 ${wd(R.counter)}`];
    case 'bw_homing': return [`화살 ${N('3발', 'c-atk')}: 한 발에 ${wd(R.homing)}`];
    case 'st_chain':  return [`튕긴 구체: ${wd(R.chain)}`, `튕기는 횟수 ${N('2번', 'c-atk')}`];
    case 'el_judge':  return [el[0], `벼락: 모든 적에게 ${ad(R.judge, 'c-bolt')}`];
    case 'hp_thorn':  return [`${N('0.5초', 'c-tm')}마다 한 번까지, 주위의 적에게 ${hd(R.hThorn)}`];
    case 'hp_leech':  return [`적 하나마다 체력 ${N(Math.round(S.hpMax * R.hLeech * b), 'c-hp')} 회복 <small>(최대 체력 ${S.hpMax}의 ${(R.hLeech * b * 100).toFixed(1)}%)</small>`];
    case 'hp_quake':  return [`주위의 적 모두에게 ${hd(R.hQuake)}`];
    case 'hp_revive': return [`도전마다 ${N('1번', 'c-tm')}, 체력 ${N('50%', 'c-hp')}로 다시 일어남`, `일어날 때 주위의 적에게 ${hd(R.hRev)}`];
    case 'hp_titan':  { const m = S.lv.hp_titan ? 1 : R.hTitanUp; return [`최대 체력 ${N('+60%', 'c-hp')}`, `충격파: 주위의 적에게 ${num(S.hpMax * m * R.hTitan * b, 'c-hp')} <small>(최대 체력 ${Math.round(S.hpMax * m)}의 ${P(R.hTitan * b)})</small>`]; }
    case 'el_fire': case 'el_frost': case 'el_bolt': return el;
    case 'el_meteor': return [el[0], `운석 ${N('4개', 'c-fire')}: 하나에 ${ad(R.meteor, 'c-fire')}`];
    case 'el_nova':   return [el[0], `서리 폭발: ${ad(R.nova, 'c-ice')}, 모두 빙결`];
    case 'el_sky':    return [el[0], `번개 ${N('6번', 'c-bolt')}: 한 번에 ${ad(R.sky, 'c-bolt')}`];
    case 'el_storm':  return [`회오리: 초당 ${ad(R.storm * 4, 'c-fire')}`, el[0], `닿은 풀숲에 불이 번짐`];
    case 'el_spear':  return [`얼음 창 ${N('8개', 'c-ice')}: 하나에 ${ad(R.spear, 'c-ice')}, 꿰뚫음`, el[0], `창이 지나간 물웅덩이를 얼림`];
    case 'sk_echo':   return [`${SKN()} 한 번 더: 원래 피해의 ${N(P(.6 * b), 'c-atk')}`, ...skNow(.6 * b)];
    case 'sk_wide':   return [`${SKN()}의 범위 ${N('+55%', 'c-atk')}`];
    case 'sk_zone':   return [`장판 위의 적: 0.5초마다 ${ad(R.zone)}`, `파티의 속성이 장판에도 붙음`];
    case 'sk_burst':  return [`폭발: 주위의 적에게 ${ad(R.sburst)}`];
    case 'sk_rage':   return [`솟는 땅: 사방의 적에게 ${ad(3)}`, `회오리 베기가 넓은 곳의 적을 빨아들임`];
    case 'sk_hunt':   return [`속사 추가 화살 ${N('1발 → 2발', 'c-atk')}`, `다 쌓이면 3번째 공격마다 화살비 ${N('9발', 'c-atk')}: 한 발에 ${ad(.7)}`];
    case 'sk_star':   return [`별의 낙하 ${N('1개 → 3개', 'c-atk')}: 추가 별 하나에 ${ad(2.6)}`, `마력 탄막 ${N('8개 → 14개', 'c-atk')}`];
    case 'al_follow': return [`한 번에 ${allies('')}`];
    case 'al_thorn':  return [`가시 파동: ${ad(R.thorn, 'c-hp')}`];
    case 'al_guard':  return [`보호막: <em class="c-hp big">${Math.round(S.hpMax * R.shield * b)}</em> 흡수 <small>(최대 체력 ${S.hpMax}의 ${P(R.shield * b)})</small>`, `깨질 때 폭발: ${ad(R.guard)}`, `깨지고 ${N(R.shieldCd + '초', 'c-tm')} 뒤에 다시 생김`];
    case 'al_merc':   return [`${EN[TH.weak]} 창: ${N('0.7초', 'c-tm')}마다 ${ad(R.merc)}, 꿰뚫음`, `한 도전에 용병은 1명만`];
    case 'al_king':   return [`${EN[TH.weak]} 창: ${N('0.7초', 'c-tm')}마다 ${ad(R.king)}, 꿰뚫음`, `${EN[TH.weak]} 폭발: ${ad(R.nova)}`, `한 도전에 용병은 1명만`];
    case 'al_all':    return [`한 번에 ${allies(`, ${N('6번', 'c-atk')} 연속`)}`];
  }
  return [];
}
/* 후반 강화: 늦게 고른 만큼 강해진 카드에만 배수를 적는다. 넓은 울림은 피해가 아니라 범위를 바꾸므로 강해지지 않는다 */
const boosted = (k, b) => b > 1 && k !== 'sk_wide';
function renderCards() {
  const boost = PL().boost[S.pickIdx];
  $('cards').innerHTML = S.cardsNow.map((c, i) => { const d = CARDS[c.k];
    return `<div class="cwrap"><div class="card ${c.g}${S.sel === i ? ' sel' : ''}" data-i="${i}" tabindex="0" role="button" aria-label="${d.name}"><span class="tp"><em class="g-${c.g}">${GNAME[c.g]}</em><b class="ty k-${d.el || d.t}">${d.el ? EN[d.el] + ' ' : ''}${TNAME[d.t]}</b></span><img src="${ICON[c.k].src}" alt=""><b>${d.name}</b>
      <p>${descOf(c.k)}</p>${boost > 1 ? `<span class="bst">${boosted(c.k, boost) ? `${boost}배 강해진 효과` : ''}</span>` : ''}<ul>${cardLines(c.k, boost).map(l => `<li>${l}</li>`).join('')}${d.el && elN(d.el) ? `<li class="up">${EN[d.el]} ${elN(d.el) + 1}장째: <b>${ESET[d.el][elN(d.el) - 1].n}</b></li>` : ''}</ul></div>
      <button class="rr" data-r="${i}" ${c.rr ? '' : 'disabled'} title="${c.rr ? '이 카드만 다시 뽑기(1번)' : '이미 다시 뽑았습니다'}" aria-label="다시 뽑기"><svg viewBox="0 0 24 24" width="18" height="18"><path d="M20 12a8 8 0 1 1-2.34-5.66" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/><path d="M20 3.5v5h-5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>${c.rr ? '다시 뽑기 1번' : '다시 뽑음'}</button></div>`; }).join('');
  paintDetail();
}
/* 오른쪽 설명창: 커서를 올리면 미리 보이고, 누르면 고정된다. 고르기 버튼을 눌러야 전투가 이어진다 */
function synergy(k) {   // 지금 조합과 만났을 때
  const c = CARDS[k], els = ELS(), out = [];
  if (c.el) els.filter(e => e !== c.el).forEach(e => out.push(reactLine(reactOf(c.el, e), Math.max(S.el[e] || 1, S.state === 'pick' ? PL().boost[S.pickIdx] : S.el[c.el] || 1))));
  if (!c.el && els.length && c.t !== 'a' && k !== 'hp_leech') out.push(`이 공격에도 <strong>${els.map(e => EN[e]).join(', ')}</strong> 속성이 붙습니다`);
  if (c.el === TH.weak || c.merc) out.push(`보스의 약점 <strong>${EN[TH.weak]}</strong> 공격입니다(피해 ×1.5)`);
  S.aug.forEach(a => { const n = COMBO[[a.k, k].sort().join('+')]; if (n) out.push(`${CARDS[a.k].name}: ${n}`); });
  return out;
}
const COMBO = {'sw_giant+sw_wave':'검기가 두 배로 커집니다', 'bw_blade+bw_snipe':'3번째 베기마다 거대한 화살을 쏩니다', 'st_blade+st_hole':'4번째 베기마다 거대한 구체를 던집니다', 'bw_blade+bw_fan':'벨 때마다 화살이 부채꼴로 함께 나갑니다', 'bw_fan+bw_snipe':'거대한 화살 다섯 발이 퍼집니다',
  'sw_double+sw_wave':'검기를 두 번 날립니다', 'sw_spin+sw_wave':'검기가 여섯 방향으로 날아갑니다', 'sw_clone+sw_wave':'분신도 검기를 날립니다', 'st_beam+st_twin':'광선이 두 갈래로 나갑니다', 'st_beam+st_chain':'광선에 맞은 적에게서 구체가 튕겨 나갑니다', 'st_beam+st_split':'광선에 맞은 적에게서 작은 구체 6개가 퍼집니다', 'st_blade+st_chain':'벤 적에게서 구체가 튕겨 나갑니다', 'st_chain+st_hole':'거대한 구체가 터질 때 구체가 튕겨 나갑니다', 'st_hole+st_split':'거대한 구체가 터질 때 작은 구체 6개가 퍼집니다', 'st_hole+st_return':'거대한 구체가 터진 뒤 되돌아오며 한 번 더 터집니다', 'bw_double+bw_fan':'부채꼴 화살을 두 번 쏩니다', 'st_beam+st_blade':'3번째 베기마다 광선을 쏩니다', 'st_blade+st_split':'베기 끝에서 작은 구체가 퍼집니다', 'sk_rage+sk_wide':'더 넓은 곳의 적이 휘말립니다', 'sk_hunt+sk_wide':'화살비가 더 넓은 곳에 쏟아집니다', 'sk_star+sk_wide':'별 세 개의 폭발이 모두 넓어집니다', 'sk_echo+sk_hunt':'후퇴 사격이 한 번 더 나가 속사가 금방 쌓입니다', 'sk_echo+sk_star':'별이 여섯 개까지 떨어집니다'};
function detailHTML(k, g, b, btn) {
  const d = CARDS[k], sy = synergy(k);
  return `<div class="dh"><img src="${ICON[k].src}" alt=""><div><b>${d.name}</b><span class="gr g-${g}">${GNAME[g]} ${TNAME[d.t]}</span></div></div><p>${descOf(k)}</p>
    <h4>정확한 효과</h4><ul>${cardLines(k, b).map(l => `<li>${l}</li>`).join('')}</ul>${boosted(k, b) ? `<p class="bn">후반 강화로 인해 <b>${b}배</b> 강해진 효과입니다</p>` : ''}
    ${d.el ? `<h4>같은 속성을 모으면</h4><ul>${[2, 3].map(n => `<li${(S.state === 'pick' && btn !== undefined ? elN(d.el) + 1 : elN(d.el)) >= n ? ' class="up"' : ''}>${setLine(d.el, n)}</li>`).join('')}</ul>` : ''}
    ${d.el && !ELS().some(e => e !== d.el) ? `<h4>다른 속성도 고르면</h4><ul><li>${['fire', 'frost', 'bolt'].filter(e => e !== d.el).map(e => `${EN[e]}: <strong style="color:${reactOf(d.el, e).c}">${reactOf(d.el, e).n}</strong>`).join(', ')}</li></ul>` : ''}${sy.length ? `<h4>지금 조합과 만나면</h4><ul>${sy.map(l => `<li>${l}</li>`).join('')}</ul>` : ''}${btn || ''}`;
}
function paintDetail() {
  const i = S.hov >= 0 ? S.hov : S.sel, p = $('pickD');
  document.querySelectorAll('#cards .card').forEach((el, n) => el.classList.toggle('sel', n === S.sel));
  if (i < 0) { p.innerHTML = '<p class="hint">증강체 카드를 누르면<br>정확한 효과와 고르기 버튼이 나옵니다</p>'; return; }
  const c = S.cardsNow[i]; if (p.dataset.k !== c.k) { p.dataset.k = c.k; p.scrollTop = 0; }   // 다른 카드를 보면 맨 위부터
  p.innerHTML = detailHTML(c.k, c.g, PL().boost[S.pickIdx], i === S.sel ? `<button class="go" id="btnPick">이 증강체 고르기</button>` : '');
}
$('btnAutoP').onclick = () => { setAuto(!OPT.auto); $('btnAutoP').blur(); };
$('cards').addEventListener('click', ev => {
  if (OPT.auto && !S.autoHold && ev.target.closest('.card, [data-r]')) { S.autoHold = 1; pickLine(); }
  const r = ev.target.closest('[data-r]');
  if (r) { const i = +r.dataset.r, c = S.cardsNow[i]; if (!c.rr) return; const k = drawCard(c.g, S.cardsNow.filter((_, j) => j !== i).map(x => x.k), c.k); if (k) c.k = k; c.rr = 0; if (S.sel === i) S.sel = -1; S.hov = -1; renderCards(); return; }
  const card = ev.target.closest('.card'); if (card) { S.sel = +card.dataset.i; S.hov = -1; paintDetail(); }
});
$('cards').addEventListener('mouseover', ev => { const c = ev.target.closest('.card'); if (c && S.hov !== +c.dataset.i) { S.hov = +c.dataset.i; paintDetail(); } });
$('cards').addEventListener('mouseleave', () => { if (S.hov >= 0) { S.hov = -1; paintDetail(); } });
$('cards').addEventListener('keydown', ev => { const c = ev.target.closest('.card'); if (c && (ev.key === 'Enter' || ev.key === ' ')) { ev.preventDefault(); S.sel = +c.dataset.i; S.hov = -1; paintDetail(); $('btnPick').focus(); } });
$('pickD').addEventListener('click', ev => { if (ev.target.id === 'btnPick' && S.sel >= 0) choose(S.sel); });
/* 설명 줄 하나: 아이콘 | 종류, 이름 | 왼쪽 값(피해) | 오른쪽 값(시간). 시작 화면, 내 캐릭터, 동료 설명창이 모두 이 틀을 쓴다 */
const row = (src, kind, name, q, a, b) => { const st = v => v ? `<span class="st"><small>${v[0]}</small><b>${typeof v[1] === 'number' ? Math.round(v[1]) : v[1]}</b></span>` : '<span></span>'; return `<section class="cl rw"><img src="${src}" alt=""><div class="nm2"><small>${kind}</small><b>${name}</b></div>${st(a)}${st(b)}<p>${q}</p></section>`; };
const SKL = {cs_dash:'피해', cs_whirl:'회당 피해', cs_roll:'발당 피해', cs_volley:'개당 피해', cs_star:'피해'};
function classHTML(w) {
  const c = CLASS[w];
  return '<div class="ci">' + row(ICON['at_' + w].src, '기본 공격', c.atk, c.atkQ, ['피해', ATK() * WPN[w].mul], ['간격', WPN[w].rate + '초'])
    + row(ICON['tr_' + w].src, '고유 특성', c.trait, c.traitQ, w === 'bow' ? ['피해', c.traitN[1]] : null, w === 'bow' ? null : ['지속', c.traitN[1]])
    + c.s.map((x, i) => x.pas ? row(ICON[x.k].src, '지속 효과', x.name, x.q, ['공격 속도', '+4%'], ['최대', '+40%']) : row(ICON[x.k].src, '스킬 ' + (i + 1), x.name, x.q, [SKL[x.k], ATK() * SKD[x.k]], ['재사용', x.cd + '초'])).join('') + '</div>'; }
const head = (img, name, role) => `<button class="x" aria-label="닫기">×</button><div class="dh"><img src="img2d/web/${img}.webp" alt=""><div><b>${name}</b><span class="role">${role}</span></div></div>`;
/* 전투 중: 고른 증강체에 커서를 올리면 말풍선, 누르면 오른쪽 설명창 */
let infoI = -1;
const mark = () => { $('btnClass').classList.toggle('sel', infoI === 9); document.querySelectorAll('#allies .al').forEach((e, i) => e.classList.toggle('sel', infoI === 11 + i)); document.querySelectorAll('#slots .slot').forEach((e, i) => e.classList.toggle('sel', infoI === i)); };
new MutationObserver(mark).observe($('info'), {attributes:true, childList:true});
function showInfo(i) { infoI = i; const a = S.aug[i], p = $('info'); p.classList.add('dsc'); if (!a) { p.classList.remove('on'); infoI = -1; return; } p.innerHTML = '<button class="x" aria-label="닫기">×</button>' + detailHTML(a.k, a.g, a.boost); p.classList.add('on'); p.scrollTop = 0; }
$('slots').addEventListener('click', ev => { const b = ev.target.closest('.slot'); if (!b) return; const i = +b.dataset.i; showInfo(infoI === i ? -1 : i); $('tip').classList.remove('on'); });
$('slots').addEventListener('mouseover', ev => { const b = ev.target.closest('.slot'), t = $('tip'), a = b && S.aug[+b.dataset.i]; if (!a || infoI >= 0) { t.classList.remove('on'); return; }
  t.innerHTML = `<b>${CARDS[a.k].name}</b><ul>${cardLines(a.k, a.boost).map(l => `<li>${l}</li>`).join('')}</ul><small>누르면 자세한 설명이 열립니다</small>`; t.classList.add('on'); });
$('slots').addEventListener('mouseleave', () => $('tip').classList.remove('on'));
$('info').addEventListener('click', ev => { if (ev.target.closest('.x')) showInfo(-1); });
function choose(i) {
  const k = S.cardsNow[i].k, g = S.cardsNow[i].g, c = CARDS[k], b = PL().boost[S.pickIdx];
  own(k, g, b); SAVE.seen[k] = 1; save();
  if (c.el && elN(c.el) > 1) { const n = elN(c.el); toast(`${EN[c.el]} ${n}장: ${ESET[c.el][n - 2].n}`, ESET[c.el][n - 2].d); }
  heal(S.hpMax * .25); S.party.forEach(p => { if (!p.main) { p.hp = p.hpMax; p.down = 0; } });
  $('ovPick').classList.remove('on'); showInfo(-1);
  S.pickIdx++; renderSlots();
  if (!TR() && S.pickIdx < S.grant) { openPick(); return; }   // 받은 장수만큼 이어서 고르고, 마지막 장에서 연출 뒤 보스전
  S.cine = {k, g, t:0, life:1.5};   // 고르는 순간 연출
  S.shake = 14;
  S.state = 'cine';
}

/* ---------- 전투 ---------- */
const alive = () => S.enemies.filter(e => e.hp > 0);
function nearestTo(p, maxD, filter) { let b = null, bd = maxD; for (const e of S.enemies) { if (e.hp <= 0 || (filter && !filter(e))) continue; const d = dist(p, e) - (e.r > 40 ? e.r * .7 : 0); if (d < bd) { bd = d; b = e; } } return b; }
const elCol = (els, d) => els.includes('frost') ? '#bfefff' : els.includes('fire') ? '#ffb347' : els.includes('bolt') ? '#fff36b' : d;
const inR = (e, x, y, r) => Math.hypot(e.x - x, e.y - y) < r + e.r;
const area = (x, y, r, dmg, o) => alive().forEach(e => { if (inR(e, x, y, r)) hit(e, dmg, o); });
const later = (t, f) => S.later.push({t, f});

function slashAt(p, ang, r, atk, col, wide, o = {}) {
  S.fx.push({type:'slash', dir:[1, -1, 1][(p.main ? S.nAtk : p.na || 0) % 3] * (Math.cos(ang) < 0 ? -1 : 1), x:p.x, y:p.y - 30, a:ang, r, t:0, life:.3, c:col, w:wide});
  alive().forEach(e => { if (dist(p, e) < r + e.r) hit(e, atk, {els:p.el ? [p.el] : ELS(), ...o}); });
}
function spinAt(p, r, atk, col) { S.fx.push({type:'spin', x:p.x, y:p.y - 20, r, t:0, life:.3, c:col}); area(p.x, p.y, r, atk, {els:ELS()}); }

/* 주인공의 기본 공격: 든 무기에 따라 다르고, 무기 증강체가 모양을 바꾼다 */
/* 기본 공격 + 특성 */
function heroAct(h) {
  if (S.whirl > 0 || S.flee || S.hold > 0) return false;
  const ok = heroAttack(h);
  if (ok && S.charge > 0) later(.15, () => heroAttack(h));   // 마나 충전: 공격이 두 번
  return ok;
}
function rage(v) { if (S.zerk > 0) return; S.rage = Math.min(100, S.rage + v); if (S.rage >= 100) { S.rage = 0; S.zerk = 6; toast('투지 폭발: 광폭화', '6초 동안 공격이 빨라지고 벨 때마다 체력을 회복합니다'); S.fx.push({type:'shock', x:S.hero.x, y:S.hero.y, t:0, life:.5, c:'#ff5a3d', r:260}); S.shake = 12; } }
function heroAttack(h) {
  const w = S.weapon, last = (S.nAtk + 1) % (w === 'staff' ? 4 : 3) === 0, A = ATK() * WPN[w].mul * (last ? (w === 'bow' ? 2 : w === 'sword' ? 1.8 : 1.3) : 1), els = ELS(), melee = (w === 'sword' && !L('sw_wave')) || L('bw_blade') || L('st_blade');
  const rng = melee ? reach() * (last && w === 'sword' ? 1.35 : 1) : 620, col = elCol(els, w === 'staff' ? '#d9a8ff' : '#ffffff');
  let t = pickFoe(h, melee ? rng + 30 : rng);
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
  h.face = Math.cos(ang) < 0 ? -1 : 1; h.lunge = .15; S.nAtk++; strike(h, ang, S.nAtk, last);
  if (w === 'sword') {
    if (L('sw_wave')) {   // 검기: 베기가 거대한 검기가 되어 날아간다
      const vol = (a0, k) => (L('sw_spin') ? [0, 1, 2, 3, 4, 5].map(i => i * 1.047) : [-.28, 0, .28]).forEach(da => shoot(h, a0 + da, {type:'wave', dmg:A * R.wave * L('sw_wave') * k * (L('sw_giant') ? 1.4 : 1), pierce:1, els, size:L('sw_giant') ? 3.6 : 2, big:L('sw_giant') ? 1 : 0, sp:760, life:1.05}));
      S.fx.push({type:'slash', x:h.x, y:h.y - 30, a:ang, r:120, t:0, life:.3, c:col, w:1.6}); vol(ang, 1); rage(5); S.shake = Math.max(S.shake, 4);
      if (L('sw_double')) later(.16, () => vol(ang + .14, R.double * L('sw_double')));
    } else {
      const m = L('sw_giant') ? R.giant * L('sw_giant') : 1, one = (k, a) => {
        if (L('sw_giant')) { S.fx.push({type:'giant', x:h.x, y:h.y - 20, a, r:rng, c:col, t:0, life:.4}); S.shake = Math.max(S.shake, 7); }
        if (L('sw_spin')) { spinAt(h, rng, A * m * k * R.spin * L('sw_spin'), col); rage(5); if (S.zerk > 0) heal(6); }
        else { S.fx.push({type:'slash', dir:[1, -1, 1][S.nAtk % 3] * h.face, x:h.x, y:h.y - 30, a, r:rng, t:0, life:.3, c:col, w:L('sw_giant') ? 2.2 : 1});
          alive().forEach(e => { if (dist(h, e) < rng + e.r && Math.cos(Math.atan2(e.y - h.y, e.x - h.x) - a) > -.1) { hit(e, A * m * k, {els, big:!!L('sw_giant') || last, kb:last ? {x:h.x, y:h.y, f:90} : null}); rage(1.6); if (S.zerk > 0) heal(2); } }); } };
      one(1, ang); if (last) { S.fx.push({type:'quake', x:h.x + Math.cos(ang) * rng * .6, y:h.y + Math.sin(ang) * rng * .6, t:0, life:.35, r:rng * .7, c:'#ffe9a0'}); S.shake = Math.max(S.shake, 5); }
      if (L('sw_double')) later(.13, () => one(R.double * L('sw_double'), ang + .5));
    }
    if (L('sw_throw') && S.nAtk % 3 === 0) { flashSlot('sw_throw'); shoot(h, ang, {type:'blade', dmg:A * R.throwS * L('sw_throw'), pierce:1, els, ret:.42, life:3, size:1.5, sp:900}); }
    if (L('sw_clone')) [-1, 1].forEach(s => { const c = {x:h.x - Math.sin(ang) * 80 * s, y:h.y + Math.cos(ang) * 60 * s}; S.fx.push({type:'clone', ...c, t:0, life:.35, face:h.face}); later(.06, () => L('sw_wave') ? shoot(c, ang, {type:'wave', dmg:A * R.clone * L('sw_clone'), pierce:1, els, size:1.4, life:1}) : slashAt({...c, el:null}, ang, 115, A * R.clone * L('sw_clone'), '#a58cff', 1)); });
    if (L('sw_quake') && S.nAtk % 3 === 0) { flashSlot('sw_quake');
      for (let i = 1; i <= 5; i++) later(.05 * i, () => { const x = h.x + Math.cos(ang) * 75 * i, y = h.y + Math.sin(ang) * 75 * i; S.fx.push({type:'spike', x, y, t:0, life:.45, s:1 + i * .12, c:elCol(els, '#c99a63')}); area(x, y, 52, A * R.quake * L('sw_quake') * .5, {els, big:1, noCrit:1}); S.shake = Math.max(S.shake, 5); }); }
  } else if (w === 'bow') {
    if (S.hst >= 10) { const n = L('sk_hunt') ? 2 : 1; for (let i = 0; i < n; i++) later(.06 + .05 * i, () => shoot(h, ang + (i ? -.13 : .13), {type:'arrow', dmg:A * .85, mk:1, hs:1, pierce:!!L('bw_pierce'), els, size:1.5, bomb:L('bw_bomb')}));
      if (n > 1 && t && S.nAtk % 3 === 0) { flashSlot('sk_hunt'); const x = t.x, y = t.y; for (let i = 0; i < 9; i++) later(.05 * i, () => { const ax = x + rnd(-110, 110) * SW(), ay = y + rnd(-70, 70) * SW(); S.fx.push({type:'rain', x:ax, y:ay, t:0, life:.3, c:elCol(els, '#d8ff8a')}); later(.18, () => area(ax, ay, 48, ATK() * .7 * L('sk_hunt'), {els, noCrit:1})); }); } }
    if (L('bw_blade')) {
      const one = k => { slashAt(h, ang, rng, A * R.blade * L('bw_blade') * k, elCol(els, '#c8ffb0'), 1.6, {kb:{x:h.x, y:h.y, f:50}}); };
      one(1); addHaste(); if (t && t.hp > 0 && S.nAtk % 3 === 0) { S.fx.push({type:'markx', x:t.x, y:t.y - t.sz * .5, t:0, life:.4, r:t.r + 26}); hit(t, ATK() * 1.4, {els, big:1, noCrit:1}); } if (L('bw_double')) later(.13, () => one(R.arrow2 * L('bw_double')));
      if (L('bw_fan')) [-.5, -.25, 0, .25, .5].forEach(da => shoot(h, ang + da, {type:'arrow', dmg:A * R.fan * L('bw_fan'), pierce:!!L('bw_pierce'), els, size:1.6, bomb:L('bw_bomb')}));
      else if (L('bw_bomb')) later(.2, () => { const x = h.x + Math.cos(ang) * rng * .7, y = h.y + Math.sin(ang) * rng * .7; boom(x, y, '#ff9a3d', 120, true); area(x, y, 105, A * R.bomb * L('bw_bomb'), {els, noCrit:1}); });
      if (L('bw_snipe') && S.nAtk % 3 === 0) { shoot(h, ang, {type:'arrow', dmg:A * R.snipe * L('bw_snipe'), pierce:1, els, big:1, size:4, life:1.3}); S.shake = Math.max(S.shake, 8); }
      if (L('bw_bounce') && t) { const o = alive().filter(e => e !== t && dist(e, t) < 320).slice(0, 3); o.forEach(e => { zap(t, e); hit(e, A * R.bounce * L('bw_bounce'), {els}); }); }
    } else {
      const as = L('bw_fan') ? [-.5, -.25, 0, .25, .5] : [0], m = L('bw_snipe') ? R.snipe * L('bw_snipe') * (L('bw_fan') ? .5 : 1) : L('bw_fan') ? R.fan * L('bw_fan') : 1;
      const vol = k => as.forEach(da => shoot(h, ang + da, {type:'arrow', hs:1, dmg:A * m * k * (L('bw_pierce') ? R.pierceA * L('bw_pierce') : 1), mk:1, pierce:!!(L('bw_pierce') || L('bw_snipe') || last), els, big:L('bw_snipe') || last ? 1 : 0, size:L('bw_snipe') ? 4 : last ? 2.7 : L('bw_fan') ? 1.6 : 1.3, bounce:L('bw_bounce') ? 2 : 0, bomb:L('bw_bomb'), life:L('bw_snipe') ? 1.3 : .9, st:last ? 1 : 0}));
      if (last) { const mx = h.x + Math.cos(ang) * 46, my = h.y - 40 + Math.sin(ang) * 46; boom(mx, my, STRONG, 58, true); S.fx.push({type:'ring', x:h.x, y:h.y, r:95, c:STRONG, t:0, life:.3}); }   // 강한 화살: 막대와 같은 주황(사용자 2026-12-21)
      vol(1); if (L('bw_double')) later(.13, () => vol(R.arrow2 * L('bw_double')));
      if (L('bw_snipe')) { S.shake = Math.max(S.shake, 8); boom(h.x + Math.cos(ang) * 50, h.y - 40 + Math.sin(ang) * 50, '#ffe680', 70, true); }
    }
  } else {
    if (L('st_blade')) {
      const one = (k, a) => { slashAt(h, a, rng, A * R.mblade * L('st_blade') * k, elCol(els, '#d08cff'), 1.8); boom(h.x + Math.cos(a) * rng * .7, h.y - 20 + Math.sin(a) * rng * .7, '#c06bff', L('st_burst') ? 130 : 85, true);
        area(h.x + Math.cos(a) * rng * .7, h.y + Math.sin(a) * rng * .7, L('st_burst') ? 130 : 85, A * R.mbladeX * L('st_blade') * k * (L('st_burst') ? 1.5 : 1), {els, noCrit:1}); };
      { const q = nearestTo(h, rng + 30); if (q) chainFrom(q, els); }
      one(1, ang); if (L('st_twin')) later(.12, () => one(R.twin * L('st_twin'), ang + .4)); if (L('st_return')) later(.24, () => one(R.ret * L('st_return') * .7, ang + Math.PI));
      if (L('st_split')) for (let i = 0; i < 6; i++) S.shots.push({type:'orb', x:h.x + Math.cos(ang) * rng * .6, y:h.y - 30 + Math.sin(ang) * rng * .6, vx:Math.cos(i * 1.047) * 520, vy:Math.sin(i * 1.047) * 520, life:.55, age:0, spd:520, dmg:A * R.split * L('st_split') * .7, els, size:.8, hitSet:new Set()});
      if (L('st_beam') && S.nAtk % 3 === 0) beam(h, ang, A * R.beam * L('st_beam') * 1.6, els);
    } else if (L('st_beam')) { if (L('st_hole') && S.nAtk % 4 === 0) hole(h, ang, A, els);
      (L('st_twin') ? [-.13, .13] : [0]).forEach(da => { const a = ang + da, len = 680, k = L('st_twin') ? R.twin * L('st_twin') : 1;
        S.fx.push({type:'beam', x:h.x, y:h.y - 40, a, len, c:elCol(els, '#d08cff'), t:0, life:.3});
        const fire = (kk) => alive().forEach(e => { const ex = e.x - h.x, ey = e.y - h.y, u = ex * Math.cos(a) + ey * Math.sin(a), v = Math.abs(-ex * Math.sin(a) + ey * Math.cos(a)); if (u > 0 && u < len && v < 34 + e.r) { hit(e, A * R.beam * L('st_beam') * k * kk, {els}); if (L('st_burst') && Math.random() < .3) { boom(e.x, e.y, '#c58cff', 80, true); area(e.x, e.y, 80, A * R.burstO * L('st_burst') * .5, {noCrit:1}); } } });
        { const on = alive().map(e => { const ex = e.x - h.x, ey = e.y - h.y; return {e, u:ex * Math.cos(a) + ey * Math.sin(a), v:Math.abs(-ex * Math.sin(a) + ey * Math.cos(a))}; }).filter(q => q.u > 0 && q.u < len && q.v < 34 + q.e.r).sort((p, q) => p.u - q.u);   // 광선에 맞은 적: 가까운 둘에게서 구체가 튕기고, 가장 가까운 적에게서 갈라진다
          on.slice(0, 2).forEach(q => chainFrom(q.e, els, k)); if (on[0]) splitAt(on[0].e.x, on[0].e.y - 20, els, k, on[0].e); }
        fire(1); if (L('st_return')) later(.15, () => fire(R.ret * L('st_return') * .6)); });
    } else {
      const as = L('st_twin') ? [-.16, .16] : [0], k = L('st_twin') ? R.twin * L('st_twin') : 1;
      if (L('st_hole')) as.forEach(da => shoot(h, ang + da, {type:'hole', dmg:A * R.hole * L('st_hole') * k, xd:A * R.holeX * L('st_hole') * k, pierce:1, els, sp:210, life:1.6, tick:0, big:1, rr:L('st_burst') ? 240 : 180}));
      else as.forEach(da => shoot(h, ang + da, {type:'orb', dmg:A * k * (L('st_return') ? R.ret * L('st_return') : 1), els, size:last ? 3 : 1.5, pierce:!!L('st_return'), ret:L('st_return') ? .5 : 0, life:L('st_return') ? 3 : .9, sp:L('st_return') ? 760 : 820, xb:(L('st_burst') ? A * R.burstO * L('st_burst') : 0) + (last ? A * .7 : 0), split:L('st_split') ? A * R.split * L('st_split') : 0, bounce:L('st_chain') ? 2 : 0, bd:L('st_chain') ? A * R.chain * L('st_chain') : 0}));
    }
  }
  if (L('st_blade') && L('st_hole') && S.nAtk % 4 === 0) hole(h, ang, A, els);
  if (melee) heal(S.hpMax * .002);   // 흡혈: 가까이서 싸울 때만(검기는 원거리라 없음, 사용자 2026-12-21). 전사와 근접 전설은 공격할 때마다 최대 체력의 0.2% 회복
  if (L('hp_titan')) { flashSlot('hp_titan'); S.fx.push({type:'wave0', x:h.x, y:h.y, r:215, c:'#ff5470', t:0, life:.34}, {type:'shock', x:h.x, y:h.y + 14, r:215, c:'#ff8296', t:0, life:.42}, {type:'quake', x:h.x, y:h.y, r:205, c:'#ff6a80', t:0, life:.5}); S.shake = Math.max(S.shake, 3); area(h.x, h.y, 190, S.hpMax * R.hTitan * L('hp_titan'), {els:ELS(), noCrit:1}); }
  if (L('bw_homing') && S.nAtk % 3 === 0) { flashSlot('bw_homing'); for (let i = 0; i < 3; i++) S.shots.push({type:'arrow', hom:1, x:h.x, y:h.y - 60, vx:(i - 1) * 260 + rnd(-40, 40), vy:-300, life:2.2, age:0, spd:700, dmg:ATK() * WPN.bow.mul * R.homing * L('bw_homing'), els:ELS(), size:1, hs:0, hitSet:new Set()}); }
  if (L('al_follow') && S.nAtk % 3 === 0) { flashSlot('al_follow'); S.party.forEach((p, i) => { if (i) later(.05 * i, () => allyAttack(p, L('al_follow'))); }); }
  ['sw_double','sw_spin','sw_wave','sw_clone','sw_giant','bw_double','bw_pierce','bw_bounce','bw_fan','bw_bomb','bw_blade','bw_snipe','st_twin','st_burst','st_return','st_split','st_beam','st_blade','st_hole'].forEach(flashSlot);
  return true;
}
function hole(h, ang, A, els) { shoot(h, ang, {type:'hole', dmg:A * R.hole * L('st_hole'), xd:A * R.holeX * L('st_hole'), pierce:1, els, sp:210, life:1.6, tick:0, big:1, rr:L('st_burst') ? 240 : 180}); }
/* 구체를 쏘지 않는 공격(광선, 마법 검, 거대한 구체)에도 튕기는 구체와 갈라지는 구체가 이어지게 한다(사용자 2026-12-21: 광선에서는 효과가 없었다) */
function chainFrom(e, els, k = 1) { if (!L('st_chain')) return; flashSlot('st_chain');
  const n = alive().filter(o => o !== e && dist(o, e) < 340).sort((a, b) => dist(a, e) - dist(b, e))[0]; if (!n) return;
  const a = Math.atan2(n.y - e.y, n.x - e.x), bd = ATK() * WPN.staff.mul * R.chain * L('st_chain') * k;
  S.shots.push({type:'orb', x:e.x, y:e.y - 20, vx:Math.cos(a) * 820, vy:Math.sin(a) * 820, life:.6, age:0, spd:820, dmg:bd, bd, bounce:1, els, size:1.4, hitSet:new Set([e])}); }
function splitAt(x, y, els, k = 1, not) { if (!L('st_split')) return; flashSlot('st_split');
  for (let i = 0; i < 6; i++) S.shots.push({type:'orb', x, y, vx:Math.cos(i * 1.047) * 520, vy:Math.sin(i * 1.047) * 520, life:.55, age:0, spd:520, dmg:ATK() * WPN.staff.mul * R.split * L('st_split') * k, els, size:.8, hitSet:new Set(not ? [not] : [])}); }
function beam(h, a, dmg, els) { const len = 680; S.fx.push({type:'beam', x:h.x, y:h.y - 40, a, len, c:elCol(els, '#d08cff'), t:0, life:.3});
  alive().forEach(e => { const ex = e.x - h.x, ey = e.y - h.y, u = ex * Math.cos(a) + ey * Math.sin(a), v = Math.abs(-ex * Math.sin(a) + ey * Math.cos(a)); if (u > 0 && u < len && v < 34 + e.r) hit(e, dmg, {els}); }); }
const hasteK = () => S.weapon === 'bow' ? 1 + .04 * S.hst : 1;   // 속사: 맞힐 때마다 +4%, 10번까지
function addHaste() { if (S.weapon !== 'bow') return; S.hstT = 3; if (S.hst < 10 && ++S.hst === 10) { label(S.hero.x, S.hero.y - 112, '속사 완성: 화살 +' + (L('sk_hunt') ? 2 : 1)); S.fx.push({type:'ring', x:S.hero.x, y:S.hero.y, r:120, c:'#ffe9a0', t:0, life:.45}); } }
const heroRate = () => WPN[S.weapon].rate * (L('bw_snipe') && !L('bw_blade') ? 2.9 : L('st_hole') && !L('st_blade') && !L('st_beam') ? 2.2 : 1);
/* 동료는 주인공 옆에 붙어 있지 않고 스스로 적을 찾아 싸운다(사용자 2026-12-21).
   근접: 적에게 달려가 벤다. 원거리: 적과 거리를 두고 서로 다른 쪽에 선다. 주인공에게서 너무 멀어지거나 후퇴할 때는 돌아온다 */
const LEASH = {slash:430, far:330};
function allyMove(p, i, dt) {
  const h = S.hero, melee = p.kind === 'slash', lim = melee ? LEASH.slash * (STANCE === 'def' ? .7 : 1) : LEASH.far, hd = dist(p, h);
  { const q = dodgeDir(p); if (q) { p.x = Math.max(80, Math.min(WW - 80, p.x + q[0] * 285 * dt)); p.y = Math.max(110, Math.min(WH - 60, p.y + q[1] * 285 * dt)); p.moving = true; if (Math.abs(q[0]) > .2) p.face = q[0] < 0 ? -1 : 1; return; } }
  let tx = h.x + p.ox * 1.5, ty = h.y + p.oy * 1.5, sp = 250, fast = false;
  if (S.flee || hd > lim + 160) fast = true;   // 주인공 곁으로 돌아온다
  else {
    if (!p.foe || p.foe.hp <= 0 || (p.foeT = (p.foeT || 0) - dt) <= 0) {
      const ok = e => dist(e, h) < lim + (melee ? 60 : 330) + e.r;
      p.foe = nearestTo(p, 900, e => WANT[TACK](e) && ok(e)) || nearestTo(p, 900, ok); p.foeT = .7; p.turn = (i % 2 ? 1 : -1) * rnd(.5, 1);
    }
    const e = p.foe;
    if (e) {
      const a = Math.atan2(p.y - e.y, p.x - e.x), d = dist(p, e);
      if (melee) { const w = e.r + p.reach * .55; if (d > w) { tx = e.x + Math.cos(a) * w; ty = e.y + Math.sin(a) * w; sp = 300; } else { tx = p.x; ty = p.y; } }
      else { const w = Math.max(240, e.r + 200) * (STANCE === 'def' ? 1.25 : 1), b = Math.atan2(h.y - e.y, h.x - e.x) + p.turn * .6; tx = e.x + Math.cos(b) * w; ty = e.y + Math.sin(b) * w;   // 주인공 쪽 반원에서 좌우로 갈라 선다
        const hx = tx - h.x, hy = ty - h.y, hh = Math.hypot(hx, hy); if (hh > lim) { tx = h.x + hx / hh * lim; ty = h.y + hy / hh * lim; } }
    }
  }
  S.party.forEach(o => { if (o === p || o.down) return; const x = p.x - o.x, y = p.y - o.y, d = Math.hypot(x, y) || 1; if (d < 74) { p.x += x / d * (74 - d) * Math.min(1, dt * 5); p.y += y / d * (74 - d) * Math.min(1, dt * 5); } });   // 겹치지 않게
  const mx = tx - p.x, my = ty - p.y, m = Math.hypot(mx, my), v = Math.min(m, (fast ? 380 : sp) * dt);
  p.moving = m > 10; if (p.moving) { p.x += mx / m * v; p.y += my / m * v; }
  if (!(p.act && p.act.t < .5)) { const f = p.foe && p.foe.hp > 0 && m < 60 ? p.foe.x - p.x : mx; if (Math.abs(f) > 8) p.face = f < 0 ? -1 : 1; }
  p.x = Math.max(80, Math.min(WW - 80, p.x)); p.y = Math.max(110, Math.min(WH - 60, p.y));
}
function allyAttack(p, k = 1) {
  if (p.down) return false;
  const atk = p.dmg * k; p.na = (p.na || 0) + 1;
  if (p.kind === 'slash') { const t = pickFoe(p, p.reach + 60); if (!t) return false;
    slashAt(p, Math.atan2(t.y - p.y, t.x - p.x), p.reach, atk, elCol(p.el ? [p.el] : ELS(), '#ffffff'), 1.2); strike(p, Math.atan2(t.y - p.y, t.x - p.x), p.na, p.na % 3 === 2); return true; }
  const t = pickFoe(p, 560); if (!t) return false;
  const ang = Math.atan2(t.y - (p.y - 40), t.x - p.x); strike(p, ang, p.na, 0);
  if (p.kind === 'lance') { shoot(p, ang, {type:'spear', lance:1, dmg:atk, els:[p.el], pierce:1, c:elCol([p.el], '#ffffff'), life:.85}); return true; }   // 용병: 창을 던져 꿰뚫는다
  shoot(p, ang, p.kind === 'arrow' ? {type:'arrow', dmg:atk, els:ELS(), size:1} : {type:'orb', dmg:atk, els:ELS(), size:1, xb:atk * .5});
  return true;
}
function shoot(p, ang, o) {
  const sp = o.sp || (o.type === 'wave' ? 640 : o.type === 'spear' ? 720 : 820);
  S.shots.push({x:p.x, y:p.y - 40, vx:Math.cos(ang) * sp, vy:Math.sin(ang) * sp, life:o.type === 'spear' ? 1.2 : .9, age:0, spd:sp, hitSet:new Set(), ...o});
}
const STRONG = '#ff8a3c';   // 강한 화살과 막대가 꽉 찼을 때의 색
/* 캐릭터 고유 스킬 */
const SW = () => L('sk_wide') ? 1.55 : 1;
function crowd(rMax, r) { const c = alive().filter(e => dist(e, S.hero) < rMax); let b = null, n = -1; c.slice(0, 40).forEach(e => { const q = c.reduce((v, o) => v + (dist(o, e) < r ? (o.boss ? 9 : o.elite ? 4 : 1) : 0), 0); if (q > n) { n = q; b = e; } }); return b; }
function skHits(list, d, o = {}) {   // 고유 스킬 피해(연쇄 폭발 증강체 적용)
  const els = ELS(); list.forEach(e => { hit(e, d, {els, noCrit:1, big:1, ...o}); if (o.stun && !e.boss) e.stun = Math.max(e.stun || 0, o.stun); });
  if (L('sk_burst')) list.slice(0, 12).forEach((e, i) => later(.12 + .03 * i, () => { boom(e.x, e.y - 15, '#d08cff', 85, true); area(e.x, e.y, 70, ATK() * R.sburst * L('sk_burst'), {els, noCrit:1}); }));
}
const within = (x, y, r) => alive().filter(e => inR(e, x, y, r));
function skZone(x, y, r) { if (L('sk_zone')) { S.zones.push({x, y, r, t:5, tick:0, d:ATK() * R.zone * L('sk_zone')}); flashSlot('sk_zone'); } }
function castClass(i, echo) {
  const h = S.hero, w = S.weapon, k = echo ? .6 * L('sk_echo') : 1, A = ATK(), els = ELS(), sd = CLASS[w].s[i]; if (sd.pas) return; strike(h, h.face < 0 ? Math.PI : 0, 2, 1, 'cast');
  if (!echo) { S.sk[i] = sd.cd; S.texts.push({x:h.x, y:h.y - 112, v:sd.name, t:0, c:'#ffe27a', lab:1}); if (w === 'staff') S.charge = 4; if (L('sk_echo')) { flashSlot('sk_echo'); later(sd.k === 'cs_whirl' ? 2.9 : .9, () => castClass(i, 1)); } ['sk_wide','sk_burst','sk_rage','sk_hunt','sk_star'].forEach(flashSlot); }
  if (sd.k === 'cs_dash') {
    const t = crowd(460, 150); if (!t) return; const x0 = h.x, y0 = h.y, a = Math.atan2(t.y - y0, t.x - x0), len = Math.max(90, Math.min(330, dist(h, t) - t.r * .6)), wd = 64 * SW();
    S.fx.push({type:'dash', x:x0, y:y0 - 30, x2:x0 + Math.cos(a) * len, y2:y0 - 30 + Math.sin(a) * len, c:'#ffe27a', t:0, life:.35});
    skHits(alive().filter(e => { const u = (e.x - x0) * Math.cos(a) + (e.y - y0) * Math.sin(a), v = Math.abs(-(e.x - x0) * Math.sin(a) + (e.y - y0) * Math.cos(a)); return u > -30 && u < len + 80 && v < wd + e.r; }), A * 2.2 * k, {stun:1.3});
    h.x = Math.max(60, Math.min(WW - 60, x0 + Math.cos(a) * len)); h.y = Math.max(90, Math.min(WH - 40, y0 + Math.sin(a) * len)); h.face = Math.cos(a) < 0 ? -1 : 1; h.retT = 0; strike(h, a, 1, 1); h.slide = h.slideT = .18; h.slideX = x0 - h.x; h.slideY = y0 - h.y; h.slideD = 1; S.shake = Math.max(S.shake, 9);
    S.shield = Math.max(S.shield, S.hpMax * .12); S.shieldMax = Math.max(S.shield, 1); skZone(h.x, h.y, 150 * SW());
    if (L('sk_rage')) { for (let n = 0; n < 12; n++) { const q = n * .5236; [90, 170, 250].forEach((r, m) => later(.06 * m, () => S.fx.push({type:'spike', x:h.x + Math.cos(q) * r, y:h.y + Math.sin(q) * r * .7, t:0, life:.5, s:1.3, c:elCol(els, '#d9a05a')}))); } later(.08, () => { S.shake = 16; skHits(within(h.x, h.y, 280), A * 3 * L('sk_rage') * k, {kb:{x:h.x, y:h.y, f:120}}); }); }
  } else if (sd.k === 'cs_whirl') { S.whirl = 2.4 * (echo ? .6 : 1); S.wt = 0; skZone(h.x, h.y, 150 * SW()); }
  else if (sd.k === 'cs_roll') {
    const t = nearestTo(h, 700); if (!t) return; const a = Math.atan2(t.y - h.y, t.x - h.x); skZone(h.x, h.y, 140 * SW());
    for (let n = 0; n < 5; n++) S.trail.push({x:h.x - Math.cos(a) * 34 * n, y:h.y - Math.sin(a) * 34 * n, t:.15 + n * .05});
    h.x = Math.max(60, Math.min(WW - 60, h.x - Math.cos(a) * 180)); h.y = Math.max(90, Math.min(WH - 40, h.y - Math.sin(a) * 180)); h.retT = .5; h.tgt = {x:h.x, y:h.y}; strike(h, a, 1, 1); h.slide = h.slideT = .16; h.slideX = Math.cos(a) * 180; h.slideY = Math.sin(a) * 180; h.slideD = -1;
    const n = L('sk_wide') ? 13 : 7, sp = L('sk_wide') ? .17 : .13; for (let q = 0; q < n; q++) shoot(h, a + (q - (n - 1) / 2) * sp, {type:'arrow', dmg:A * 1.25 * k, pierce:1, els, big:1, size:2, sk:1, mk:1, hs:1, bomb:L('bw_bomb')}); S.shake = Math.max(S.shake, 6);
  }
  else if (sd.k === 'cs_volley') {
    const n = L('sk_star') ? 14 : L('sk_wide') ? 12 : 8, c = alive().filter(e => dist(e, h) < 640).sort((a, b) => (b.boss || b.elite ? 1 : 0) - (a.boss || a.elite ? 1 : 0) || dist(a, h) - dist(b, h)).slice(0, 24);
    for (let q = 0; q < n; q++) later(.045 * q, () => { const a = -1.571 + (q - (n - 1) / 2) * (2.6 / n); S.shots.push({type:'orb', vol:1, sk:1, x:h.x + Math.cos(a) * 30, y:h.y - 70 + Math.sin(a) * 26, vx:Math.cos(a) * 330, vy:Math.sin(a) * 300, life:2.4, age:0, spd:600, dmg:A * .85 * k, els, size:1.15, tg:c.length ? c[Math.floor(q * Math.max(1, c.length / n)) % c.length] : null, hitSet:new Set()}); });
    skZone(h.x, h.y, 130 * SW()); }
  else { const n = L('sk_star') ? 3 : 1, r0 = 190 * SW(); for (let q = 0; q < n; q++) later(.42 * q, () => { const t = crowd(620, 180); if (!t) return; const x = t.x + (q ? rnd(-70, 70) : 0), y = t.y + (q ? rnd(-45, 45) : 0), r = r0 * (q ? .82 : 1), c = elCol(els, '#c06bff'); S.fx.push({type:'star', x, y, r, c, t:0, life:.85});
    later(.85, () => { boom(x, y - 20, c, r * 1.15, true); S.fx.push({type:'shock', x, y, t:0, life:.55, c, r:r * 1.5}, {type:'quake', x, y, t:0, life:.6, r, c}); S.shake = Math.max(S.shake, 14); skHits(within(x, y, r), A * (q ? 2.6 * L('sk_star') : 3.6) * k, {stun:1, kb:{x, y, f:60}}); skZone(x, y, r * .8); }); }); }
}
function classTick(dt) {
  S.sk[0] -= dt; S.sk[1] -= dt; if (S.zerk > 0) S.zerk -= dt; if (S.hst && (S.hstT -= dt) <= 0) S.hst = 0; if (S.charge > 0) S.charge -= dt;
  if (!MANUAL && S.whirl <= 0 && !(S.flee && S.weapon === 'sword')) { const n = nearestTo(S.hero, S.weapon === 'staff' ? 460 : 340); if (n) { if (S.sk[1] <= 0 && !CLASS[S.weapon].s[1].pas) castClass(1); else if (S.sk[0] <= 0) castClass(0); } }
  const h = S.hero;
  if (S.whirl > 0) { S.whirl -= dt; if ((S.wt -= dt) <= 0) { S.wt = .2; const r = 150 * SW(); S.fx.push({type:'spin', x:h.x, y:h.y - 20, r, t:0, life:.3, c:elCol(ELS(), '#ffe9a0')}); skHits(within(h.x, h.y, r), ATK() * .5); if (L('sk_burst')) {} rage(1.5); }
    if (L('sk_rage')) alive().forEach(e => { const d = dist(e, h); if (d < 380 && d > 60 && !e.boss) { e.x += (h.x - e.x) / d * 260 * dt; e.y += (h.y - e.y) / d * 260 * dt; } }); }
}
function allySkill(p) {   // 동료도 자기 스킬을 쓴다
  const els = ELS();
  if (p.w === 'sword') { spinAt(p, 160, p.dmg * 2, '#ffe9a0'); label(p.x, p.y - 80, '회오리 베기'); }
  else if (p.w === 'bow') { const t = nearestTo(p, 560); if (t) { const a = Math.atan2(t.y - p.y + 20, t.x - p.x); [-.3, -.15, 0, .15, .3].forEach(q => shoot(p, a + q, {type:'arrow', dmg:p.dmg * 1.3, pierce:1, els, size:1.6})); label(p.x, p.y - 80, '후퇴 사격'); } }
  else { const t = nearestTo(p, 480); if (t) { for (let q = 0; q < 4; q++) later(.06 * q, () => S.shots.push({type:'orb', vol:1, x:p.x, y:p.y - 60, vx:(q - 1.5) * 190, vy:-240, life:2, age:0, spd:600, dmg:p.dmg * .8, els, size:.9, tg:null, hitSet:new Set()})); label(p.x, p.y - 80, '마력 탄막'); } }
}
function hit(e, dmg, o = {}) {
  if (!(dmg >= 0)) return;
  if (e.hp <= 0) return;
  const els = o.els || [];
  const crit = !o.noCrit && Math.random() < .08;
  let d = dmg * (crit ? 2 : 1);
  if (els.includes(TH.weak) && (e.boss || S.wave === 15 && !isB())) d *= 1.5;
  if (e.frozen > 0) d *= [1.2, 1.2, 1.4, 1.6][S.en.frost || 0];
  { const w = wetOf(e); if (w) d *= w.on ? 1.3 : els.includes('bolt') ? 1.5 : 1; }   // 얼음 위 +30%, 물 위에서 번개 ×1.5
  S.dealt += Math.min(d, e.hp);
  e.hp -= d; e.flash = .08;
  if (!o.field && S.fx.length < 90 && (o.big || crit || Math.random() < .55)) { const h = S.hero; S.fx.push({type:'hitx', x:e.x + rnd(-8, 8), y:e.y - e.sz * (e.boss ? .42 : .45) - (e.fly ? 40 : 0), a:Math.atan2(e.y - h.y, e.x - h.x), r:o.big || crit ? 34 : 20, c:elCol(els, '#ffe9a0'), t:0, life:.2}); }
  if (crit || e.boss || e.elite || o.big || Math.random() < .35)
    S.texts.push({x:e.x + rnd(-14, 14), y:e.y - e.sz * .8, v:Math.round(d), crit, t:0, big:o.big,
      c:crit ? '#ff4d6a' : o.field ? '#ffb347' : els.includes('frost') ? '#a8e4ff' : els.includes('fire') ? '#ffa24a' : els.includes('bolt') ? '#fff36b' : '#ffe15a'});
  if (!o.react && !(e.rx > 0) && els.length) {   // 속성 반응: 두 속성이 한 적에게서 만나면 터진다
    const k = Math.max(...els.map(x => S.el[x] || 1));
    if (e.frozen > 0 && els.includes('fire')) { react(e, 'fire,frost', k, ['fire']); if (!e.boss) e.frozen = 0; }
    else if (e.frozen > 0 && els.includes('bolt')) { react(e, 'bolt,frost', k, ['bolt']); }
    else if (e.burnT > 0 && els.includes('bolt')) { react(e, 'bolt,fire', k, ['bolt']); }
  }
  if (els.includes('fire')) { e.burnT = 3; fieldReact(e, 'fire'); }
  if (els.includes('frost')) {
    fieldReact(e, 'frost');
    e.chill++; if (e.chill >= (S.en.frost > 2 ? (e.boss ? 3 : 1) : e.boss ? 5 : 2) && e.frozen <= 0 && !(e.boss && e.imm > 0)) { e.chill = 0; e.frozen = e.boss ? 1 : 2; if (e.boss) e.imm = 4; S.stats.freezes++; S.fx.push({type:'ice', x:e.x, y:e.y, t:0, life:.5, r:e.r + 16}); }
  }
  if (els.includes('bolt') && !o.chain && Math.random() < (S.en.bolt > 2 ? 1 : .6)) {
    const bn = S.en.bolt || 1, zd = dmg * R.zap * (S.el.bolt || 1) * (bn > 2 ? 2 : 1);
    alive().filter(o2 => o2 !== e && dist(o2, e) < 260).slice(0, bn > 1 ? 6 : 3).forEach(o2 => { zap(e, o2); hit(o2, zd, {els:['bolt'], chain:1}); });
    if (bn > 1) { zap({x:e.x + rnd(-30, 30), y:e.y - 260, sz:0, r:0}, e); hit(e, zd, {els:['bolt'], chain:1, noCrit:1}); }
    const pud = S.props.find(p => p.k === 'obj_puddle' && !p.on && dist(p, e) < p.r + 40 && p.cd <= 0);
    if (pud) waterArc(pud, ATK() * .7 * (S.el.bolt || 1));
  }
  if (o.kb && !e.boss) { const a = Math.atan2(e.y - o.kb.y, e.x - o.kb.x); e.kb.x += Math.cos(a) * o.kb.f; e.kb.y += Math.sin(a) * o.kb.f; }
  if (e.hp <= 0) killed(e);
}
/* 속성 반응: 이름, 조건, 효과를 한 곳에 둔다. 카드 설명, 일시정지 화면, 전투 표시가 모두 이 표를 쓴다(사용자 2026-12-21: 효과 설명이 없고 연쇄 감전이 안 보임) */
const REACT = {
  'fire,frost':{n:'증기 폭발', c:'#ffffff', r:125, k:1.1, when:'얼어붙은 적에게 화염이 닿으면', what:'주위의 적에게'},
  'bolt,frost':{n:'연쇄 감전', c:'#fff36b', r:0, k:.8, when:'얼어붙은 적에게 번개가 닿으면', what:'옆의 적 6마리에게'},
  'bolt,fire':{n:'플라스마', c:'#ff7af0', r:115, k:.9, when:'불타는 적에게 번개가 닿으면', what:'주위의 적에게'}};
const reactOf = (a, b) => REACT[[a, b].sort().join(',')];
const reactLine = (x, b = 1) => `<strong style="color:${x.c}">${x.n}</strong>: ${x.when} ${x.what} <em class="c-atk big">${Math.round(ATK() * x.k * b)}</em> 피해`;
function react(e, key, k, els) {
  const x = REACT[key], n = S.react[x.n] = (S.react[x.n] || 0) + 1; e.rx = 1.6;
  if (n === 1) toast(x.n, `${x.when} ${x.what} ${Math.round(ATK() * x.k * k)} 피해`);   // 한 전투에서 처음 터질 때 설명
  if (!S.texts.some(q => q.rx && q.v === x.n && q.t < .7 && Math.hypot(q.x - e.x, q.y - e.y) < 190)) S.texts.push({x:e.x, y:e.y - e.sz - 12, v:x.n, t:0, c:x.c, lab:1, rx:1});   // 한곳에서 여럿이 터지면 이름은 하나만
  const d = ATK() * x.k * k;
  if (x.r) { boom(e.x, e.y - 15, x.c, x.r, true); later(.04, () => area(e.x, e.y, x.r, d, {els, react:1, noCrit:1, chain:1, big:1})); }
  else { boom(e.x, e.y - 15, x.c, 80, true); S.fx.push({type:'ring', x:e.x, y:e.y - 10, r:130, c:x.c, t:0, life:.45}); S.shake = Math.max(S.shake, 4);
    alive().filter(o => o !== e && dist(o, e) < 340).slice(0, 6).forEach(o => { zap(e, o); Object.assign(S.bolts[S.bolts.length - 1], {big:1, t:.34}); later(.04, () => { boom(o.x, o.y - 12, x.c, 44, true); hit(o, d, {els, react:1, noCrit:1, chain:1, big:1}); }); }); }
}
function killed(e) {
  S.stats.kills++; if (!TR() && S.wave < 15) { FARM.kills++; FARM.gold += 10; }
  if (L('hp_leech') && S.hp > 0) { heal(S.hpMax * R.hLeech * L('hp_leech')); flashSlot('hp_leech'); }
  S.fx.push({type:'pop', x:e.x, y:e.y - e.sz * .3, t:0, life:.35, r:e.r * 1.4});
  if (e.burnT > 0 && S.el.fire) {   // 불탄 적은 터진다(연쇄)
    S.stats.explodes++; boom(e.x, e.y - 10, '#ff8a2a', 110, true); S.shake = Math.max(S.shake, 2);
    later(.06, () => area(e.x, e.y, 95, ATK() * R.boom * S.el.fire * (S.en.fire > 2 ? 2 : 1), {els:['fire'], noCrit:1}));
    if (S.en.fire > 1) { const fz = S.zones.filter(z => z.fe), q = fz.find(z => Math.hypot(z.x - e.x, z.y - e.y) < z.r * .8); if (q) q.t = 3; else { if (fz.length > 5) fz[0].t = 0; S.zones.push({x:e.x, y:e.y, r:S.en.fire > 2 ? 125 : 78, t:3, tick:.3, d:ATK() * R.blaze * S.el.fire, fe:1}); } }   // 번지는 불길: 죽은 자리에 불길(한 번에 6곳까지)
  }
  if (e.frozen > 0 && S.el.frost) {   // 얼어붙은 적은 깨지며 파편
    S.fx.push({type:'shard', x:e.x, y:e.y - 20, t:0, life:.45});
    later(.05, () => area(e.x, e.y, 80, ATK() * R.shatter * S.el.frost, {els:['frost'], noCrit:1}));
    if (S.en.frost > 1 && !e.icy) later(.06, () => alive().filter(o => !o.boss && o.frozen <= 0 && inR(o, e.x, e.y, 90)).slice(0, 4).forEach(o => { o.frozen = 1.5; o.icy = 1; S.fx.push({type:'ice', x:o.x, y:o.y, t:0, life:.5, r:o.r + 16}); }));   // 깊은 한기: 파편에 언 적은 다시 퍼뜨리지 않는다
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
  
  if (L('al_thorn') && (tm.thorn -= dt) <= 0) { tm.thorn = 4;
    S.fx.push({type:'ring', x:h.x, y:h.y, r:230, c:'#7dff9a', t:0, life:.45}); flashSlot('al_thorn');
    alive().forEach(e => { if (dist(e, h) < 230 + e.r) hit(e, ATK() * R.thorn * L('al_thorn'), {kb:{x:h.x, y:h.y, f:160}, noCrit:1}); }); }
  if ((L('el_nova') || L('al_king')) && (tm.nova -= dt) <= 0) { tm.nova = 5; if (L('el_nova')) { frostNova(L('el_nova')); flashSlot('el_nova'); }
    if (L('al_king')) { flashSlot('al_king'); const k = L('al_king'), el = TH.weak;
      if (el === 'frost') frostNova(k); else { S.fx.push({type:'ring', x:h.x, y:h.y, r:310, c:elCol([el]), t:0, life:.5}, {type:'wave0', x:h.x, y:h.y, r:300, c:elCol([el]), t:0, life:.45}); S.shake = Math.max(S.shake, 7);
        alive().forEach(e => { if (dist(e, h) < 300 + e.r) { if (el === 'bolt' && Math.random() < .5) zap(h, e); hit(e, ATK() * R.nova * k, {els:[el], noCrit:1, big:1, chain:1}); } });
        if (el === 'bolt') S.props.filter(p => p.k === 'obj_puddle' && dist(p, h) < 420).slice(0, 2).forEach(p => waterArc(p, ATK() * .5)); } } }
  if (L('el_meteor') && (tm.meteor -= dt) <= 0) { tm.meteor = 4; flashSlot('el_meteor');
    const c = alive().filter(e => dist(e, h) < 620).sort(() => Math.random() - .5); for (let i = 0; i < 4 && c.length; i++) { const e = c[i % c.length]; later(.1 * i, () => S.fx.push({type:'meteor', x:e.x, y:e.y, t:0, life:.5, done:0})); } }
  if (L('el_sky') && (tm.sky -= dt) <= 0) { tm.sky = 3; flashSlot('el_sky');
    const c = alive().filter(e => dist(e, h) < 640).sort(() => Math.random() - .5);
    for (let i = 0; i < 6 && c.length; i++) { const e = c[i % c.length]; later(.07 * i, () => { if (e.hp <= 0) return; S.fx.push({type:'sky', x:e.x, y:e.y, t:0, life:.3}); S.shake = Math.max(S.shake, 4);
      area(e.x, e.y, 70, ATK() * R.sky * L('el_sky'), {els:['bolt'], chain:1, big:1, noCrit:1});
      const pud = S.props.find(p => p.k === 'obj_puddle' && !p.on && dist(p, e) < p.r + 40 && p.cd <= 0); if (pud) waterArc(pud, ATK() * .7 * L('el_sky')); }); } }
  if (L('hp_quake') && (tm.hQuake = (tm.hQuake === undefined ? 1.5 : tm.hQuake) - dt) <= 0 && nearestTo(h, 260)) { tm.hQuake = 4; flashSlot('hp_quake'); S.shake = Math.max(S.shake, 9); S.fx.push({type:'quake', x:h.x, y:h.y, t:0, life:.6, r:280, c:'#ff9aa8'}, {type:'shock', x:h.x, y:h.y, t:0, life:.45, c:'#ffc2cb', r:280});
    alive().forEach(e => { if (dist(e, h) < 260 + e.r) hit(e, S.hpMax * R.hQuake * L('hp_quake'), {els:ELS(), big:1, noCrit:1, kb:{x:h.x, y:h.y, f:110}}); }); }
  if (L('el_judge') && (tm.judge = (tm.judge === undefined ? 1.5 : tm.judge) - dt) <= 0) { tm.judge = 4; flashSlot('el_judge'); S.shake = Math.max(S.shake, 10);
    alive().filter(e => Math.abs(e.x - h.x) < W / 2 + 40 && Math.abs(e.y - h.y) < H / 2 + 60).slice(0, 40).forEach((e, i) => later(.012 * i, () => { if (e.hp <= 0) return; if (i < 16) S.fx.push({type:'sky', x:e.x, y:e.y, t:0, life:.3}); hit(e, ATK() * R.judge * L('el_judge'), {els:['bolt'], chain:1, big:1, noCrit:1}); })); }
  if (L('al_guard') && !S.gd && (tm.guard -= dt) <= 0) { S.gd = 1;   // 대기 시간은 보호막이 깨진 뒤부터 센다(사용자 2026-12-21: 전에는 깨지자마자 새로 생겨 체력이 안 닳았다)
    S.shieldMax = S.shield = Math.max(S.shield, S.hpMax * R.shield * L('al_guard')); S.fx.push({type:'ring', x:h.x, y:h.y - 30, r:80, c:'#ffd34d', t:0, life:.35}); flashSlot('al_guard'); }
  if (L('al_all') && (tm.all -= dt) <= 0) { tm.all = 5; flashSlot('al_all'); S.party.forEach((p, i) => { if (!i) return; boom(p.x, p.y - 40, '#ffd34d', 60); for (let n = 0; n < 6; n++) later(.13 * n + .03 * i, () => allyAttack(p, L('al_all'))); }); }
  if (L('el_spear') && (tm.spear -= dt) <= 0) {   // 혹한의 창: 창 8개가 나란히 벽처럼 밀고 나간다(사용자 2026-12-21: 사방으로 흩어지면 의미가 없다)
    const g = (TACK === 'boss' && nearestTo(h, 900, e => e.boss)) || crowd(620, 190) || nearestTo(h, 900);
    if (g) { tm.spear = 3; flashSlot('el_spear'); S.shake = Math.max(S.shake, 8); const a = Math.atan2(g.y - (g.boss ? 70 : 0) - h.y, g.x - h.x), nx = -Math.sin(a), ny = Math.cos(a);
      S.fx.push({type:'nova', x:h.x, y:h.y, t:0, life:.35, r:130});
      for (let i = 0; i < 8; i++) { const o = (i - 3.5) * 46, back = Math.abs(i - 3.5) * 9; later(.012 * Math.abs(i - 3.5), () => shoot({x:h.x + nx * o - Math.cos(a) * back, y:h.y + ny * o - Math.sin(a) * back}, a, {type:'spear', dmg:ATK() * R.spear * L('el_spear'), pierce:1, els:['frost'], big:1, sp:680})); } } }
  if (L('bw_rain') && (tm.rain -= dt) <= 0) { const t = alive().filter(e => dist(e, h) < 600).sort((a, b) => b.r - a.r || Math.random() - .5)[0];
    if (t) { tm.rain = 3; flashSlot('bw_rain'); const x = t.x, y = t.y; for (let i = 0; i < 14; i++) later(.05 * i, () => { const ax = x + rnd(-120, 120), ay = y + rnd(-75, 75); S.fx.push({type:'rain', x:ax, y:ay, t:0, life:.3, c:elCol(ELS(), '#ffe680')}); later(.18, () => area(ax, ay, 48, ATK() * WPN.bow.mul * R.rain * L('bw_rain'), {els:ELS(), noCrit:1})); }); } }
  tm.orb += dt * 2.6;
  if (L('st_orbit') && (tm.orbT -= dt) <= 0) { tm.orbT = .2; orbitPos().forEach(o => area(o.x, o.y, 34, ATK() * WPN.staff.mul * R.orbit * L('st_orbit') * (L('st_burst') ? 1.2 : 1), {els:ELS(), noCrit:1})); }
  if (L('el_storm') && (tm.stormTick -= dt) <= 0) { tm.stormTick = .25;
    stormPos().forEach(o => { area(o.x, o.y, 60, ATK() * R.storm * L('el_storm'), {els:['fire'], noCrit:1});
      S.props.filter(p => p.k === 'obj_bush' && !p.on && Math.hypot(p.x - o.x, p.y - o.y) < 110).forEach(igniteBush); }); }
  S.zones.forEach(z => { z.t -= dt; if ((z.tick -= dt) <= 0) { z.tick = .5; area(z.x, z.y, z.r, z.d, {els:z.fe ? ['fire'] : ELS(), noCrit:1}); }
    if (z.end) alive().forEach(e => { const d = Math.hypot(z.x - e.x, z.y - e.y); if (d < z.r * 1.3 && d > 20 && !e.boss) { e.x += (z.x - e.x) / d * 150 * dt; e.y += (z.y - e.y) / d * 150 * dt; } });
    if (z.t <= 0 && z.end) { boom(z.x, z.y - 10, '#ff9af5', z.r * 1.25, true); S.fx.push({type:'shock', x:z.x, y:z.y, t:0, life:.6, c:'#ffd0fb', r:z.r * 1.8}); S.shake = 16; skHits(within(z.x, z.y, z.r * 1.15), z.end); } }); S.zones = S.zones.filter(z => z.t > 0);
}
const stormPos = () => [0, 1, 2].map(i => { const a = S.tm.orb + i * 2.094; return {x:S.hero.x + Math.cos(a) * 190, y:S.hero.y + Math.sin(a) * 120}; });
const orbitPos = () => [0, 1, 2, 3].map(i => { const a = S.tm.orb * 1.5 + i * 1.571; return {x:S.hero.x + Math.cos(a) * 125, y:S.hero.y + Math.sin(a) * 80}; });

/* ---------- 필드 효과 (본문 4-3) ---------- */
function fieldReact(e, el) {
  if (el === 'fire') { const b = S.props.find(p => p.k === 'obj_bush' && !p.on && dist(p, e) < 130); if (b) igniteBush(b); }
  if (el === 'frost') { const p = S.props.find(q => q.k === 'obj_puddle' && !q.on && dist(q, e) < q.r + 30);
    if (p) { p.on = true; p.t = 12; S.stats.fieldIce++; label(p.x, p.y - 60, '물웅덩이가 얼어붙었습니다'); S.fx.push({type:'ice', x:p.x, y:p.y, t:0, life:.7, r:p.r}); alive().forEach(o => { if (!o.boss && !o.fly && inPud(p, o)) o.frozen = Math.max(o.frozen, 1.5); }); } }
}
function igniteBush(b) { b.on = true; b.t = 7; b.tick = 0; S.stats.fieldFire++; label(b.x, b.y - 110, '풀숲에 불이 번졌습니다'); boom(b.x, b.y - 30, '#ff8a2a', 150, true); }
function waterArc(pud, dmg) {
  pud.cd = 1.5; S.stats.fieldBolt++; S.shockT = 5;
  const list = alive().filter(e => !e.fly && (inPud(pud, e) || dist(e, pud) < pud.r + 60));
  list.forEach(e => { zap(pud, e); hit(e, dmg, {els:['bolt'], chain:1, field:1, noCrit:1}); });
  if (list.length) { label(pud.x, pud.y - 60, '전기가 물웅덩이를 타고 퍼집니다'); S.fx.push({type:'shockw', x:pud.x, y:pud.y, r:pud.r, t:0, life:.45}); S.shake = Math.max(S.shake, 4); }
}

/* ---------- 연출 ---------- */
function boom(x, y, c, r = 60, fill) { S.fx.push({type:'boom', x, y, c, r, t:0, life:.45, fill}); }
function zap(a, b) { S.bolts.push({ax:a.x, ay:a.y - 20, bx:b.x, by:b.y - 20, t:.16}); }
function label(x, y, s) { S.texts.push({x, y, v:s, t:0, c:'#ffffff', lab:1}); }
let toastT = 0;
function toast(a, b) { const el = $('toast'); el.innerHTML = a + (b ? `<small>${b}</small>` : ''); el.classList.add('on'); toastT = 2.8; }

/* ---------- 업데이트 ---------- */
/* 챕터 도전: 증강체를 고르는 동안에도 보스전 앞의 웨이브에서 자동 파밍이 계속되어 방치형 보상이 끊기지 않는다(사용자 2026-12-23).
   보스전과 섞이지 않게 전투 하나(S.bg)를 따로 두고, 그 전투를 움직이거나 그릴 때만 S를 잠깐 바꾼다. 관리자의 시험은 기록 경쟁이라 멈춘다 */
const FARM = {kills:0, gold:0};
const HANDS = !Q.has('sim') && !AUTO, FARMING = () => S.bg && ['pick', 'cine', 'ready', 'end'].includes(S.state);
/* 보스는 유저가 보스 아이콘을 눌러야 등장한다(사용자 2026-12-23, 소울 스트라이크 화면 참고). 누르기 전에는 자동 파밍이 계속된다 */
function callBoss() {
  if (TR() || PAUSE) return;
  if (S.state === 'ready') startWave();
  else if (S.state === 'fight' && S.wave < 15 && S.ready) { S.hp = Math.max(S.hp, S.readyHp); S.enemies = []; S.queue = []; S.shots = []; S.haz = []; startWave(); }
}
let bossTxt = '';
function paintBoss() {   // 진행 막대 끝의 보스 아이콘: 웨이브의 적을 다 잡으면 켜진다
  const b = $('btnBoss'), wave = S.state === 'fight' && S.wave < 15, on = S.state === 'ready' || wave && !!S.ready, show = !TR() && (on || wave || S.state === 'pick' || S.state === 'cine');
  b.hidden = !show; $('wrow').parentElement.classList.toggle('bs', show); if (!show) return;
  const tot = S.wTot || 1, k = wave && !S.ready ? tot - S.queue.length - S.enemies.length : tot;
  const t = [chapKey, on, S.fails, k, tot, FARM.gold].join(); if (t === bossTxt) return; bossTxt = t;
  b.disabled = !on; $('bossImg').src = `img2d/web/boss_ember_lord${{forest:'', snow:'_ice', swamp:'_water'}[chapKey]}.webp`;
  $('bossL').textContent = S.fails ? '보스 재도전' : '보스 도전';
  $('wrow').innerHTML = `<i class="fillb"><u style="width:${k / tot * 100}%"></u></i>`;
  $('wlab').innerHTML = `<b>${on || S.state !== 'fight' ? '자동 파밍 중' : `처치 ${k}/${tot}`}</b>, 재화 +${FARM.gold.toLocaleString()}`;
}
function newFarm() { const keep = S; reset(); const f = S; S = keep; f.wave = 5; f.state = 'fight'; f.isFarm = 1; return f; }
function farmTick(dt) {
  const keep = S; S = keep.bg;
  try {
    S.hp = S.hpMax; if (S.queue.length < 4) S.queue.push(...waveFoes(5).flatMap(([k, c]) => Array(c).fill(k)).sort(() => Math.random() - .5));
    if (S.enemies.length > 14) S.spawnT = Math.max(S.spawnT, .3);
    update(dt);
  } finally { S = keep; }
  if (S.state === 'pick') $('pickF').innerHTML = `<b>자동 파밍 계속 중</b><span>처치 ${FARM.kills.toLocaleString()}, 재화 +${FARM.gold.toLocaleString()}</span>`;
}
function update(dt) {
  if (toastT > 0 && (toastT -= dt) <= 0) $('toast').classList.remove('on');
  if (FARMING()) farmTick(dt);
  if (S.ready && S.wave < 15) S.hp = Math.max(S.hp, S.hpMax * .5);   // 보스를 부르기 전의 파밍에서는 쓰러지지 않는다
  if (S.state === 'pick') { if (AUTO && (S.pickTimer -= dt) <= 0) choose(Q.has('force') ? 0 : Q.has('best') ? bestIdx() : Math.floor(Math.random() * 3)); else if (!AUTO) autoPick(dt / OPT.speed); return; }   // 시간제한 없음: 고를 때까지 보스전은 시작하지 않는다
  S.shake = Math.max(0, S.shake - dt * 30);
  if (S.state === 'cine') {
    const c = S.cine; c.t += dt; S.t += dt;
    if (c.t > .55 && !c.burst) { c.burst = 1; S.fx.push({type:'shock', x:S.hero.x, y:S.hero.y, t:0, life:.7, c:GCOL[c.g]}); S.shake = 16; }
    S.fx.forEach(f => f.t += dt); S.fx = S.fx.filter(f => f.t < f.life);
    if (c.t >= c.life) { S.cine = null; if (HANDS && !TR()) { S.state = 'ready'; toast('증강체 준비 완료', '보스 아이콘을 누르면 고른 증강체로 도전합니다'); } else startWave(); }
    hud(); return;
  }
  if (S.state !== 'fight' && S.state !== 'over') return;
  S.t += dt;
  if (S.state === 'fight') { S.fightT += dt; if (S.wave === 15) S.bossT += dt; }

  if (S.queue.length && (S.spawnT -= dt) <= 0) { S.spawnT = S.wave !== 15 ? .07 : isB() ? .15 : goal().k === 'kill' ? .06 : S.enemies.length > 80 ? .3 : .07; spawnFoe(S.queue.shift()); }
  if (S.wave === 15 && isB() && S.state === 'fight' && Math.random() < dt * .5) spawnFoe('ember_spirit');

  heroAI(dt);
  const h = S.hero; h.sz = heroSz();
  
  S.trail.forEach(t => t.t -= dt); S.trail = S.trail.filter(t => t.t > 0).slice(-8);   // 잔상
  S.party.forEach((p, i) => {
    if (p.down > 0 && (p.down -= dt) <= 0) { p.down = 0; p.hp = p.hpMax * .5; label(p.x, p.y - 60, '동료가 다시 일어났습니다'); }
    p.bob += dt * 6; if (p.lunge > 0) p.lunge -= dt; if (p.act) p.act.t += dt; if (p.slide > 0) p.slide -= dt; if (p.join > 0) p.join = Math.max(0, p.join - dt);
    if (i > 0 && !p.down) allyMove(p, i, dt);
  });

  const enr = 1;
  alive().forEach(e => {
    e.bob += dt * 7; if (e.imm > 0) e.imm -= dt; if (e.rx > 0) e.rx -= dt; if (e.flash > 0) e.flash -= dt; if (e.lunge > 0) e.lunge -= dt;
    if (e.kb.x || e.kb.y) { e.x += e.kb.x * dt * 6; e.y += e.kb.y * dt * 6; e.kb.x *= .82; e.kb.y *= .82; if (Math.abs(e.kb.x) + Math.abs(e.kb.y) < 2) e.kb.x = e.kb.y = 0; }
    if (e.burnT > 0) { e.burnT -= dt; if ((e.burnK = (e.burnK || 0) - dt) <= 0) { e.burnK = .5; hit(e, ATK() * R.burn * .5 * (S.el.fire || 1) * Math.max(1, S.en.fire || 1), {noCrit:1}); } }
    if (e.hp <= 0) return;
    if (e.frozen > 0) { e.frozen -= dt; return; }
    if (e.stun > 0) { e.stun -= dt; return; }
    const wp = wetOf(e), onIce = !!(wp && wp.on);
    const dx = h.x - e.x, dy = h.y - e.y, d = Math.hypot(dx, dy) || 1;
    const want = e.ranged ? 300 : e.boss ? 185 : 34 + e.r;
    if (d > want) { const sp = e.sp * (onIce || (!e.boss && S.zones.some(z => z.slow && inR(e, z.x, z.y, z.r))) ? .35 : 1) * dt; e.x += dx / d * sp; e.y += dy / d * sp; }
    else if (e.ranged && d < want - 130 && !(e.x < 260 || e.y < 260 || e.x > WW - 260 || e.y > WH - 260)) { e.x -= dx / d * e.sp * dt; e.y -= dy / d * e.sp * dt; }
    if (e.ranged) { if ((e.atkT -= dt) <= 0 && d < 520) { e.atkT = 2; S.fx.push({type:'arrowE', x:e.x, y:e.y - 30, tx:h.x, ty:h.y - 30, t:0, life:.4}); dmgNear({x:h.x + rnd(-70, 70), y:h.y + rnd(-50, 50)}, 400, 14 * enr); } }
    else if (e.boss) bossAct(e, dt, d);
    else dmgNear(e, want + 16, e.dps * dt * enr * (onIce ? .6 : 1));
  });
  const list = alive(); list.forEach(e => { e.x = Math.max(110, Math.min(WW - 110, e.x)); e.y = Math.max(130, Math.min(WH - 90, e.y)); });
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
    }
    if (p.t <= 0) p.on = false;
  });

  if (S.state === 'fight') {
    S.party.forEach(p => { if (p.down) return; p.cd -= dt; if (p.cd <= 0 && (p.main ? heroAct(p) : allyAttack(p))) p.cd = p.main ? heroRate() * (S.zerk > 0 ? .55 : 1) / hasteK() : p.rate;
      if (!p.main && p.w && (p.scd -= dt) <= 0 && nearestTo(p, 420)) { p.scd = 12; allySkill(p); } });
    classTick(dt); regen(dt);
    augSkills(dt);
  }
  S.later.forEach(l => l.t -= dt); const due = S.later.filter(l => l.t <= 0); S.later = S.later.filter(l => l.t > 0); due.forEach(l => l.f());

  if (S.shockT > 0) S.shockT -= dt;
  if (S.hold > 0) S.hold -= dt;
  S.haz.forEach(z => { z.t -= dt; if ((z.tick -= dt) <= 0) { z.tick = .25; S.party.forEach(p => { if (!p.down && inWarn(z, p)) dmgOne(p, z.d * .25); }); } }); S.haz = S.haz.filter(z => z.t > 0);
  S.fx.forEach(f => {
    if (f.type === 'warn' && f.t >= f.life - .06 && !f.done) { f.done = 1; warnHit(f); }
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
    if (s.vol || s.hom) {   // 쫓는 화살, 마력 탄막: 저마다 정한 적을 쫓아간다
      if (!s.tg || s.tg.hp <= 0) s.tg = nearestTo(s, 700); if (s.tg && s.age > .22) { const a = Math.atan2(s.tg.y - (s.tg.boss ? 90 : 20) - s.y, s.tg.x - s.x), v = Math.min(980, 420 + s.age * 900), q = Math.min(1, dt * (5 + s.age * 14)); s.vx += (Math.cos(a) * v - s.vx) * q; s.vy += (Math.sin(a) * v - s.vy) * q; } else { s.vx *= 1 - dt * 3; s.vy *= 1 - dt * 3; }
      (s.tr = s.tr || []).push([s.x, s.y]); if (s.tr.length > 14) s.tr.shift(); }
    s.x += s.vx * dt; s.y += s.vy * dt;
    if (s.type === 'hole') {   // 지나가며 때리고 끝에서 터진다. 당기는 효과는 너무 강해 뺐다(사용자 2026-12-21)
      const fin = s.life <= 0; s.tick -= dt;
      if (s.tick <= 0) { s.tick = .2; area(s.x, s.y + 20, 90, s.dmg, {els:s.els, noCrit:1}); }
      if (fin) { boom(s.x, s.y + 10, '#b46bff', s.rr, true); S.shake = Math.max(S.shake, 9); area(s.x, s.y + 20, s.rr, s.xd, {els:s.els, big:1, noCrit:1});
        splitAt(s.x, s.y, s.els, 1.5); within(s.x, s.y + 20, s.rr).slice(0, 3).forEach(e => chainFrom(e, s.els, 1.5));
        if (L('st_return') && !s.back) { flashSlot('st_return'); const a = Math.atan2(h.y - 40 - s.y, h.x - s.x); later(.12, () => S.shots.push({...s, back:1, vx:Math.cos(a) * 330, vy:Math.sin(a) * 330, life:1, tick:0, age:0, xd:s.xd * R.ret * L('st_return') * .5, dmg:s.dmg * R.ret * L('st_return'), hitSet:new Set()})); } }
      return;
    }
    for (const e of S.enemies) {
      if (e.hp <= 0 || s.hitSet.has(e)) continue;
      const rr = e.r + (s.type === 'wave' ? 34 * (s.size || 1) : s.type === 'spear' ? 30 : s.type === 'blade' ? 46 * s.size : 14 + 6 * (s.size || 1) * (s.big ? 1.6 : 1));
      if (Math.hypot(e.x - s.x, e.y - (e.fly ? 30 : e.boss ? 110 : e.r > 40 ? 55 : 20) - s.y) < rr) {
        s.hitSet.add(e); hit(e, s.dmg, {els:s.els, big:s.big}); if (s.hs) { s.hs = 0; addHaste(); }
        if (s.vol) { boom(e.x, e.y - 15, elCol(s.els || [], '#c06bff'), 78, true); area(e.x, e.y, 66, s.dmg * .5, {els:s.els, noCrit:1}); }
        if (s.sk && L('sk_burst')) { boom(e.x, e.y - 15, '#d08cff', 80, true); area(e.x, e.y, 70, ATK() * R.sburst * L('sk_burst') * .5, {els:s.els, noCrit:1}); }
        if (s.mk && e.hp > 0) { e.mark = (e.mark || 0) + 1; if (e.mark >= 3) { e.mark = 0; S.fx.push({type:'markx', x:e.x, y:e.y - e.sz * .5, t:0, life:.4, r:e.r + 26}); hit(e, ATK() * 1.4, {els:s.els, big:1, noCrit:1}); } }
        if (s.xb) { boom(e.x, e.y - 15, elCol(s.els || [], '#c58cff'), 95, true); area(e.x, e.y, 85, s.xb, {els:s.els, noCrit:1}); }
        if (s.bomb) { const x = e.x, y = e.y; later(.3, () => { boom(x, y - 15, '#ff9a3d', 105, true); S.shake = Math.max(S.shake, 3); area(x, y, 90, ATK() * WPN.bow.mul * R.bomb * s.bomb, {els:s.els, noCrit:1}); }); }
        if (s.split) { const sd = s.split; s.split = 0; for (let i = 0; i < 6; i++) { S.shots.push({type:'orb', x:s.x, y:s.y, vx:Math.cos(i * 1.047) * 520, vy:Math.sin(i * 1.047) * 520, life:.55, age:0, spd:520, dmg:sd, els:s.els, size:.8, hitSet:new Set([e])}); } }
        if (s.bounce) { const n = alive().filter(o => o !== e && !s.hitSet.has(o) && dist(o, e) < 340).sort((a, b) => dist(a, e) - dist(b, e))[0];
          if (n) { const a = Math.atan2(n.y - 20 - s.y, n.x - s.x); S.shots.push({...s, vx:Math.cos(a) * 820, vy:Math.sin(a) * 820, life:.6, age:0, dmg:s.bd || ATK() * WPN.bow.mul * R.bounce * L('bw_bounce'), split:0, xb:0, bounce:s.bounce - 1, pierce:false, hitSet:new Set(s.hitSet)}); } s.bounce = 0; }
        if (!s.pierce) { s.life = 0; break; }
      }
    }
    if (s.type === 'spear' && !s.lance) { const p = S.props.find(q => q.k === 'obj_puddle' && !q.on && dist(q, s) < q.r); if (p) fieldReact(s, 'frost'); }
  });
  S.shots = S.shots.filter(s => s.life > 0);
  S.fx.forEach(f => f.t += dt); S.fx = S.fx.filter(f => f.t < f.life);
  S.texts.forEach(t => t.t += dt); S.texts = S.texts.filter(t => t.t < (t.lab ? 1.6 : .7)); { const lb = S.texts.filter(t => t.lab).slice(-24), nm = S.texts.filter(t => !t.lab).slice(-110); S.texts = nm.concat(lb); }   // 이름표는 숫자 위에, 숫자가 많아도 안 지워진다
  S.bolts.forEach(b => b.t -= dt); S.bolts = S.bolts.filter(b => b.t > 0);
  S.enemies = S.enemies.filter(e => e.hp > 0);
  S.slotFlash = S.slotFlash.map(v => Math.max(0, v - dt));

  if (S.state === 'fight' && !S.queue.length && !S.enemies.length && S.wave < 15) {
    heal(S.hpMax * .12); S.party.forEach(p => { if (!p.main) { p.hp = Math.min(p.hpMax, p.hp + p.hpMax * .3); } });
    if (TR() && PL().at.includes(S.wave)) openPick();
    else if (HANDS && !TR()) { if (!S.ready) { S.ready = 1; S.readyHp = S.hp; toast('보스에게 도전할 수 있습니다', '보스 아이콘을 누르면 보스가 등장합니다'); } waveFoes(S.wave).forEach(([k, c]) => { for (let i = 0; i < c; i++) S.queue.push(k); }); S.queue.sort(() => Math.random() - .5); }
    else startWave();
  }
  if (S.state === 'fight' && S.wave === 15 && S.hp > 0 && (goal().k === 'kill' ? !S.queue.length && !S.enemies.length : goal().k === 'live' && S.bossT >= goal().t)) {
    S.won = true; S.state = 'over'; S.shake = 18; boom(S.hero.x, S.hero.y - 40, '#ffd34d', 420, true); toast(goal().k === 'kill' ? '모두 처치했습니다' : '끝까지 버텼습니다', `${goal().n} 성공`); setTimeout(end, 900);
  }
  if (S.state === 'fight' && (S.hp <= 0 || S.wave === 15 && S.bossT >= goal().t)) lose(S.hp > 0);

  S.cam.x += (h.x - W / 2 - S.cam.x) * Math.min(1, dt * 4.5); S.cam.y += (h.y - H / 2 - 20 - S.cam.y) * Math.min(1, dt * 4.5);
  S.cam.x = Math.max(0, Math.min(WW - W, S.cam.x)); S.cam.y = Math.max(0, Math.min(WH - H, S.cam.y));
  hud();
}
const KEY = {}, DRAG = {on:0, x0:0, y0:0, x:0, y:0};
let MANUAL = false;
function setManual(v) { if (v && TR()) { toast('자동전투로만 겨룹니다', '관리자의 시험에서는 직접 조작할 수 없습니다'); return; } MANUAL = v; $('btnAuto').textContent = v ? '직접 조작' : '자동 전투'; $('btnAuto').classList.toggle('man', v); $('btnAuto').setAttribute('aria-pressed', !v); $('manHelp').classList.toggle('on', v); }
function moveInput() {
  let x = (KEY.ArrowRight || KEY.KeyD ? 1 : 0) - (KEY.ArrowLeft || KEY.KeyA ? 1 : 0), y = (KEY.ArrowDown || KEY.KeyS ? 1 : 0) - (KEY.ArrowUp || KEY.KeyW ? 1 : 0);
  if (DRAG.on) { const dx = DRAG.x - DRAG.x0, dy = DRAG.y - DRAG.y0, d = Math.hypot(dx, dy); if (d > 12) { x = dx / d; y = dy / d; } }
  const d = Math.hypot(x, y); return d ? {x:x / d, y:y / d} : null;
}
function useSkill(i) { if (S.state === 'fight' && !CLASS[S.weapon].s[i].pas && S.sk[i] <= 0 && S.whirl <= 0) castClass(i); }
const MOVE = ['ArrowRight','ArrowLeft','ArrowUp','ArrowDown','KeyW','KeyA','KeyS','KeyD'];
addEventListener('keydown', e => { if (S.state !== 'fight' || PAUSE) return; if (MOVE.includes(e.code)) { KEY[e.code] = 1; if (!MANUAL) setManual(true); e.preventDefault(); } if (e.code === 'Space' && MANUAL) { useSkill(S.sk[0] <= 0 ? 0 : 1); e.preventDefault(); } if (e.code === 'Digit1' || e.code === 'KeyQ') useSkill(0); if (e.code === 'Digit2' || e.code === 'KeyE') useSkill(1); });
addEventListener('keyup', e => { KEY[e.code] = 0; }); addEventListener('blur', () => { for (const k in KEY) KEY[k] = 0; DRAG.on = 0; });
cv.addEventListener('pointerdown', e => { if (S.state !== 'fight') return; DRAG.on = 1; DRAG.x0 = DRAG.x = e.clientX; DRAG.y0 = DRAG.y = e.clientY; cv.setPointerCapture(e.pointerId); });
cv.addEventListener('pointermove', e => { if (!DRAG.on) return; DRAG.x = e.clientX; DRAG.y = e.clientY; if (!MANUAL && Math.hypot(DRAG.x - DRAG.x0, DRAG.y - DRAG.y0) > 14) setManual(true); });
['pointerup','pointercancel'].forEach(n => cv.addEventListener(n, () => { DRAG.on = 0; }));
$('btnAuto').onclick = () => { setManual(!MANUAL); $('btnAuto').blur(); };
document.querySelectorAll('.skillb').forEach(b => { const i = +b.dataset.s; b.onclick = () => { useSkill(i); b.blur(); };
  b.onmouseenter = () => { const x = CLASS[S.weapon].s[i], t = $('tip'); t.innerHTML = `<b>${x.name}</b><ul><li>${x.q}</li>${x.pas ? '<li>한 번에 <em>+4%</em>, 최대 <em>+40%</em>, 3초 동안 못 맞히면 사라집니다</li>' : `<li>${SKU[x.k]} <em>${Math.round(ATK() * SKD[x.k])}</em> 피해, ${x.cd}초마다</li>`}</ul><small>${x.pas ? '저절로 쌓이는 효과입니다' : `누르거나 ${i + 1}번 키로 바로 씁니다`}</small>`; t.classList.add('on'); }; b.onmouseleave = () => $('tip').classList.remove('on'); });
$('btnClass').onclick = () => { const p = $('info'), c = CLASS[S.weapon]; if (infoI === 9) { showInfo(-1); return; } infoI = 9; $('tip').classList.remove('on'); p.classList.remove('dsc'); p.innerHTML = head(WPN[S.weapon].img, c.name, `${c.role}, 최대 체력 ${c.hp.toLocaleString()}`) + classHTML(S.weapon); p.classList.add('on'); };
/* 동료 얼굴을 누르면 동료가 실제로 쓰는 공격과 스킬을 보여 준다(사용자 2026-12-21). 수치는 allyAttack, allySkill과 같은 값 */
const ALLY = {
  sword:{name:'전사', role:'적에게 달려가 베는 동료', atk:'베기', q:'적에게 달려가 둘러 벱니다. 받는 피해 30% 감소', sk:'회오리 베기', skq:'한 바퀴 돌며 주위의 적을 모두 벱니다', skk:'cs_whirl', skn:p => [['피해', p.dmg * 2]]},
  bow:{name:'궁수', role:'멀리서 쏘는 동료', atk:'조준 사격', q:'가장 가까운 적에게 화살을 쏩니다', sk:'후퇴 사격', skq:'적을 꿰뚫는 화살 5발을 부채꼴로 쏩니다', skk:'cs_roll', skn:p => [['발당 피해', p.dmg * 1.3]]},
  staff:{name:'마법사', role:'넓게 터뜨리는 동료', atk:'마력 구체', q:'구체가 맞은 자리에서 터져 옆의 적도 맞힙니다', sk:'마력 탄막', skq:'구체 4개가 저마다 다른 적을 쫓아가 터집니다', skk:'cs_volley', skn:p => [['개당 피해', p.dmg * .8]]},
};
function allyHTML(p) {
  const els = ELS().map(e => EN[e]);
  if (!p.w) { const king = L('al_king'), el = EN[TH.weak], k = king ? 'al_king' : 'al_merc', ic = ICON[k].src;
    return ['용병', `${el} 기사, 이번 도전 동안 합류`, row(ic, '기본 공격', el + ' 창', '멀리서 창을 던져 길 위의 적을 모두 꿰뚫습니다', ['피해', p.dmg], ['간격', p.rate + '초'])
      + row(ic, '고유 특성', '보스 약점 공격', `모든 공격이 ${el} 속성입니다`, ['보스 피해', '×1.5'], null)
      + (king ? row(ic, '스킬', el + ' 폭발', `주위의 적 모두를 ${el} 폭발로 휩씁니다`, ['피해', ATK() * R.nova * king], ['재사용', '5초']) : '')]; }
  const c = ALLY[p.w], [l, v] = c.skn(p)[0];
  return [c.name, c.role, row(ICON['at_' + p.w].src, '기본 공격', c.atk, c.q, ['피해', p.dmg], ['간격', p.rate + '초'])
    + row(ICON[c.skk].src, '스킬', c.sk, c.skq, [l, v], ['재사용', '12초'])
    + row(ICON[els.length ? 'el_' + Object.keys(S.el)[0] : 'al_follow'].src, '붙은 속성', els.length ? els.join(', ') : '없음', els.length ? '내가 고른 속성이 이 동료에게도 붙습니다' : '내가 고른 속성이 이 동료에게도 붙습니다', null, null)];
}
$('allies').addEventListener('click', ev => { const b = ev.target.closest('.al'); if (!b) return; const i = +b.dataset.a, p = S.party[i], el = $('info'); if (!p || infoI === 10 + i) { showInfo(-1); return; }
  infoI = 10 + i; $('tip').classList.remove('on'); const [name, role, body] = allyHTML(p);
  el.classList.remove('dsc'); el.innerHTML = head(p.k, name, `${role}, 최대 체력 ${p.hpMax.toLocaleString()}`) + `<div class="ci">${body}</div>`; el.classList.add('on'); });
/* 작전: 유저는 조작 대신 파티가 싸우는 성향과 후퇴할 체력을 정한다(사용자 2026-12-21). 안 맞으면 체력이 찬다 */
const TAC = {boss:{d:'보스와 덩치 큰 적부터 노립니다'}, near:{d:'가까이 온 적부터 노립니다'}, rng:{d:'궁수와 나는 적부터 노립니다'}};
/* 성향: 어떻게 싸울지. near 적과의 거리, dodge 보스 스킬을 피하려고 할 확률. 물러나는 체력은 후퇴(FLEE)에서 따로 정한다(사용자 2026-12-21) */
const STN = {atk:{d:'적에게 붙어서 싸웁니다', near:.75, dodge:.35}, def:{d:'거리를 벌리고, 보스 공격을 더 피합니다', near:1.5, dodge:.45}};
let TACK = 'near', STANCE = 'atk', FLEE = .3;
const WANT = {boss:e => e.boss || e.elite, rng:e => e.ranged || e.fly, near:e => !e.ranged && !e.fly};
function pickFoe(p, r) { if (TACK === 'boss') { const b = nearestTo(p, r, e => e.boss); if (b) return b; } if (TACK === 'near' && STANCE === 'atk' && p.main && r > 1000) return crowd(1200, 160) || nearestTo(p, r); return nearestTo(p, r, WANT[TACK]) || nearestTo(p, r); }
function paintTac() { document.querySelectorAll('#tac [data-t]').forEach(b => b.setAttribute('aria-pressed', b.dataset.t === TACK)); document.querySelectorAll('#tac [data-f]').forEach(b => b.setAttribute('aria-pressed', b.dataset.f === STANCE)); $('tacD').textContent = TAC[TACK].d; $('stnD').textContent = STN[STANCE].d; $('fleeD').textContent = FLEE ? `체력이 ${Math.round(FLEE * 100)}% 남으면 물러납니다` : '끝까지 물러나지 않습니다'; document.querySelectorAll('#tac [data-h]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.h === FLEE)); $('tacS').textContent = `${{boss:'보스 먼저', near:'근거리 먼저', rng:'원거리 먼저'}[TACK]}, ${{atk:'공격적으로', def:'수비적으로'}[STANCE]}, ${FLEE ? `체력 ${Math.round(FLEE * 100)}%에 후퇴` : '후퇴 안 함'}`; }
/* 작전 칸은 접혀 있다가 버튼을 누르면 열린다. 전투 화면을 누르거나 다시 누르면 닫힌다(사용자 2026-12-22) */
function openTac(v) { $('tac').hidden = !v; $('tacB').setAttribute('aria-expanded', v); }
$('tacB').onclick = () => { openTac($('tac').hidden); $('tacB').blur(); };
document.addEventListener('pointerdown', e => { if (!$('tac').hidden && !e.target.closest('#tac, #tacB')) openTac(false); });
document.querySelectorAll('#tac [data-t]').forEach(b => b.onclick = () => { TACK = b.dataset.t; S.party.forEach(p => { p.foe = null; }); if (S.hero) S.hero.retT = 0; paintTac(); b.blur(); });
document.querySelectorAll('#tac [data-h]').forEach(b => b.onclick = () => { FLEE = +b.dataset.h; paintTac(); b.blur(); });
document.querySelectorAll('#tac [data-f]').forEach(b => b.onclick = () => { STANCE = b.dataset.f; if (S.hero) S.hero.retT = 0; paintTac(); b.blur(); });
function regen(dt) {
  S.calm += dt; if (S.calm > 2.5 && S.hp < S.hpMax) heal(S.hpMax * (S.flee ? .1 : .05) * dt);
  S.party.forEach(p => { if (p.main || p.down) return; p.calm = (p.calm || 0) + dt; if (p.calm > 2.5) p.hp = Math.min(p.hpMax, p.hp + p.hpMax * .05 * dt); });
  const q = S.hp / S.hpMax;
  if (!S.flee && !MANUAL && FLEE && q < FLEE && S.fleeCd <= 0) { S.flee = true; S.fleeT = 9; label(S.hero.x, S.hero.y - 110, '물러나 체력을 채웁니다'); }
  if (S.fleeCd > 0) S.fleeCd -= dt;
  if (S.flee && ((S.fleeT -= dt) <= 0 || q > Math.min(.85, FLEE + .35) || MANUAL)) { S.flee = false; S.fleeCd = 6; S.hero.retT = 0; }
}
function fleeMove(dt) {   // 적이 적은 쪽으로 달아난다. 가는 길에 보스 스킬이 있으면 비켜 간다
  const h = S.hero; let x = (WW / 2 - h.x) / 900, y = (WH / 2 - h.y) / 600;
  alive().forEach(e => { const dx = h.x - e.x, dy = h.y - e.y, d = Math.hypot(dx, dy) || 1; if (d < 520) { const w = (e.boss ? 6 : 1) * (1 - d / 520); x += dx / d * w; y += dy / d * w; } });
  { const d = Math.hypot(x, y) || 1; if (danger(h.x + x / d * 90, h.y + y / d * 90, 24)) { for (const w of [.7, -.7, 1.4, -1.4, 2.1, -2.1]) { const a = Math.atan2(y, x) + w; if (!danger(h.x + Math.cos(a) * 90, h.y + Math.sin(a) * 90, 24)) { x = Math.cos(a); y = Math.sin(a); break; } } } }
  const d = Math.hypot(x, y) || 1, sp = 275 * dt; h.x = Math.max(110, Math.min(WW - 110, h.x + x / d * sp)); h.y = Math.max(130, Math.min(WH - 90, h.y + y / d * sp)); h.moving = true; h.face = x < 0 ? -1 : 1;
}
function heroAI(dt) {
  if (S.hold > 0) { S.hero.moving = false; return; }
  if (MANUAL) { const h = S.hero, m = moveInput(); h.moving = !!m; if (m) { h.x = Math.max(60, Math.min(WW - 60, h.x + m.x * 310 * dt)); h.y = Math.max(90, Math.min(WH - 40, h.y + m.y * 310 * dt)); if (Math.abs(m.x) > .2) h.face = m.x < 0 ? -1 : 1; } return; }   // 몹을 피해 돌며 사냥
  { const q = dodgeDir(S.hero); if (q) { const h = S.hero, sp0 = S.hp < S.hpMax * .4 ? 310 : 285; h.x = Math.max(110, Math.min(WW - 110, h.x + q[0] * sp0 * dt)); h.y = Math.max(130, Math.min(WH - 90, h.y + q[1] * sp0 * dt)); h.moving = true; h.retT = 0; if (Math.abs(q[0]) > .2) h.face = q[0] < 0 ? -1 : 1; return; } }
  if (S.flee) { fleeMove(dt); return; }
  const h = S.hero, near = pickFoe(h, 2400);
  if ((h.retT -= dt) <= 0) {
    h.retT = rnd(.8, 1.4);
    if (!near) h.tgt = {x:WW / 2 + rnd(-300, 300), y:WH / 2 + rnd(-200, 200)};
    else {
      const d = dist(h, near), ang = Math.atan2(near.y - h.y, near.x - h.x), side = Math.random() < .5 ? 1 : -1;
      const far = (S.weapon !== 'sword' && !L('bw_blade') && !L('st_blade') || L('sw_wave') ? 1.9 : 1) * STN[STANCE].near;
      if (d < 110 * far) h.tgt = {x:h.x - Math.cos(ang) * 140 + Math.cos(ang + side * 1.57) * 120, y:h.y - Math.sin(ang) * 140 + Math.sin(ang + side * 1.57) * 120};
      else if (d > 200 * far) h.tgt = {x:near.x - Math.cos(ang) * 110 * far, y:near.y - Math.sin(ang) * 110 * far};
      else h.tgt = {x:h.x + Math.cos(ang + side * 1.57) * 140, y:h.y + Math.sin(ang + side * 1.57) * 140};
    }
    h.tgt.x = Math.max(110, Math.min(WW - 110, h.tgt.x)); h.tgt.y = Math.max(130, Math.min(WH - 90, h.tgt.y));
  }
  const dx = h.tgt.x - h.x, dy = h.tgt.y - h.y, d = Math.hypot(dx, dy);
  const sp = 195 * dt;
  if (d > 6) { h.x += dx / d * Math.min(sp, d); h.y += dy / d * Math.min(sp, d); h.moving = true; } else h.moving = false;
  if (Math.abs(dx) > 4 && !(h.act && h.act.t < .4)) h.face = dx < 0 ? -1 : 1;
}

function dmgOne(p, d) { if (p.main) { dmgParty(d); return; } p.calm = 0; p.hp -= d * PL().dmg * (p.kind === 'slash' ? MELEE : 1); if (p.hp <= 0) { p.hp = 0; p.down = 12; label(p.x, p.y - 60, '동료가 쓰러졌습니다'); } }
function dmgNear(a, r, d, all) {   // 가장 가까운 파티원이 맞는다(all: 범위 안 모두)
  let b = null, bd = r; S.party.forEach(p => { if (p.down) return; const q = dist(a, p); if (all) { if (q < r) dmgOne(p, d); } else if (q < bd) { bd = q; b = p; } }); if (b) dmgOne(b, d);
}
const MELEE = .7;   // 근접으로 싸우는 전설(거대한 검, 활대 베기, 마법 검)과 전사 동료는 받는 피해 30% 감소
function dmgParty(d, amb) {
  d *= PL().dmg * (S.wave === 15 ? (isB() ? PL().bdmg : goal().k === 'live' ? stuck() : 1) : 1) * (S.whirl > 0 ? .6 : 1) * (L('bw_blade') || L('st_blade') || (L('sw_giant') && !L('sw_wave')) ? MELEE : 1); if (S.weapon === 'sword') rage(d * .06);
  if (S.shield > 0) { const a = Math.min(S.shield, d); S.shield -= a; d -= a;
    if (S.shield <= 0 && S.gd) { S.gd = 0; S.tm.guard = R.shieldCd; const h = S.hero; S.fx.push({type:'shock', x:h.x, y:h.y, t:0, life:.5, c:'#ffd34d', r:260}); S.shake = Math.max(S.shake, 8);
      alive().forEach(e => { if (dist(e, h) < 260) hit(e, ATK() * R.guard * L('al_guard'), {kb:{x:h.x, y:h.y, f:240}, noCrit:1}); }); } }
  if (!amb) { S.calm = 0; onHurt(); } S.hp -= d;
  if (S.hp <= 0 && L('hp_revive') && !S.revived) { const h = S.hero; S.revived = 1; S.hp = S.hpMax * .5; flashSlot('hp_revive'); label(h.x, h.y - 120, '불굴: 다시 일어납니다'); S.shake = 18; boom(h.x, h.y - 30, '#ff6a80', 300, true); S.fx.push({type:'shock', x:h.x, y:h.y, t:0, life:.6, c:'#ffd0d8', r:380});
    later(.02, () => alive().forEach(e => { if (dist(e, h) < 340 + e.r) hit(e, S.hpMax * R.hRev * L('hp_revive'), {els:ELS(), big:1, noCrit:1, kb:{x:h.x, y:h.y, f:260}}); })); }
}
/* 회복은 모두 여기를 지난다. 어려움에서는 절반만 찬다(사용자 2026-12-21: 전사는 어려움도 무조건 깬다) */
function heal(v) { S.hp = Math.min(S.hpMax, S.hp + v * PL().heal); }
function onHurt() {   // 맞을 때 나가는 증강체: 가시 갑옷, 반격
  const h = S.hero, tm = S.tm;
  if (L('hp_thorn') && S.t >= (tm.hThorn || 0)) { tm.hThorn = S.t + .5; flashSlot('hp_thorn'); S.fx.push({type:'wave0', x:h.x, y:h.y, r:180, c:'#c9d6ea', t:0, life:.25}); for (let i = 0; i < 8; i++) S.fx.push({type:'spike', x:h.x + Math.cos(i * .785) * 110, y:h.y + Math.sin(i * .785) * 70, t:0, life:.32, s:.6, c:'#d5e0f2'}); later(.01, () => area(h.x, h.y, 170, S.hpMax * R.hThorn * L('hp_thorn'), {els:ELS(), noCrit:1})); }
  if (L('sw_counter') && S.t >= (tm.counter || 0) && S.hold <= 0) { tm.counter = S.t + .6; flashSlot('sw_counter'); later(.01, () => spinAt(h, 165, ATK() * R.counter * L('sw_counter'), elCol(ELS(), '#ffffff'))); }
}
/* 보스 패턴: 보스마다 3가지를 차례로 쓴다. 바닥에 위험한 곳을 먼저 보여 주고 때린다(사용자 2026-12-21: 화염, 냉기 보스가 샌드백 같다) */
const FLAT = .7;   // 바닥 원은 납작하게 보이므로 맞는 범위도 같은 타원으로 계산한다
const inWarn = (f, p, m = 0) => { const dx = p.x - f.x, dy = p.y - f.y; if (f.len) { const u = dx * Math.cos(f.a) + dy * Math.sin(f.a), v = Math.abs(-dx * Math.sin(f.a) + dy * Math.cos(f.a)); return u > -m && u < f.len + m && v < f.w + m; } return Math.hypot(dx, dy / FLAT) < f.r + m; };
const warn = o => S.fx.push({type:'warn', t:0, life:1, r:90, ...o});
const haz = (x, y, r, t, d) => S.haz.push({x, y, r, t, d, tick:0, s:Math.random()});
const PAT = {
  forest:{gap:4, list:[
    ['내려찍기', (b, h, k) => { warn({x:b.x, y:b.y + 20, r:330, life:1, d:125 * k, k:'slam'}); for (let i = 0; i < 8; i++) spawnFoe('ember_spirit'); }],
    ['불기둥 길', (b, h, k) => { const a = Math.atan2(h.y - b.y, h.x - b.x), n = S.phase2 ? 5 : 3; for (let i = 0; i < n; i++) warn({x:b.x, y:b.y, a:a + (i - (n - 1) / 2) * .42, len:900, w:52, life:1.05, d:120 * k, k:'fire'}); }],
    ['유성 낙하', (b, h, k) => { for (let i = 0; i < (S.phase2 ? 11 : 8); i++) warn({x:h.x + (i ? rnd(-320, 320) : 0), y:h.y + (i ? rnd(-210, 210) : 0), r:100, life:1 + i * .1, d:95 * k, k:'met'}); }]]},
  snow:{gap:3.6, list:[
    ['고드름', (b, h, k) => { for (let i = 0; i < (S.phase2 ? 13 : 9); i++) warn({x:h.x + (i ? rnd(-330, 330) : 0), y:h.y + (i ? rnd(-220, 220) : 0), r:92, life:1 + i * .07, d:90 * k, k:'icicle'}); if (Math.random() < .5) spawnFoe('fire_golem'); }],
    ['얼음 돌진', (b, h, k) => { const a = Math.atan2(h.y - b.y, h.x - b.x), len = Math.min(820, dist(b, h) + 220); warn({x:b.x, y:b.y, a, len, w:95, life:1, d:150 * k, k:'charge'}); }],
    ['서리 폭발', (b, h, k) => warn({x:b.x, y:b.y + 20, r:400, life:1.35, d:105 * k, k:'frz'})]]},
  swamp:{gap:4.2, list:[
    ['도약', (b, h, k) => { warn({x:h.x, y:h.y, r:200, life:1.1, d:110 * k, k:'leap'}); for (let i = 0; i < 6; i++) spawnFoe('ash_bat'); }],
    ['독 웅덩이', (b, h, k) => { for (let i = 0; i < (S.phase2 ? 7 : 5); i++) warn({x:h.x + (i ? rnd(-300, 300) : 0), y:h.y + (i ? rnd(-200, 200) : 0), r:110, life:1 + i * .06, d:55 * k, k:'pool'}); }],
    ['연속 도약', (b, h, k) => { for (let i = 0; i < 3; i++) later(.75 * i, () => { if (b.hp > 0) warn({x:h.x, y:h.y, r:145, life:.8, d:70 * k, k:'leap'}); }); }]]},
};
function warnHit(f) {   // 예고가 끝나면 터진다
  const b = S.enemies.find(e => e.boss), h = S.hero;
  S.shake = Math.max(S.shake, {slam:14, leap:13, charge:14, frz:13, fire:8}[f.k] || 4);
  if (f.len) { for (let q = 60; q < f.len; q += 110) { const x = f.x + Math.cos(f.a) * q, y = f.y + Math.sin(f.a) * q; boom(x, y - 10, TH.c2, f.w * 1.5, true); if (f.k === 'fire') haz(x, y, 62, 2.6, 26); else S.later.push({t:q / 2400, f:() => S.fx.push({type:'spike', x, y, t:0, life:.45, s:1.1, c:TH.c2})}); } }
  else { boom(f.x, f.y - 10, TH.c2, f.r * 1.15, true); if (f.k === 'slam' || f.k === 'frz') S.fx.push({type:'quake', x:f.x, y:f.y, t:0, life:.7, r:f.r}, {type:'shock', x:f.x, y:f.y, t:0, life:.5, c:TH.c2, r:f.r}); else S.later.push({t:0, f:() => S.fx.push({type:'spike', x:f.x, y:f.y, t:0, life:.4, s:f.k === 'leap' ? .1 : 1.1, c:TH.c2})}); }
  if (b && f.k === 'leap') { b.x = f.x; b.y = f.y - 20; }
  if (b && f.k === 'charge') { b.ch = {x:b.x, y:b.y, x2:f.x + Math.cos(f.a) * (f.len - 90), y2:f.y + Math.sin(f.a) * (f.len - 90), t:0}; }
  if (f.k === 'pool') haz(f.x, f.y, f.r, 5, 24);
  if (f.k === 'frz' && inWarn(f, h)) { S.hold = 1; label(h.x, h.y - 110, '얼어붙었습니다'); }
  S.party.forEach(p => { if (!p.down && inWarn(f, p)) dmgOne(p, f.d + (p.main ? S.hpMax * PL().pct / PL().dmg : 0)); });   // 어려움: 최대 체력의 5%를 더해, 체력이 많아도 아프다
}
/* 자동 전투도 위험한 곳을 피한다(사용자 2026-12-21: 체력이 낮을 때 더 잘 피해야 자동 전투가 짜증 나지 않는다. 너무 사기여도 안 됨)
   피할 확률은 성향에서 시작해, 체력이 60% 아래로 내려가면 점점 올라 20%에서 75%가 된다. 항상 다 피하지는 않는다 */
function dodgeChance() { const b = STN[STANCE].dodge, q = S.hp / S.hpMax, u = Math.max(0, Math.min(1, (.6 - q) / .4)); return b + (.75 - b) * u; }
const danger = (x, y, m) => { const o = {x, y}; let n = 0; for (const f of S.fx) if (f.type === 'warn' && !f.done && inWarn(f, o, m)) n += 1; for (const z of S.haz) if (inWarn(z, o, m)) n += .6; return n; };
function dodgeDir(p) {   // 지금 위험하면, 열여섯 방향 가운데 가장 빨리 안전해지는 쪽으로 움직인다
  let go = false;
  for (const f of S.fx) if (f.type === 'warn' && !f.done && inWarn(f, p, 26)) { const key = p.main ? 'dg' : 'dg' + p.k; if (f[key] === undefined) f[key] = Math.random() < (p.main ? dodgeChance() : .6); if (f[key]) go = true; }
  if (!go) for (const z of S.haz) if (inWarn(z, p, 14)) { go = true; break; }
  if (!go) return null;
  if (p.dgT > S.t && p.dgT - S.t < .13) return p.dgV;   // 0.12초마다 다시 정한다(갈팡질팡하지 않게)
  const boss = S.enemies.find(e => e.boss); let best = null, bs = 1e9;
  for (let i = 0; i < 16; i++) { const a = i * .3927, cx0 = Math.cos(a), sy0 = Math.sin(a);
    for (const d of [60, 120, 190, 270, 360]) { const x = p.x + cx0 * d, y = p.y + sy0 * d; if (x < 110 || x > WW - 110 || y < 130 || y > WH - 90) break;
      const s = d + danger(x, y, 30) * 600 + (boss && Math.hypot(x - boss.x, y - boss.y) < 230 ? 120 : 0) + (p.dgV && p.dgV[0] * cx0 + p.dgV[1] * sy0 > .8 && p.dgT > S.t - .3 ? -40 : 0); if (s < bs) { bs = s; best = [cx0, sy0]; } } }
  p.dgT = S.t + .12; p.dgV = best; return best;
}
function bossAct(b, dt, d) {
  const enr = 1, P = PAT[chapKey];
  if (b.ch) { const c = b.ch; c.t = Math.min(1, c.t + dt / .28); b.x = c.x + (c.x2 - c.x) * c.t; b.y = c.y + (c.y2 - c.y) * c.t; if (c.t >= 1) b.ch = null; }
  if (d < 290) dmgNear(b, 290, b.dps * dt * enr);
  if ((b.atkT -= dt) <= 0) {
    b.lunge = .5; const p = P.list[(b.pi = (b.pi === undefined ? 0 : b.pi + 1)) % P.list.length];
    b.atkT = P.gap * (S.phase2 ? .78 : 1) * PL().gap; $('bossName').textContent = `${TH.boss}: ${p[0]}`; p[1](b, S.hero, enr);
    if (PL().chain && S.phase2) later(.9, () => { if (b.hp <= 0 || S.state !== 'fight') return; const q = P.list[(b.pi = b.pi + 1) % P.list.length]; $('bossName').textContent = `${TH.boss}: ${p[0]}, ${q[0]}`; q[1](b, S.hero, enr); });   // 어려움 2단계: 두 패턴을 이어서
  }
  if (!S.phase2 && b.hp < b.max * PL().p2) {
    S.phase2 = true; toast(TH.p2[0], TH.p2[1]);
  }
}
/* 도감: 지금까지 고른 증강체와 깬 조합을 이 브라우저에 남긴다 */
let SAVE = {seen:{}, win:{}}; try { SAVE = JSON.parse(localStorage.getItem('ia-proto') || '') || SAVE; } catch (e) {}
const recKey = (c, w) => c + '-' + w + (MODE === 'u' ? '-h' : ''), tm1 = t => `${Math.floor(t / 60)}분 ${(t % 60).toFixed(1)}초`;
const winKey = (c, w) => c + '-' + w + (MODE === 'h' ? '-h' : '');   // 난이도마다 따로 기록
if (SAVE.mode && PLAN[SAVE.mode]) MODE = SAVE.mode; if (PLAN[Q.get('mode')]) MODE = Q.get('mode');
function save() { try { localStorage.setItem('ia-proto', JSON.stringify(SAVE)); } catch (e) {} }
const album = () => TR() ? `<span>가장 빠른 기록<b>${(SAVE.rec || {})[recKey(chapKey, WEAPON)] ? tm1(SAVE.rec[recKey(chapKey, WEAPON)]) : '아직 없음'}</b></span>` : `<span>써 본 증강체<b>${Object.keys(SAVE.seen).filter(k => CARDS[k]).length} / ${Object.keys(CARDS).length}</b></span><span>클리어한 조합<b>${Object.keys(SAVE.win).length} / 18</b></span>`;
function end() {
  S.state = 'end'; if (!TR() && !S.won && !S.bg) S.bg = newFarm();
  const n = S.aug.length, max = PL().at.length, cut = Math.round((1 - S.bossLeft) * 100), boss = S.wave === 15;
  $('resT').textContent = S.won ? '승리' : S.got ? '새로운 증강체 획득' : '패배';
  $('resL').textContent = S.won ? `${S.fails + 1}번째 도전에 ${isB() ? `보스를 ${S.bossT.toFixed(0)}초 만에 잡았습니다` : goal().k === 'kill' ? `모든 적을 ${S.bossT.toFixed(0)}초 만에 처치했습니다` : '30초를 버텼습니다'}.` + (n ? ` 증강체 ${n}장으로 막힌 구간을 뚫었습니다.` : '')
    : !boss ? '보스전에 가기 전에 쓰러졌습니다. 처음부터 다시 도전합니다.'
    : `${S.late ? '제한 시간이 끝났습니다. ' : ''}${cutText(cut)}. ` + (S.got ? `증강체 ${nextGrant()}장을 새로 고르고 보스전부터 다시 도전합니다.` : `${S.grant ? `증강체 ${S.grant}장을 새로 고르고 다시 도전합니다. ` : ''}${n >= max ? '' : (isB() ? '보스의 체력을 30% 이상 깎으면' : goal().k === 'kill' ? '적의 30% 이상을 처치하면' : '9초 이상 버티면') + ' 고를 수 있는 증강체가 1장 늘어납니다.'}`);
  $('btnAgain').textContent = S.won || !boss ? '같은 챕터 다시 하기' : S.got ? '증강체 고르고 재도전' : '보스전부터 재도전';
  $('btnNew').hidden = true;
  if (TR()) {   // 관리자의 시험: 승패보다 기록을 보여 준다
    const k = recKey(chapKey, S.weapon), old = (SAVE.rec || {})[k], now = +S.fightT.toFixed(1), best = S.won && (!old || now < old);
    if (best) { SAVE.rec = SAVE.rec || {}; SAVE.rec[k] = now; save(); }
    $('resT').textContent = !S.won ? '시험 실패' : best ? '새로운 기록' : '시험 통과';
    $('resL').textContent = S.won ? `기록은 ${tm1(now)}입니다. ` + (best ? (old ? `이전 기록보다 ${(old - now).toFixed(1)}초 빨라졌습니다.` : '다른 증강체를 골라 기록을 줄여 보세요.') : `가장 빠른 기록은 ${tm1(old)}입니다.`)
      : (boss ? `${S.late ? '제한 시간이 끝났습니다. ' : ''}${cutText(cut)}. ` : `${S.wave}웨이브에서 쓰러졌습니다. `) + '시험은 처음부터 다시 시작하고, 증강체도 새로 고릅니다.' + (old ? ` 가장 빠른 기록은 ${tm1(old)}입니다.` : '');
    $('btnAgain').textContent = '다시 도전하기';
  }
  $('resA').innerHTML = n ? S.aug.map(augCell).join('') : '<p>아직 없음</p>';
  const st = S.stats, ln = (k, v) => `<p class="ln2"><span>${k}</span><b class="num">${v}</b></p>`, rx = Object.values(S.react).reduce((a, v) => a + v, 0);
  $('resList').innerHTML = `<div>${ln('전투 시간', fmt(S.fightT))}${ln('처치한 적', st.kills + '마리')}${ln('속성 반응', rx + '번')}</div><div>${ln('풀숲 불길', st.fieldFire + '번')}${ln('얼린 물웅덩이', st.fieldIce + '번')}${ln('물웅덩이 전기', st.fieldBolt + '번')}</div>`;
  if (S.won && !TR()) { SAVE.win[winKey(chapKey, S.weapon)] = 1; save(); }
  $('resSeen').innerHTML = album();
  $('ovRes').classList.add('on');
}
const fmt = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

/* ---------- HUD ---------- */
function updWaves() {
  let h = '';
  for (let i = 0; i < SEQ().length; i++) h += `<i class="${i < S.step ? 'done' : i === S.step ? 'now' : ''}${i === SEQ().length - 1 ? ' boss' : ''}${TR() && PL().at.includes(i + 1) ? ' pick' : ''}"></i>`;
  $('wrow').innerHTML = h;
  $('wlab').innerHTML = `<b>${S.wave === 15 ? '보스전' : (TR() ? `웨이브 ${Math.max(0, S.step) + 1} / ${SEQ().length - 1}` : '웨이브')}</b>${S.fails ? `, ${S.fails + 1}번째 도전` : ''}`;
}
function renderAllies() {
  const NM = {hero:'전사', ally_archer:'궁수', ally_mage:'마법사'};
  $('allies').innerHTML = S.party.slice(1).map((p, i) => `<button class="cl al" data-a="${i + 1}" aria-label="${NM[p.k] || '용병'} 설명 보기"><span class="pf"><img src="img2d/web/${p.k}.webp" alt=""></span><span class="hb"><span class="hl"><b>${NM[p.k] || '용병'}</b></span><span class="bar"><i></i></span><span class="hl"><small></small></span></span></button>`).join('');
  $('hpName').textContent = CLASS[S.weapon].name; $('hpImg').src = `img2d/web/${WPN[S.weapon].img}.webp`;
  document.querySelectorAll('.skillb').forEach((b, i) => { const x = CLASS[S.weapon].s[i]; b.querySelector('img').src = ICON[x.k].src; b.setAttribute('aria-label', x.name); });
}
function renderSlots() {
  renderAllies();
  let h = '';
  $('slots').classList.toggle('six', PL().at.length > 4);
  for (let i = 0; i < PL().at.length; i++) { const a = S.aug[i]; h += `<button class="cl slot${a ? ' on' : ''}" data-i="${i}" ${a ? `aria-label="${CARDS[a.k].name} 설명 보기"` : 'disabled'}>${a ? `<img src="${ICON[a.k].src}" alt="">` : `<span>${i + 1}</span>`}${a && CARDS[a.k].el && elN(CARDS[a.k].el) > 1 ? `<u style="color:${ELC[CARDS[a.k].el]}">${elN(CARDS[a.k].el)}장</u>` : ''}</button>`; }
  $('slots').innerHTML = h;
}
function flashSlot(k) { const i = S.aug.findIndex(a => a.k === k); if (i >= 0) S.slotFlash[i] = .3; }
function hud() {
  $('hpbar').style.width = Math.max(0, S.hp / S.hpMax * 100) + '%';
  document.querySelectorAll('.skillb').forEach((b, i) => { const x = CLASS[S.weapon].s[i], c = Math.max(0, S.sk[i]), cd = x.cd; b.classList.toggle('pas', !!x.pas); if (x.pas) { b.querySelector('span').textContent = S.hst || ''; b.style.setProperty('--p2', (1 - S.hst / 10) * 360 + 'deg'); b.classList.toggle('rdy', S.hst >= 10); return; } b.querySelector('span').textContent = c > 0 ? Math.ceil(c) : ''; b.style.setProperty('--p2', Math.min(1, c / cd) * 360 + 'deg'); b.classList.toggle('rdy', c <= 0); });
  $('hpn').textContent = (S.flee ? '후퇴 중, ' : '') + `${Math.max(0, Math.round(S.hp)).toLocaleString()} / ${S.hpMax.toLocaleString()}`;
  // 고유 특성 막대: 세 캐릭터 모두 차오르는 동안 노랑, 발동하면 주황(사용자 2026-12-21)
  const wp = S.weapon, on = wp === 'sword' ? S.zerk > 0 : wp === 'staff' ? S.charge > 0 : S.nAtk % 3 === 2;
  const tr = wp === 'sword' ? (on ? S.zerk / 6 : S.rage / 100) : wp === 'staff' ? (on ? S.charge / 4 : Math.max(0, Math.min(1, 1 - Math.min(...S.sk.map((v, k) => Math.max(0, v) / CLASS.staff.s[k].cd))))) : (S.nAtk % 3) / 2;
  $('trb').style.width = tr * 100 + '%'; $('trt').textContent = wp === 'sword' ? (on ? '광폭화' : '광폭화까지') : wp === 'staff' ? (on ? '마나 충전: 공격 2번' : '마나 충전까지') : (on ? '다음은 강한 ' : '강한 ') + (L('bw_blade') ? '베기' : '화살') + (on ? '' : '까지'); $('trb').parentElement.classList.toggle('full', on);
  document.querySelectorAll('#allies .al').forEach((el, i) => { const p = S.party[i + 1]; if (!p) return; el.querySelector('i').style.width = p.hp / p.hpMax * 100 + '%'; el.classList.toggle('down', p.down > 0); el.querySelector('small').textContent = p.down > 0 ? Math.ceil(p.down) + '초 뒤' : Math.round(p.hp).toLocaleString(); });
  $('tlab').textContent = `전투 시간 ${fmt(S.fightT)}`;
  document.querySelectorAll('.slot').forEach((el, i) => el.classList.toggle('glow', S.slotFlash[i] > 0));
  const b = S.enemies.find(e => e.boss);
  if (S.wave === 15) {
    const g = goal(), left = Math.max(0, g.t - S.bossT);
    $('bossbar').style.width = Math.max(0, g.k === 'boss' ? (b ? b.hp / b.max : S.won ? 0 : 1) : g.k === 'kill' ? (S.queue.length + S.enemies.length) / S.total : left / g.t) * 100 + '%';
    $('bosst').textContent = (g.k === 'kill' ? `남은 적 ${S.queue.length + S.enemies.length}, ` : '') + `남은 시간 ${left.toFixed(1)}초`; $('bosst').classList.toggle('hot', left < 5 && g.k !== 'live');
  }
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
/* ---------- 색과 빛 ----------
   이펙트는 밝은 심, 본래 색, 진한 가장자리 세 겹으로 그려 어느 바닥에서도 모양이 보인다 */
const FXA = .62, FXS = .88;   // 이펙트 진하기와 크기(사용자 2026-12-21: 반투명, 조금 작게)
const fgC = document.createElement('canvas'); fgC.width = W; fgC.height = H; const fg = fgC.getContext('2d');
let G = cx;   // 지금 그리는 화면(시작 화면은 자기 캔버스를 쓴다)
const PALS = {'#bfefff':['#f2fcff','#6fd0ff','#1b78cf'], '#a8e4ff':['#f2fcff','#6fd0ff','#1b78cf'], '#ffb347':['#fff4bd','#ff9a2a','#cf3208'], '#ff8a2a':['#fff4bd','#ff9a2a','#cf3208'], '#ff6a1f':['#fff4bd','#ff8a1f','#c02a05'], '#fff36b':['#fffde0','#ffe030','#b87a00'], '#ffffff':['#ffffff','#c4dcff','#4a78d0'], '#ffe9a0':['#fffbe6','#ffd458','#b8740c']};
const mixc = (c, t, k) => { const a = [1, 3, 5].map(i => parseInt(c.substr(i, 2), 16)), b = [1, 3, 5].map(i => parseInt(t.substr(i, 2), 16)); return '#' + a.map((v, i) => Math.round(v + (b[i] - v) * k).toString(16).padStart(2, '0')).join(''); };
const pal = c => PALS[c] || (PALS[c] = [mixc(c, '#ffffff', .75), c, mixc(c, '#1a0b3a', .45)]);
const TX = {};
const rgba = (c, a) => `rgba(${[1, 3, 5].map(i => parseInt(c.substr(i, 2), 16)).join(',')},${a})`;
function tex(id, w, h, f) { if (!TX[id]) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d')); TX[id] = c; } return TX[id]; }
const lightT = c => tex('L' + c, 128, 128, g => { const p = pal(c), q = g.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, rgba(p[0], 1)); q.addColorStop(.25, rgba(p[0], .75)); q.addColorStop(.5, rgba(p[1], .45)); q.addColorStop(1, rgba(p[1], 0)); g.fillStyle = q; g.fillRect(0, 0, 128, 128); });
const puffT = c => tex('P' + c, 96, 96, g => { const q = g.createRadialGradient(40, 36, 2, 48, 48, 47); q.addColorStop(0, mixc(c, '#ffffff', .45)); q.addColorStop(.6, c); q.addColorStop(.86, c); q.addColorStop(1, rgba(c, 0)); g.fillStyle = q; g.fillRect(0, 0, 96, 96); });
const ringT = c => tex('R' + c, 256, 256, g => { const p = pal(c), q = g.createRadialGradient(128, 128, 60, 128, 128, 127); q.addColorStop(0, rgba(p[1], 0)); q.addColorStop(.62, rgba(p[1], .3)); q.addColorStop(.82, rgba(p[1], .85)); q.addColorStop(.9, rgba(p[0], 1)); q.addColorStop(.95, rgba(p[2], .8)); q.addColorStop(1, rgba(p[2], 0)); g.fillStyle = q; g.fillRect(0, 0, 256, 256); });
function im2(t, x, y, rx, ry, a) { if (a <= .01) return; G.globalAlpha = Math.min(1, a); G.drawImage(t, x - rx, y - ry, rx * 2, ry * 2); }
const lite = (x, y, r, c, a = 1) => im2(lightT(c), x, y, r, r, a);
const sr = (s, i) => { const v = Math.sin(s * 127.1 + i * 311.7) * 43758.5453; return v - Math.floor(v); };   // 이펙트마다 정해진 난수
const eo = k => 1 - Math.pow(1 - Math.min(1, Math.max(0, k)), 3);
/* 초승달 모양 궤적: tail에서 head로 갈수록 두꺼워졌다가 날카롭게 끝난다 */
function blade(x, y, r, tail, head, w, c, al, sq = .82) {
  if (Math.abs(head - tail) < .05 || al <= 0) return; const p = pal(c), N = 26;
  G.save(); G.translate(x, y); G.scale(1, sq);
  [[1.12, p[2], .55], [1, p[1], .95], [.62, p[0], 1], [.26, '#ffffff', 1]].forEach(([k, col, a]) => {
    G.globalAlpha = al * a; G.fillStyle = col; G.beginPath();
    for (let i = 0; i <= N; i++) { const u = i / N, q = tail + (head - tail) * u; G.lineTo(Math.cos(q) * r, Math.sin(q) * r); }
    for (let i = N; i >= 0; i--) { const u = i / N, q = tail + (head - tail) * u, ww = w * k * Math.pow(Math.sin(Math.PI * Math.pow(u, 1.7)), .8); G.lineTo(Math.cos(q) * (r - ww), Math.sin(q) * (r - ww)); }
    G.closePath(); G.fill(); });
  G.restore();
}
function streak(x, y, a, l0, l1, w, c, al) { G.globalAlpha = al; G.fillStyle = c; const X = Math.cos(a), Y = Math.sin(a), m = l0 + (l1 - l0) * .7; G.beginPath(); G.moveTo(x + X * l0, y + Y * l0); G.lineTo(x + X * m - Y * w, y + Y * m + X * w); G.lineTo(x + X * l1, y + Y * l1); G.lineTo(x + X * m + Y * w, y + Y * m - X * w); G.closePath(); G.fill(); }
function flame(x, y, h, seed, al = 1) {   // 불꽃 한 줄기
  const t = S.t * 7 + seed * 9, b = Math.sin(t) * h * .12, hh = h * (.85 + .2 * Math.sin(t * 1.3 + seed));
  [['#d8380a', 1], ['#ff8a1f', .74], ['#ffd84a', .46], ['#fff7cf', .22]].forEach(([c, k]) => { const H = hh * k, w = h * .3 * k; G.globalAlpha = al; G.fillStyle = c; G.beginPath(); G.moveTo(x - w, y - w * .5); G.quadraticCurveTo(x - w * 1.1, y - H * .5, x + b * k, y - H); G.quadraticCurveTo(x + w * 1.2, y - H * .45, x + w, y - w * .5); G.quadraticCurveTo(x, y + w * .7, x - w, y - w * .5); G.fill(); });
}
function flash4(x, y, r, c, al, rot = 0) { for (let i = 0; i < 4; i++) { const a = rot + i * 1.571, l = i % 2 ? r * .55 : r; streak(x, y, a, 0, l, r * .1, pal(c)[1], al); streak(x, y, a, 0, l * .75, r * .05, '#ffffff', al); } }
/* 마법진 */
const runeT = (c, k) => tex('M' + k + c, 512, 512, g => { const p = pal(c); g.translate(256, 256); g.lineCap = g.lineJoin = 'round';
  [[p[2], 9, .55], [p[1], 5, 1], [p[0], 2, 1]].forEach(([col, w, a]) => { g.strokeStyle = g.fillStyle = col; g.lineWidth = w; g.globalAlpha = a; const arc = r => { g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke(); };
    if (k === 'o') { arc(244); arc(196); for (let i = 0; i < 18; i++) { const q = i / 18 * 6.2832; g.save(); g.rotate(q); g.translate(220, 0); g.rotate(1.571); g.beginPath(); const m = i % 6; if (m === 0) { g.moveTo(-9, 12); g.lineTo(0, -13); g.lineTo(9, 12); g.moveTo(-5, 3); g.lineTo(5, 3); } else if (m === 1) { g.arc(0, 0, 10, .6, 5.6); } else if (m === 2) { g.moveTo(0, -13); g.lineTo(0, 13); g.moveTo(-9, -5); g.lineTo(9, 5); } else if (m === 3) { g.moveTo(-9, -11); g.lineTo(8, 0); g.lineTo(-9, 11); } else if (m === 4) { g.rect(-8, -8, 16, 16); } else { g.moveTo(-9, 11); g.lineTo(-3, -12); g.lineTo(3, 11); g.lineTo(9, -12); } g.stroke(); g.restore(); } }
    else { arc(182); arc(92); [0, 1].forEach(q => { g.beginPath(); for (let i = 0; i <= 3; i++) { const b = i * 2.0944 + q * 1.0472 - 1.571; g.lineTo(Math.cos(b) * 180, Math.sin(b) * 180); } g.stroke(); }); for (let i = 0; i < 6; i++) { const b = i * 1.0472 - 1.571; g.beginPath(); g.arc(Math.cos(b) * 138, Math.sin(b) * 138, 15, 0, 7); g.stroke(); } g.beginPath(); for (let i = 0; i < 16; i++) { const q = i % 2 ? 22 : 66, b = i * .3927; g.lineTo(Math.cos(b) * q, Math.sin(b) * q); } g.closePath(); g.stroke(); } }); });
function blazeAt(z) {   // 번지는 불길: 바닥의 붉은빛과 흔들리는 불꽃
  const al = Math.min(1, z.t * 1.6, (S.t - z.t0) * 5), n = z.r > 100 ? 14 : 8, sd = Math.round(z.x * 3 + z.y * 7) % 997; G.save(); G.translate(z.x, z.y); G.scale(1, .55); { const g = G.createRadialGradient(0, 0, 4, 0, 0, z.r); g.addColorStop(0, 'rgba(120,34,8,.62)'); g.addColorStop(.6, 'rgba(255,96,20,.5)'); g.addColorStop(1, 'rgba(255,120,30,0)'); G.globalAlpha = al; G.fillStyle = g; G.beginPath(); G.arc(0, 0, z.r, 0, 7); G.fill(); } G.restore();
  for (let i = 0; i < n; i++) { const a = i * 2.4 + sd, d = z.r * .82 * Math.sqrt((i + .5) / n), fl = .75 + .25 * Math.sin(S.t * 11 + i * 2.1 + sd), hh = (26 + 20 * sr(i + sd, 7)) * fl, x = z.x + Math.cos(a) * d, y = z.y + Math.sin(a) * d * .55, w = 11, k = Math.sin(S.t * 7 + i + sd) * 5;
    G.globalAlpha = al * .95; [['#ff5a1f', 1], ['#ffb52e', .66], ['#fff0a0', .34]].forEach(([c, s]) => { G.fillStyle = c; G.beginPath(); G.moveTo(x - w * s, y); G.quadraticCurveTo(x - w * s, y - hh * s * .55, x + k * s, y - hh * s); G.quadraticCurveTo(x + w * s, y - hh * s * .55, x + w * s, y); G.quadraticCurveTo(x, y + 5 * s, x - w * s, y); G.fill(); }); }
  G.globalAlpha = 1; }
function circleAt(x, y, r, c, al, age) { const q = r * (.35 + .65 * eo(age * 3.5)); G.save(); G.translate(x, y); G.scale(1, .55); im2(lightT(c), 0, 0, q * 1.15, q * 1.15, al * .4);
  G.save(); G.rotate(S.t * .7); im2(runeT(c, 'o'), 0, 0, q, q, al); G.restore(); G.rotate(-S.t * 1.1); im2(runeT(c, 'i'), 0, 0, q, q, al); G.restore();
  for (let i = 0; i < 12; i++) { const u = (S.t * .7 + sr(i, 3)) % 1, a = sr(i, 1) * 6.283, d = q * Math.sqrt(sr(i, 2)); streak(x + Math.cos(a) * d, y + Math.sin(a) * d * .55 - u * 90, -1.571, 0, 22, 2.4, pal(c)[0], al * Math.sin(u * 3.14)); } }

/* ---------- 이펙트 하나하나 ---------- */
const FXD = {
  slash(f, k) { const d = f.dir || 1, w = Math.min(2.4, f.w || 1), hd = f.a + d * (-1.5 + 3 * eo(k * 2.4)), tl = f.a + d * (-1.5 + 3 * eo((k - .28) * 1.7)), al = 1 - Math.pow(k, 3);
    blade(f.x, f.y, f.r * (.92 + k * .1), tl, hd, f.r * .3 * Math.min(1.5, w), f.c, al); if (f.w > 1.1) blade(f.x, f.y, f.r * .66, tl + d * .1, hd - d * .2, f.r * .12, f.c, al * .7);
    if (k < .75) { const X = f.x + Math.cos(hd) * f.r * .9, Y = f.y + Math.sin(hd) * f.r * .74; lite(X, Y, 26 * w, f.c, (1 - k) * .9); for (let i = 0; i < 5; i++) streak(X, Y, hd + d * 1.4 + (sr(f.s, i) - .5) * 1.6, 8 + k * 30, 24 + k * 70 * sr(f.s, i + 9), 2.2, pal(f.c)[0], 1 - k); } },
  spin(f, k) { const a = S.t * 15, al = Math.sin(Math.min(1, k * 1.15 + .12) * 3.14); [0, 2.094, 4.189].forEach((o, i) => blade(f.x, f.y + 6, f.r * (1 - i * .1), a + o - 2.1, a + o, f.r * .2, f.c, al, .5)); blade(f.x, f.y - 26, f.r * .62, a * 1.2, a * 1.2 + 2.6, f.r * .1, f.c, al * .8, .46);
    for (let i = 0; i < 6; i++) { const q = a * .6 + i * 1.05; im2(puffT('#d9d2c0'), f.x + Math.cos(q) * f.r * (.7 + k * .4), f.y + 22 + Math.sin(q) * f.r * .45, 13 * (1 - k) + 5, 9 * (1 - k) + 3, .4 * (1 - k)); } },
  dash(f, k) { const a = Math.atan2(f.y2 - f.y, f.x2 - f.x), l = Math.hypot(f.x2 - f.x, f.y2 - f.y), p = pal(f.c), s = eo(k * 1.6) * l * .85; G.save(); G.translate(f.x, f.y); G.rotate(a);
    [[34, p[2], .5], [28, p[1], .9], [16, p[0], 1], [6, '#ffffff', 1]].forEach(([w, c, m]) => { const q = w * (1 - k); G.globalAlpha = (1 - k) * m; G.fillStyle = c; G.beginPath(); G.moveTo(s, 0); G.quadraticCurveTo(l * .7, -q * 1.1, l + 16, -q); G.quadraticCurveTo(l + 46, 0, l + 16, q); G.quadraticCurveTo(l * .7, q * 1.1, s, 0); G.fill(); });
    for (let i = 0; i < 9; i++) { const y = (sr(f.s, i) - .5) * 110, x0 = sr(f.s, i + 20) * l * .6; streak(x0 + k * 80, y, 0, 0, 90 + 60 * sr(f.s, i + 40), 2, p[0], (1 - k) * .85); } G.restore();
    const e = eo(k * 1.5); im2(ringT(f.c), f.x2, f.y2 + 26, 90 * e, 48 * e, 1 - k); flash4(f.x2, f.y2, 70 * (1 - k * .6), f.c, 1 - k, .4);
    for (let i = 0; i < 6; i++) im2(puffT('#cbbd9f'), f.x + (f.x2 - f.x) * i / 6 + (sr(f.s, i) - .5) * 26, f.y + (f.y2 - f.y) * i / 6 + 32 - k * 18, 16 + k * 12, 11 + k * 8, .5 * (1 - k)); },
  boom(f, k) { const p = pal(f.c), r = f.r; if (!f.fill) { const e = eo(k); im2(ringT(f.c), f.x, f.y, r * (.3 + e), r * (.3 + e), 1 - k); for (let i = 0; i < 6; i++) streak(f.x, f.y, i * 1.047 + f.s * 6, r * .5 * e, r * (.4 + e * .8), 2.6, p[0], 1 - k); return; }
    const e = eo(k * 1.2); im2(ringT(f.c), f.x, f.y + 14, r * 1.15 * e, r * .63 * e, (1 - k) * .95);
    for (let i = 0; i < 11; i++) { const a = i / 11 * 6.283 + sr(f.s, i), d = r * e * (.32 + .42 * sr(f.s, i + 20)), q = r * (.36 - .3 * k) * (.7 + .5 * sr(f.s, i + 40)), late = k > .45; im2(puffT(late ? p[2] : p[1]), f.x + Math.cos(a) * d, f.y + Math.sin(a) * d * .7 - k * r * .25, q, q, (1 - k) * (late ? .75 : .95)); }
    lite(f.x, f.y - 6, r * (.75 - k * .5), f.c, 1 - k * 1.3); if (k < .3) lite(f.x, f.y - 6, r * .55, '#ffffff', 1 - k * 3.3);
    for (let i = 0; i < 12; i++) { const a = sr(f.s, i + 60) * 6.283, d = r * e * (.8 + .5 * sr(f.s, i + 80)); streak(f.x, f.y - 6, a, d * .72, d, 3.4 * (1 - k) + .6, i % 3 ? p[0] : p[1], 1 - k); } },
  ring(f, k) { const e = eo(k); im2(ringT(f.c), f.x, f.y, f.r * (.25 + .8 * e), f.r * .55 * (.25 + .8 * e), 1 - k); for (let i = 0; i < 12; i++) { const a = i * .5236 + f.s * 6, d = f.r * (.3 + .65 * e); streak(f.x + Math.cos(a) * d, f.y + Math.sin(a) * d * .55 - k * 46 * sr(f.s, i), -1.571, 0, 26 * (1 - k), 3, pal(f.c)[0], 1 - k); } },
  shock(f, k) { const e = eo(k), r = (f.r || 700) * 1.1 * e; im2(ringT(f.c), f.x, f.y - 14, r, r * .6, (1 - k) * 1.1); im2(ringT(f.c), f.x, f.y - 14, r * .62, r * .37, (1 - k) * .6); for (let i = 0; i < 20; i++) { const a = i * .314 + f.s, d = r * (.55 + .4 * sr(f.s, i)); streak(f.x + Math.cos(a) * d, f.y - 14 + Math.sin(a) * d * .6, Math.atan2(Math.sin(a) * .6, Math.cos(a)), 0, 60 * (1 - k), 3, pal(f.c)[0], 1 - k); } },
  quake(f, k) { const c = f.c || TH.c, e = eo(k * 2), p = pal(c); im2(ringT(c), f.x, f.y, f.r * e, f.r * .45 * e, (1 - k) * .8); G.lineJoin = 'round';
    for (let i = 0; i < 8; i++) { let x = f.x, y = f.y, a = i * .785 + sr(f.s, i) * .5; const L2 = []; for (let j = 0; j < 4; j++) { a += (sr(f.s, i * 7 + j) - .5) * .9; x += Math.cos(a) * f.r * .25 * e; y += Math.sin(a) * f.r * .115 * e; L2.push([x, y]); } [['#2a1a10', 6, .75], [p[1], 2.4, 1]].forEach(([q, w, m]) => { G.globalAlpha = (1 - k) * m; G.strokeStyle = q; G.lineWidth = w; G.beginPath(); G.moveTo(f.x, f.y); L2.forEach(v => G.lineTo(v[0], v[1])); G.stroke(); }); }
    for (let i = 0; i < 9; i++) { const a = sr(f.s, i + 50) * 6.283, d = f.r * .8 * e * sr(f.s, i + 70), h = Math.sin(Math.min(1, k * 1.2) * 3.14) * (30 + 40 * sr(f.s, i + 90)), q = 4 + 5 * sr(f.s, i + 30); G.globalAlpha = 1 - k; G.fillStyle = '#6a5138'; G.save(); G.translate(f.x + Math.cos(a) * d, f.y + Math.sin(a) * d * .45 - h); G.rotate(k * 9 + i); G.fillRect(-q / 2, -q / 2, q, q); G.fillStyle = '#a58a66'; G.fillRect(-q / 2, -q / 2, q, q * .4); G.restore(); } },
  spike(f, k) { const q = eo(k / .3), hh = 88 * f.s2 * q, al = k > .6 ? (1 - k) / .4 : 1, p = pal(f.c); im2(puffT('#c9b795'), f.x, f.y + 6, 44, 17, al * .55);
    [[-26, .62, -.16], [24, .7, .18], [0, 1, .02]].forEach(([o, m, t]) => { const x = f.x + o, y = f.y + 8, H = hh * m, tx = x + H * t; G.globalAlpha = al; G.fillStyle = p[2]; G.beginPath(); G.moveTo(x - 17, y); G.lineTo(tx, y - H); G.lineTo(x + 18, y); G.quadraticCurveTo(x, y + 7, x - 17, y); G.fill(); G.fillStyle = p[1]; G.beginPath(); G.moveTo(x - 17, y); G.lineTo(tx, y - H); G.lineTo(x + 3, y + 4); G.closePath(); G.fill(); G.fillStyle = p[0]; G.beginPath(); G.moveTo(x - 9, y - H * .3); G.lineTo(tx, y - H); G.lineTo(x - 2, y - H * .35); G.closePath(); G.fill(); });
    for (let i = 0; i < 5; i++) { const a = -.5 - 2.1 * sr(f.s, i), d = 70 * eo(k); G.globalAlpha = al; G.fillStyle = p[2]; G.fillRect(f.x + Math.cos(a) * d, f.y + Math.sin(a) * d + k * k * 60, 6, 6); } },
  beam(f, k) { const p = pal(f.c), w = 30 * Math.sin(Math.min(1, k * 1.05 + .22) * 3.14); G.save(); G.translate(f.x, f.y); G.rotate(f.a);
    [[1.5, p[2], .4], [1.1, p[1], .85], [.68, p[0], 1], [.32, '#ffffff', 1]].forEach(([m, c, a]) => { G.globalAlpha = a * (1 - k * .6); G.fillStyle = c; G.beginPath(); G.moveTo(24, 0); for (let i = 0; i <= 20; i++) G.lineTo(34 + f.len * i / 20, -w * m * (1 + .14 * Math.sin(i * 1.7 - S.t * 40)) * Math.min(1, i / 2 + .35)); G.lineTo(60 + f.len, 0); for (let i = 20; i >= 0; i--) G.lineTo(34 + f.len * i / 20, w * m * (1 + .14 * Math.sin(i * 1.9 - S.t * 36)) * Math.min(1, i / 2 + .35)); G.closePath(); G.fill(); });
    for (let i = 0; i < 14; i++) { const x = (sr(f.s, i) * f.len + k * 260) % f.len, y = Math.sin(x * .03 + i) * w * 1.7; streak(x, y, 0, 0, 34, 2.4, p[0], 1 - k); } lite(34, 0, 62 * (1 - k * .5), f.c, 1 - k * .5); lite(f.len + 30, 0, 50, f.c, 1 - k); G.restore(); },
  pop(f, k) { const e = eo(k); for (let i = 0; i < 7; i++) { const a = i * .9 + f.s * 6, d = f.r * (.35 + .7 * e); im2(puffT(i % 2 ? TH.c2 : TH.c), f.x + Math.cos(a) * d, f.y + Math.sin(a) * d * .7 - k * 14, 12 * (1 - k) + 2, 12 * (1 - k) + 2, .9 * (1 - k)); } lite(f.x, f.y, f.r * (1 - k), TH.c2, .8 * (1 - k)); for (let i = 0; i < 4; i++) { const u = sr(f.s, i + 5); G.globalAlpha = 1 - k; G.fillStyle = '#ffffff'; G.beginPath(); G.arc(f.x + (u - .5) * f.r * 1.6, f.y - k * (40 + 40 * u), 2.6 * (1 - k) + .5, 0, 7); G.fill(); } },
  hitx(f, k) { const p = pal(f.c); flash4(f.x, f.y, f.r * (1.15 - k * .5), f.c, 1 - k, f.s * 3); lite(f.x, f.y, f.r * .7 * (1 - k), '#ffffff', 1 - k); for (let i = 0; i < 6; i++) { const a = f.a + (sr(f.s, i) - .5) * 1.7, d = f.r * 1.7 * eo(k) * (.6 + .6 * sr(f.s, i + 9)); streak(f.x, f.y, a, d * .55, d, 2.6 * (1 - k) + .5, i % 2 ? p[1] : p[0], 1 - k); } },
  markx(f, k) { const r = f.r * (1.5 - .5 * eo(k * 2)), al = 1 - k; G.save(); G.translate(f.x, f.y); G.rotate(k * 1.2); [['#8f0f2e', 8], ['#ff4d6a', 5], ['#ffd6dd', 2]].forEach(([c, w]) => { G.globalAlpha = al; G.strokeStyle = c; G.lineWidth = w; for (let i = 0; i < 4; i++) { const a = i * 1.571; G.beginPath(); G.arc(0, 0, r, a + .25, a + 1.32); G.stroke(); G.beginPath(); G.moveTo(Math.cos(a) * r * .65, Math.sin(a) * r * .65); G.lineTo(Math.cos(a) * r * 1.25, Math.sin(a) * r * 1.25); G.stroke(); } }); G.restore(); if (k > .25) flash4(f.x, f.y, f.r * 1.3 * (1 - k), '#ff4d6a', 1 - k, .78); },
  ice(f, k) { const e = eo(k * 2); for (let i = 0; i < 9; i++) { const a = i * .698 + f.s, d = f.r * (.4 + .55 * e), x = f.x + Math.cos(a) * d, y = f.y - 6 + Math.sin(a) * d * .5, H = (18 + 16 * sr(f.s, i)) * e; G.globalAlpha = 1 - k; [['#2f8fd6', 6.5], ['#9fe2ff', 4.6]].forEach(([c, w]) => { G.fillStyle = c; G.beginPath(); G.moveTo(x - w, y); G.lineTo(x + Math.cos(a) * 8, y - H); G.lineTo(x + w, y); G.lineTo(x, y + 4); G.closePath(); G.fill(); }); G.fillStyle = '#ffffff'; G.beginPath(); G.moveTo(x - 2, y - 2); G.lineTo(x + Math.cos(a) * 8, y - H); G.lineTo(x, y - 2); G.fill(); } im2(ringT('#bfefff'), f.x, f.y, f.r * e, f.r * .5 * e, (1 - k) * .8); },
  meteor(f) { if (f.t >= .4) return; const q = f.t / .4, x = f.x + 260 * (1 - q), y = f.y - 520 * (1 - q); im2(ringT('#ff6a1f'), f.x, f.y, 140 * q, 66 * q, .8); for (let i = 9; i >= 0; i--) im2(puffT(i > 6 ? '#8c2f0c' : i > 3 ? '#ff6a1f' : '#ffb347'), x + i * 13 + (sr(f.s, i) - .5) * 14, y - i * 26, 30 - i * 2.2, 30 - i * 2.2, .9 - i * .07); G.globalAlpha = 1; G.fillStyle = '#5a2a18'; G.beginPath(); G.arc(x, y, 23, 0, 7); G.fill(); G.fillStyle = '#ffb347'; G.beginPath(); G.arc(x - 5, y + 6, 14, 0, 7); G.fill(); lite(x, y + 4, 46, '#ff8a2a', .9); },
  star(f, k) {   // 별의 낙하: 마법진이 펼쳐지고 큰 별이 떨어진다
    const c = f.c, q = Math.min(1, k); circleAt(f.x, f.y, f.r, c, Math.min(1, k * 5), f.t); G.globalAlpha = .16 * q; const g = G.createLinearGradient(0, f.y - 420, 0, f.y); g.addColorStop(0, rgba(pal(c)[1], 0)); g.addColorStop(1, pal(c)[0]); G.fillStyle = g; G.fillRect(f.x - f.r * .55, f.y - 420, f.r * 1.1, 420);
    if (k > .62) { const u = (k - .62) / .38, e = u * u, x = f.x - 190 * (1 - e), y = f.y - 660 * (1 - e) - 26, R0 = f.r * .3; for (let i = 10; i >= 1; i--) im2(puffT(i > 6 ? pal(c)[2] : pal(c)[1]), x - i * 11, y - i * 38, R0 * (1 - i * .08), R0 * (1 - i * .08), .8 - i * .07); G.save(); G.translate(x, y); lite(0, 0, R0 * 2.4, c, 1); G.rotate(S.t * 7); [[1.12, pal(c)[2]], [1, pal(c)[1]], [.7, pal(c)[0]], [.42, '#ffffff']].forEach(([m, col]) => { G.globalAlpha = 1; G.fillStyle = col; G.beginPath(); for (let i = 0; i < 10; i++) { const rr = (i % 2 ? .5 : 1) * R0 * m, a = i * .6283; G.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } G.closePath(); G.fill(); }); G.restore(); } },
};

/* ---------- 캐릭터 관절 ----------
   그림을 몸과 무기 든 팔로 나눠(tools/idle-augment/rig.py) 팔을 돌리고 몸을 기울인다 */
const RIG = {hero:{big:1.09, h:240, w:229, pv:[139, 134], st:'sword'}, ally_archer:{h:230, w:160, pv:[115, 133], pv2:[62, 120], st:'bow'}, ally_mage:{h:230, w:179, pv:[128, 119], tip:[150, 53], st:'staff'},
  merc_ice:{h:240, w:179, pv:[142, 134], st:'spear'}, merc_fire:{h:240, w:179, pv:[142, 134], st:'spear'}, merc_bolt:{h:240, w:179, pv:[142, 134], st:'spear'}};
for (const n in RIG) ['body', 'arm'].concat(RIG[n].pv2 ? ['arm2'] : []).forEach(k => { const im = new Image(); im.src = `img2d/web/rig_${n}_${k}.webp`; IMG[`rig_${n}_${k}`] = im; });
const lerp = (a, b, k) => a + (b - a) * k;
function strike(p, ang, n, big, kind) { p.act = {t:0, n, big, kind, sp:p.main ? 1 + Math.max(0, .5 / heroRate() - 1) * .6 : 1}; p.last = S.t; p.el = Math.max(-.9, Math.min(.9, Math.atan2(Math.sin(ang), Math.abs(Math.cos(ang))))); if (!p.main || kind !== 'cast') p.face = Math.cos(ang) < 0 ? -1 : 1; }
function poseOf(p, st) {
  const o = {rot:0, lean:0, sx:1, sy:1, dx:0, hop:0, up:0, pull:0, aim:0, glow:0}, a = p.act, u = a ? a.t * a.sp : 9, live = S.t - (p.last === undefined ? -9 : p.last) < 1.4 || p.demo, w = live && p.cd < .15 ? 1 - Math.max(0, p.cd) / .15 : 0;
  if (p.main && S.whirl > 0) { const q = S.t * 17; o.sx = Math.cos(q); if (Math.abs(o.sx) < .16) o.sx = .16 * Math.sign(o.sx || 1); o.rot = .95; o.sy = .96; return o; }
  if (st === 'sword' || st === 'swing') { const n = a ? a.n % 3 : 0, next = a ? (a.n + 1) % 3 : 0, S0 = [-1.5, 1.35, -2.1], S1 = [1.25, -1.35, 1.5];   // 내려 베기, 올려 베기, 크게 내려찍기
    if (u < .1) { const q = eo(u / .1); o.rot = lerp(S0[n], S1[n], q); o.lean = lerp(-.14, a.big ? .3 : .2, q); o.dx = 12 * q; o.hop = a.big ? 20 * (1 - q) : 0; o.sy = a.big ? 1.08 - .16 * q : 1; }
    else if (u < .36) { const q = (u - .1) / .26, r = q * q * (3 - 2 * q); o.rot = lerp(S1[n], S0[next] * .3, r); o.lean = lerp(a.big ? .3 : .2, 0, r); o.dx = 12 * (1 - r); o.sy = a.big ? lerp(.92, 1, r) : 1; } else if (live && a) o.rot = S0[next] * .3;
    if (w > 0 && u > .14) { o.rot = lerp(o.rot, S0[next], w); o.lean = lerp(o.lean, -.14, w); if (next === 2) o.hop = 20 * w; } }
  else if (st === 'bow') { o.aim = live ? 1 : 0; if (a && u < .1) o.aim = Math.max(o.aim, .9); o.rot = o.aim * ((p.el || 0) - .17); if (u < .14) { const q = 1 - u / .14; o.dx = -7 * q * (a.big ? 1.8 : 1); o.lean = -.1 * q * (a.big ? 1.8 : 1); } const c = p.main ? heroRate() / hasteK() : p.rate || .75; o.pull = live ? Math.max(0, Math.min(1, 1 - (p.cd - .02) / Math.max(.12, c - .12))) : 0; if (u < .08) o.pull = 0; o.lean -= .05 * o.pull; }
  else if (st === 'staff') { if (u < .11) { const q = eo(u / .11); o.rot = lerp(-.45, .62, q); o.dx = 10 * q; o.up = lerp(16, 0, q); o.lean = lerp(-.1, .16, q); o.glow = 1; if (a.big) o.hop = 12 * (1 - q); } else if (u < .4) { const q = (u - .11) / .29; o.rot = lerp(.62, 0, q); o.dx = 10 * (1 - q); o.lean = .16 * (1 - q); o.glow = 1 - q; }
    if (w > 0 && u > .14) { o.rot = lerp(o.rot, -.45, w); o.up = lerp(o.up, 16, w); o.lean = lerp(o.lean, -.1, w); o.glow = Math.max(o.glow, w); }
    if (a && a.kind === 'cast' && u < .7) { const q = Math.sin(Math.min(1, u / .7) * 3.14); o.rot = -.12 * q; o.up = 34 * q; o.hop = 12 * q; o.lean = 0; o.dx = 0; o.glow = 1.8 * q; o.sy = 1 + .05 * q; } }
  else if (st === 'spear') { if (u < .1) { const q = eo(u / .1); o.rot = lerp(.5, 1.25, q); o.dx = lerp(-10, 20, q); o.lean = lerp(-.12, .24, q); } else if (u < .38) { const q = (u - .1) / .28; o.rot = lerp(1.25, 0, q); o.dx = 20 * (1 - q); o.lean = .24 * (1 - q); } }
  return o;
}
function rig(p, x, y, sz, o = {}) {
  const r = RIG[p.k], B = IMG[`rig_${p.k}_body`], A = IMG[`rig_${p.k}_arm`]; if (!r || !B.naturalWidth || !A.naturalWidth) { spr(p.k, x, y, sz, o); return; }
  const st = p.main && (L('bw_blade') || L('st_blade')) ? 'swing' : r.st, q = poseOf(p, st), s = sz / r.h * (r.big || 1), fl = p.face < 0 ? -1 : 1, mv = p.moving ? Math.sin(p.bob * 1.6) : 0;
  let sx = q.sx, sy = q.sy; if (p.moving) { q.hop += Math.abs(mv) * 5; q.lean += .06 + mv * .03; } else { const b = Math.sin(p.bob * .5) * .014; sy *= 1 + b; sx *= 1 - b; }
  if (p.slide > 0) q.lean += .42 * (p.slideD || 1);
  G.save(); if (o.alpha !== undefined) G.globalAlpha = o.alpha; if (o.filter) G.filter = o.filter;
  G.translate(x + q.dx * fl, y - q.hop); G.scale(fl * s * sx, s * sy); G.transform(1, 0, -q.lean, 1, 0, 0); G.translate(-r.w / 2, -r.h);
  G.drawImage(B, 0, 0);
  const [px, py] = r.pv; G.save(); G.translate(px, py - q.up); G.rotate(q.rot); G.translate(-px, -py); G.drawImage(A, 0, 0);
  if (st === 'bow' || r.st === 'bow') { const mx = 128 - q.pull * 36, my = 134; G.strokeStyle = '#3a2314'; G.lineWidth = 3; G.lineJoin = 'round'; G.beginPath(); G.moveTo(141, 76); G.lineTo(mx, my); G.lineTo(119, 189); G.stroke(); G.strokeStyle = '#efe3cf'; G.lineWidth = 1.4; G.stroke();
    if (q.pull > .08 && st === 'bow') { const c = p.main ? elCol(ELS(), '#e9fbd8') : '#e9f0ff'; G.strokeStyle = '#4a2c16'; G.lineWidth = 4.4; G.beginPath(); G.moveTo(mx - 3, my); G.lineTo(mx + 66, my - 11); G.stroke(); G.fillStyle = c; G.strokeStyle = '#22304f'; G.lineWidth = 2; G.beginPath(); G.moveTo(mx + 84, my - 14); G.lineTo(mx + 62, my - 18); G.lineTo(mx + 65, my - 3); G.closePath(); G.fill(); G.stroke(); if (q.pull > .75) { lite(mx + 76, my - 12, 26 * q.pull, elCol(p.main ? ELS() : [], '#ffe9a0'), .8); G.globalAlpha = 1; } } }
  if (r.tip && p.main && L('st_blade')) {   // 마법 검: 지팡이 끝에서 뻗은 큰 검날(늘 또렷하게 보인다)
    const c = elCol(ELS(), '#b45cff'), P = pal(c), sw = p.act && p.act.t < .36 ? 1 : 0, l = 235 + sw * 45, w = 25 + sw * 5, al = o.alpha === undefined ? 1 : o.alpha;
    G.save(); G.translate(r.tip[0], r.tip[1]); G.rotate(.322); lite(0, -l * .5, l * .62, c, .5 + .1 * Math.sin(S.t * 6));
    const body = (k, m) => { const W0 = w * k; G.beginPath(); G.moveTo(-W0 * .75, -6); G.lineTo(-W0, -l * .72 * m); G.lineTo(0, -l * m); G.lineTo(W0, -l * .72 * m); G.lineTo(W0 * .75, -6); G.closePath(); };
    G.globalAlpha = al; G.lineJoin = 'round'; body(1, 1); G.fillStyle = P[1]; G.fill(); G.lineWidth = 9; G.strokeStyle = '#1c0f38'; G.stroke(); G.lineWidth = 3.5; G.strokeStyle = P[0]; G.stroke();
    G.fillStyle = P[0]; G.beginPath(); G.moveTo(0, -8); G.lineTo(-w * .75, -8); G.lineTo(-w, -l * .72); G.lineTo(0, -l); G.closePath(); G.fill(); G.fillStyle = '#ffffff'; G.beginPath(); G.moveTo(-4, -14); G.lineTo(0, -l * .9); G.lineTo(4, -14); G.closePath(); G.fill();
    G.strokeStyle = '#1c0f38'; G.lineWidth = 3; G.fillStyle = '#ffd458'; G.beginPath(); G.moveTo(-46, -20); G.quadraticCurveTo(0, 8, 46, -20); G.lineTo(38, 0); G.quadraticCurveTo(0, 26, -38, 0); G.closePath(); G.fill(); G.stroke(); G.fillStyle = P[1]; G.beginPath(); G.arc(0, 0, 13, 0, 7); G.fill(); G.stroke(); lite(-3, -4, 9, '#ffffff', 1);
    for (let i = 0; i < 5; i++) { const u = (S.t * .8 + i / 5) % 1; lite(Math.sin(i * 2.4 + S.t * 2) * w * 1.3, -u * l, 9 * (1 - u) + 3, c, 1 - u); } G.restore(); G.globalAlpha = al; }
  else if (r.tip && q.glow > .05) { const c = p.main ? elCol(ELS(), '#d08cff') : '#d08cff', R0 = 58 * q.glow; lite(r.tip[0], r.tip[1], R0, c, .95); flash4(r.tip[0], r.tip[1], R0 * .9, c, Math.min(1, q.glow), S.t * 5); }
  G.restore();
  if (r.pv2) { const A2 = IMG[`rig_${p.k}_arm2`], [ax, ay] = r.pv2; G.globalAlpha = o.alpha === undefined ? 1 : o.alpha; G.save(); const t = q.aim; G.translate(ax + t * (26 - q.pull * 34), ay - t * 4); G.rotate(t * (-1.4 + (p.el || 0) * .6)); G.translate(-ax, -ay); G.drawImage(A2, 0, 0); G.restore(); }
  G.restore();
}

/* ---------- 풀밭 ----------
   테두리 있는 그림 대신, 바닥색에서 이어지는 풀잎을 세 줄로 심고 바람에 흔든다 */
const GRASS = {forest:{soil:'rgba(58,104,30,.6)', a:['#3f7a24','#4d8f2b','#5a9c33'], b:['#8fce4e','#a9dd62','#c3ea7e'], fl:['#fff3c4','#ffd0e2']}, snow:{soil:'rgba(120,158,184,.55)', a:['#6f9db3','#7fafc2','#8dbccc'], b:['#d9f0f6','#ecf9fc','#ffffff'], fl:['#ffffff','#d6f0ff']}, swamp:{soil:'rgba(30,38,20,.65)', a:['#36451f','#435428','#4f6030'], b:['#8c9c48','#a3ae58','#7f9a5c'], fl:['#c9a86a','#9fe0c0']}, burn:{soil:'rgba(36,18,8,.7)', a:['#2c170b','#3a1f0e','#4a2812'], b:['#b5561c','#e0802a','#8a3a12'], fl:['#ffb347','#ff8a2a']}};
const grassT = (key, v, row) => tex(`G${key}${v}${row}`, 300, 130, g => { const c = GRASS[key], n = 34 + (row === 1 ? 10 : 0), w = [105, 128, 96][row];
  const bl = []; for (let i = 0; i < n; i++) { const u = sr(v * 9 + row, i), x = 150 + (u - .5) * 2 * w, e = 1 - Math.pow(Math.abs(u - .5) * 2, 2.2) * .62; bl.push([x, 118 - sr(v, i + 90) * 9, (42 + 46 * sr(v + row, i + 40)) * e, (sr(v, i + 60 + row) - .5) * 52 + (u - .5) * 46, i]); }
  bl.sort((a, b) => a[1] - b[1]).forEach(([x, y, h, t, i]) => { const q = g.createLinearGradient(0, y, 0, y - h); q.addColorStop(0, c.a[i % 3]); q.addColorStop(.45, mixc(c.a[i % 3], c.b[i % 3], .45)); q.addColorStop(1, c.b[(i + row) % 3]); g.fillStyle = q; const W0 = 4.2 + 2.6 * sr(v, i + 7); g.beginPath(); g.moveTo(x - W0, y); g.quadraticCurveTo(x - W0 * .6 + t * .15, y - h * .62, x + t, y - h); g.quadraticCurveTo(x + W0 * 1.2 + t * .25, y - h * .5, x + W0, y); g.closePath(); g.fill(); g.globalAlpha = .3; g.strokeStyle = '#ffffff'; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y - 4); g.quadraticCurveTo(x + t * .2, y - h * .6, x + t * .95, y - h * .93); g.stroke(); g.globalAlpha = 1;
    if (i % 9 === 4) { g.fillStyle = c.fl[(i + row) % 2]; for (let k = 0; k < 5; k++) { g.beginPath(); g.arc(x + t + Math.cos(k * 1.257) * 3.4, y - h + Math.sin(k * 1.257) * 3.4, 2.5, 0, 7); g.fill(); } g.fillStyle = '#e0a93a'; g.beginPath(); g.arc(x + t, y - h, 2, 0, 7); g.fill(); } }); });
const seen = (p, m) => p.x > S.cam.x - m && p.x < S.cam.x + W + m && p.y > S.cam.y - m && p.y < S.cam.y + H + m;
function grassSoil(p) { if (!seen(p, 180)) return; const k = p.on ? 'burn' : chapKey, t = tex('S' + k, 340, 150, g => { g.filter = 'blur(11px)'; g.fillStyle = GRASS[k].soil; [[170, 78, 128, 40], [100, 84, 60, 30], [240, 74, 66, 32], [160, 58, 80, 26]].forEach(e => { g.beginPath(); g.ellipse(...e, 0, 0, 7); g.fill(); }); }); G.globalAlpha = 1; G.drawImage(t, p.x - 170, p.y - 75); if (p.on) { G.save(); G.translate(p.x, p.y); G.scale(1, .45); lite(0, 0, 190, '#ff8a2a', .5 + .1 * Math.sin(S.t * 9)); G.restore(); } G.globalAlpha = 1; }
function grassRow(p, row) { if (!seen(p, 200)) return; const v = Math.floor(p.x) % 3, t = grassT(p.on ? 'burn' : chapKey, v, row), oy = [-24, 2, 28][row]; G.save(); G.globalAlpha = 1; G.translate(p.x, p.y + oy + 12); const sh = Math.sin(S.t * 1.5 + p.x * .012 + row * .7) * .07 + Math.sin(S.t * 3.7 + row + p.y) * .025; G.transform((Math.floor(p.y) % 2 ? -1 : 1), 0, sh, 1, 0, 0); G.drawImage(t, -150, -118); G.restore();
  if (p.on) { const n = [5, 6, 4][row]; for (let i = 0; i < n; i++) { const u = sr(p.x + row, i); flame(p.x + (u - .5) * 200, p.y + oy + 8, (44 + 34 * sr(p.y, i + row)) * Math.min(1, p.t * 1.5), u * 7 + i, .82); } for (let i = 0; i < 4; i++) { const u = (S.t * .6 + sr(p.x, i + row * 5)) % 1; G.globalAlpha = 1 - u; G.fillStyle = '#ffc24a'; G.beginPath(); G.arc(p.x + (sr(i, row) - .5) * 180 + Math.sin(S.t * 3 + i) * 12, p.y - 30 - u * 110, 2.6, 0, 7); G.fill(); } G.globalAlpha = 1; } }
function tornado(x, y, s) {   // 불 회오리: 겹친 불의 띠
  G.save(); G.translate(x, y); G.save(); G.scale(1, .4); lite(0, 0, 70 * s, '#ff8a2a', .7); G.restore();
  for (let i = 0; i < 11; i++) { const u = i / 10, yy = -u * 150 * s, r = (16 + u * 50) * s, ox = Math.sin(S.t * 5 + u * 4) * 11 * u, a = S.t * 13 - u * 5; [0, 3.14].forEach(o => blade(ox, yy, r, a + o - 2.4, a + o, r * .42, i % 3 === 0 ? '#ff6a1f' : '#ffb347', (.92 - u * .25) * .62, .34)); }
  for (let i = 0; i < 6; i++) { const u = (S.t * .9 + i / 6) % 1, a = S.t * 9 + i; G.globalAlpha = 1 - u; G.fillStyle = '#ffd84a'; G.beginPath(); G.arc(Math.cos(a) * (24 + u * 50) * s, -u * 160 * s, 3, 0, 7); G.fill(); } G.restore();
}

function draw() {
  if (FARMING()) { const keep = S; S = keep.bg; S.cine = keep.cine; try { draw(); } finally { S = keep; } return; }
  G = cx;
  cx.save();
  const sh = OPT.shake ? S.shake : 0;
  cx.translate(-Math.round(S.cam.x) + (sh ? rnd(-sh, sh) * .6 : 0), -Math.round(S.cam.y) + (sh ? rnd(-sh, sh) * .6 : 0));
  cx.drawImage(groundOf(chapKey), 0, 0);
  S.props.filter(p => p.k === 'obj_puddle').forEach(drawPond);
  S.props.filter(p => p.k === 'obj_bush').forEach(grassSoil);
  S.haz.forEach(z => { const al = Math.min(1, z.t * 2); cx.save(); cx.globalAlpha = .4 * al; cx.fillStyle = TH.c; cx.beginPath(); cx.ellipse(z.x, z.y, z.r, z.r * FLAT, 0, 0, 7); cx.fill(); cx.globalAlpha = .75 * al; cx.strokeStyle = TH.c2; cx.lineWidth = 3; cx.stroke();
    if (chapKey === 'swamp') for (let i = 0; i < 5; i++) { const u = (S.t * .8 + sr(z.s * 9, i)) % 1; cx.globalAlpha = (1 - u) * al; cx.beginPath(); cx.arc(z.x + (sr(i, z.s * 7) - .5) * z.r * 1.4, z.y - u * 34, 4 + 5 * u, 0, 7); cx.stroke(); }
    cx.restore(); });
  if (S.phase2 && chapKey === 'forest') S.props.filter(p => p.k === 'obj_bush').forEach(p => { cx.save(); cx.globalAlpha = .28 + Math.sin(S.t * 6) * .06; cx.fillStyle = '#ff5a1f'; cx.beginPath(); cx.ellipse(p.x, p.y, 170, 70, 0, 0, 7); cx.fill(); cx.restore(); });
  const h = S.hero;
  const orbs = L('el_storm') ? stormPos() : [];
  G = cx; S.zones.forEach(z => { if (z.t0 === undefined) z.t0 = S.t; if (z.fe) return blazeAt(z); const c = elCol(ELS(), '#b46bff'), al = Math.min(1, z.t * 1.5); cx.save(); circleAt(z.x, z.y, z.r, c, al * .85, S.t - z.t0); cx.restore(); });
  const Ls = [];
  S.props.filter(p => p.k === 'obj_bush').forEach(p => [-24, 2, 28].forEach((o, i) => Ls.push({y:p.y + o + 8, d:() => grassRow(p, i)})));
  S.trail.forEach(t => Ls.push({y:t.y - 1, d:() => spr(h.k, t.x, t.y, h.sz, {alpha:t.t * 1.4, filter:'brightness(1.6) hue-rotate(150deg)', flip:h.face < 0})}));
  S.party.forEach(p => Ls.push({y:p.y, d:() => {
    const sl = p.slide > 0 ? p.slide / p.slideT : 0, X = p.x + (sl ? p.slideX * sl * sl : 0), Y = p.y + (sl ? p.slideY * sl * sl : 0);
    shadow(X, Y, p.sz * .32);
    if (p.main) aura(p);
    rig(p, X, Y, p.sz, {alpha:p.down ? .35 : p.join ? 1 - p.join : 1,
      filter:p.down ? 'grayscale(1)' : p.main && S.cine && S.cine.t < .9 ? `brightness(${1.2 + Math.sin(S.cine.t * 30) * .5})` : p.main && S.zerk > 0 ? 'saturate(1.6) brightness(1.15) sepia(.35) hue-rotate(-28deg)' : undefined});
    { const q = p.main ? S.hp / S.hpMax : p.hp / p.hpMax, bw = p.main ? 74 : 54, yy = p.y + 9; cx.fillStyle = 'rgba(10,14,24,.75)'; cx.fillRect(p.x - bw / 2 - 1, yy - 1, bw + 2, p.main ? 9 : 7); cx.fillStyle = p.main ? '#5be08f' : '#7db4ff'; cx.fillRect(p.x - bw / 2, yy, bw * Math.max(0, q), p.main ? 7 : 5); if (p.main && S.shield > 0) { cx.fillStyle = '#ffd34d'; cx.fillRect(p.x - bw / 2, yy - 5, bw * Math.min(1, S.shield / S.shieldMax), 4); } }
  }}));
  { const y = h.y - h.sz * (RIG[h.k].big || 1) - 14 + Math.sin(S.t * 4) * 3; Ls.push({y:h.y + .1, d:() => { cx.save(); cx.lineJoin = 'round'; cx.beginPath(); cx.moveTo(h.x - 10, y - 9); cx.lineTo(h.x + 10, y - 9); cx.lineTo(h.x, y + 5); cx.closePath(); cx.strokeStyle = '#2a1c00'; cx.lineWidth = 5; cx.stroke(); cx.fillStyle = '#ffd34d'; cx.fill(); cx.restore(); }}); }   // 내 캐릭터 표시
  orbs.forEach(o => Ls.push({y:o.y, d:() => tornado(o.x, o.y, 1)}));
  if (L('st_orbit')) orbitPos().forEach(o => Ls.push({y:o.y, d:() => glow(o.x, o.y - 30, 26, elCol(ELS(), '#c06bff'))}));
  S.enemies.forEach(e => Ls.push({y:e.y, d:() => {
    const by = Math.sin(e.bob) * (e.fly ? 8 : 2), fy = e.fly ? -40 : 0;
    shadow(e.x, e.y, e.r * 1.1);
    let f;
    if (e.frozen > 0) f = 'saturate(.3) brightness(1.4) sepia(.6) hue-rotate(160deg)';
    else if (e.flash > 0) f = 'brightness(2.4)';
    { const lg = e.lunge > 0 ? Math.sin(Math.min(1, e.lunge / (e.boss ? .5 : .2)) * 3.14) : 0, dr = e.x < h.x ? 1 : -1; cx.save(); cx.translate(e.x + dr * lg * (e.boss ? 16 : 10), e.y + by + fy); cx.transform(1 - lg * .05, 0, -dr * lg * .28, 1 + lg * .08 + (e.fly ? 0 : Math.sin(e.bob) * .02), 0, 0); spr(e.k + TH.suf, 0, 0, e.sz, {filter:f, flip:e.x < h.x && !e.boss}); cx.restore(); }
    if (e.frozen > 0) { cx.save(); cx.globalAlpha = .45; cx.fillStyle = '#d6f4ff'; cx.strokeStyle = '#ffffff'; cx.lineWidth = 2; cx.beginPath();
      cx.moveTo(e.x, e.y - e.sz - 6 + fy); cx.lineTo(e.x + e.r + 8, e.y - e.sz * .4 + fy); cx.lineTo(e.x, e.y + 6 + fy); cx.lineTo(e.x - e.r - 8, e.y - e.sz * .4 + fy); cx.closePath(); cx.fill(); cx.stroke(); cx.restore(); }
    if (e.stun > 0) { cx.save(); cx.fillStyle = '#ffe27a'; for (let i = 0; i < 3; i++) { const a = S.t * 5 + i * 2.1; cx.beginPath(); cx.arc(e.x + Math.cos(a) * 16, e.y - e.sz - 4 + fy + Math.sin(a) * 5, 4, 0, 7); cx.fill(); } cx.restore(); }
    if (e.burnT > 0 && !e.boss) { cx.save(); cx.globalAlpha = .55; cx.fillStyle = '#ff7a2a'; for (let i = 0; i < 3; i++) { cx.beginPath(); cx.arc(e.x + Math.sin(S.t * 12 + i * 2) * 8, e.y - e.sz * (.3 + i * .2) + fy, e.r * (.6 - i * .15), 0, 7); cx.fill(); } cx.restore(); }
    if (e.elite || (e.hp < e.max && !e.boss)) { const w = e.elite ? 120 : 34; cx.fillStyle = 'rgba(0,0,0,.5)'; cx.fillRect(e.x - w / 2, e.y + 6, w, 5); cx.fillStyle = '#ff5a5a'; cx.fillRect(e.x - w / 2, e.y + 6, w * Math.max(0, e.hp / e.max), 5); }
  }}));
  Ls.sort((a, b) => a.y - b.y).forEach(o => o.d());

  S.shots.forEach(s => {
    cx.save(); cx.translate(s.x, s.y); cx.rotate(Math.atan2(s.vy, s.vx));
    const els = s.els || [], col = els.includes('frost') ? '#a8e4ff' : els.includes('fire') ? '#ff8a2a' : els.includes('bolt') ? '#fff36b' : '#ffffff';
    if (s.type === 'arrow') { const k = s.size || 1, c = s.st ? STRONG : els.length ? elCol(els, '#ffffff') : k > 1.1 ? '#ffe9a0' : '#ffffff', p = pal(c), l = Math.min(150, 40 + s.age * 500) * Math.sqrt(k); G.save(); streak(-l, 0, 0, 0, l, 7 * Math.sqrt(k), p[2], .35); streak(-l, 0, 0, 0, l, 4.6 * Math.sqrt(k), p[1], .85); streak(-l * .7, 0, 0, 0, l * .7, 2 * Math.sqrt(k), '#ffffff', .95); if (k > 1.8) lite(6, 0, 20 * k, c, .8); G.globalAlpha = 1; G.scale(k, k); G.fillStyle = '#5a3a20'; G.fillRect(-20, -1.6, 26, 3.2); G.fillStyle = p[2]; G.beginPath(); G.moveTo(18, 0); G.lineTo(2, -7); G.lineTo(6, 0); G.lineTo(2, 7); G.fill(); G.fillStyle = p[0]; G.beginPath(); G.moveTo(15, 0); G.lineTo(4, -4.4); G.lineTo(7, 0); G.lineTo(4, 4.4); G.fill(); G.restore(); }
    else if (s.type === 'blade') { cx.rotate(S.t * 26); const k = s.size * 1.5; cx.scale(k, k); cx.shadowColor = els.length ? col : '#bfefff'; cx.shadowBlur = 16; cx.fillStyle = '#eef6ff'; cx.strokeStyle = '#2b3f78'; cx.lineWidth = 2; cx.beginPath(); cx.moveTo(-14, -5); cx.lineTo(26, -5); cx.lineTo(36, 0); cx.lineTo(26, 5); cx.lineTo(-14, 5); cx.closePath(); cx.fill(); cx.stroke(); cx.fillStyle = '#e0a93a'; cx.fillRect(-18, -11, 5, 22); cx.fillRect(-32, -3, 15, 6); cx.globalAlpha = .25; cx.fillStyle = '#cfe8ff'; cx.beginPath(); cx.arc(0, 0, 36, 0, 7); cx.fill(); }
    else if (s.type === 'hole') { cx.rotate(-Math.atan2(s.vy, s.vx)); const r = 46 + Math.sin(S.t * 14) * 4; cx.globalAlpha = .22; cx.fillStyle = '#7a2fd0'; cx.beginPath(); cx.ellipse(0, 25, s.rr, s.rr * .55, 0, 0, 7); cx.fill(); cx.globalAlpha = 1; const g = cx.createRadialGradient(0, 0, 6, 0, 0, r); g.addColorStop(0, '#ffffff'); g.addColorStop(.55, els.length ? col : '#b46bff'); g.addColorStop(.8, els.length ? col : '#d08cff'); g.addColorStop(1, 'rgba(180,100,255,0)'); cx.fillStyle = g; cx.beginPath(); cx.arc(0, 0, r, 0, 7); cx.fill(); cx.strokeStyle = 'rgba(255,255,255,.75)'; cx.lineWidth = 4; cx.beginPath(); cx.arc(0, 0, r * .72, 0, 7); cx.stroke(); }
    else if (s.type === 'orb') { const c = els.length ? elCol(els, '#c58cff') : '#c06bff', k = s.size || 1, p = pal(c), R0 = 13 * k; if (s.tr) { G.save(); G.rotate(-Math.atan2(s.vy, s.vx)); s.tr.forEach((v, i) => im2(lightT(c), v[0] - s.x, v[1] - s.y, R0 * (.3 + i / 14), R0 * (.3 + i / 14), .75 * i / 14)); G.restore(); } else for (let i = 5; i > 0; i--) im2(lightT(c), -i * 11 * k, Math.sin(S.t * 22 + i) * 3 * k, R0 * (1.3 - i * .17), R0 * (1.3 - i * .17), .7 - i * .1);
      lite(0, 0, R0 * 2.1, c, .95); G.globalAlpha = 1; G.fillStyle = p[2]; G.beginPath(); G.arc(0, 0, R0 * .92, 0, 7); G.fill(); G.fillStyle = p[1]; G.beginPath(); G.arc(0, 0, R0 * .78, 0, 7); G.fill(); G.fillStyle = p[0]; G.beginPath(); G.arc(-R0 * .15, -R0 * .2, R0 * .42, 0, 7); G.fill(); [0, 2.09, 4.19].forEach(o => blade(0, 0, R0 * 1.35, S.t * 14 + o, S.t * 14 + o + 1.5, R0 * .3, c, .9, .9)); }
    else if (s.type === 'wave') { const k = s.size || 1, c = els.length ? elCol(els, '#ffffff') : '#bfefff', al = .68 * Math.min(1, s.life * 5); blade(-26 * k, 0, 62 * k, -1.35, 0.02, 24 * k, c, al, 1); G.save(); G.scale(1, -1); blade(-26 * k, 0, 62 * k, -1.35, 0.02, 24 * k, c, al, 1); G.restore(); for (let i = 0; i < 5; i++) streak(-46 * k - (S.t * 300 + i * 37) % (60 * k), (i - 2) * 17 * k, 0, 0, 40 * k, 2, pal(c)[0], .6 * al); }
    else if (s.type === 'spear') { { const z = s.lance ? 1.35 : 1.8; cx.scale(z, z); } cx.shadowColor = s.lance ? s.c : '#8fd8ff'; cx.shadowBlur = 14; cx.fillStyle = s.lance ? '#ffffff' : '#e4f8ff'; cx.strokeStyle = s.lance && s.els[0] !== 'frost' ? (s.els[0] === 'fire' ? '#d9541c' : '#b98a00') : '#3b8fd1'; cx.lineWidth = 2.5; cx.beginPath(); cx.moveTo(32, 0); cx.lineTo(-6, -9); cx.lineTo(-36, 0); cx.lineTo(-6, 9); cx.closePath(); cx.fill(); cx.stroke();
      cx.globalAlpha = .35; cx.fillStyle = '#a8e4ff'; cx.fillRect(-90, -4, 56, 8); }
    cx.restore();
  });
  S.bolts.forEach(b => { cx.save(); cx.lineJoin = 'round'; const L2 = [[b.ax, b.ay]]; for (let i = 1; i < 8; i++) { const t = i / 8; L2.push([b.ax + (b.bx - b.ax) * t + rnd(-15, 15), b.ay + (b.by - b.ay) * t + rnd(-15, 15)]); } L2.push([b.bx, b.by]);
    [['#b87a00', 8, .5], ['#ffe030', 5, 1], ['#ffffff', 2, 1]].forEach(([c, w, a]) => { cx.globalAlpha = a; cx.strokeStyle = c; cx.lineWidth = w; cx.beginPath(); L2.forEach(v => cx.lineTo(v[0], v[1])); [2, 5].forEach(i => { const v = L2[i]; cx.moveTo(v[0], v[1]); cx.lineTo(v[0] + (sr(b.ax, i) - .5) * 60, v[1] + 26); }); cx.stroke(); }); G = cx; lite(b.bx, b.by, 30, '#fff36b', .9); cx.restore(); });
  fg.setTransform(1, 0, 0, 1, 0, 0); fg.clearRect(0, 0, W, H); fg.setTransform(cx.getTransform());
  S.fx.forEach(f => {
    const k = f.t / f.life;
    cx.save();
    if (FXD[f.type]) { if (!f.sd) { f.sd = 1; f.s2 = f.s || 1; f.s = Math.random(); } const z = f.type === 'beam' || f.type === 'dash' ? 1 : FXS; fg.save(); fg.translate(f.x, f.y); fg.scale(z, z); fg.translate(-f.x, -f.y); G = fg; FXD[f.type](f, k); fg.restore(); G = cx; cx.restore(); return; }
    if (f.type === 'clone') { cx.restore(); cx.save(); spr(h.k, f.x, f.y, h.sz * .95, {alpha:.65 * (1 - k * .6), filter:'brightness(.75) saturate(.5) hue-rotate(60deg)', flip:f.face < 0}); }
    if (f.type === 'giant') { const sw = Math.min(1, k * 2.2), a = f.a - 1.4 + sw * 1.6; cx.globalAlpha = .62 * (1 - k); cx.translate(f.x, f.y); cx.rotate(a); cx.shadowColor = f.c; cx.shadowBlur = 24; cx.fillStyle = '#eef6ff'; cx.strokeStyle = '#2b3f78'; cx.lineWidth = 5; const l = f.r * 1.05; cx.beginPath(); cx.moveTo(40, -24); cx.lineTo(l - 40, -24); cx.lineTo(l, 0); cx.lineTo(l - 40, 24); cx.lineTo(40, 24); cx.closePath(); cx.fill(); cx.stroke(); cx.fillStyle = '#e0a93a'; cx.fillRect(30, -44, 14, 88); }
    if (f.type === 'rain') { const q = Math.min(1, k / .6); cx.globalAlpha = k > .6 ? (1 - k) / .4 : 1; cx.strokeStyle = f.c; cx.shadowColor = f.c; cx.shadowBlur = 10; cx.lineWidth = 5; const y = f.y - 420 * (1 - q); cx.beginPath(); cx.moveTo(f.x + 12 * (1 - q), y - 62); cx.lineTo(f.x, y); cx.stroke(); cx.fillStyle = '#fff'; cx.beginPath(); cx.moveTo(f.x, y + 8); cx.lineTo(f.x - 7, y - 10); cx.lineTo(f.x + 7, y - 10); cx.fill(); }
    if (f.type === 'wave0') { cx.globalAlpha = .45 * (1 - k); cx.fillStyle = f.c; cx.beginPath(); cx.ellipse(f.x, f.y, f.r * (.4 + k * .6), f.r * (.4 + k * .6) * .55, 0, 0, 7); cx.fill(); }
    if (f.type === 'shockw') { cx.globalAlpha = .62 * (1 - k); cx.fillStyle = 'rgba(255,243,107,.35)'; cx.beginPath(); cx.ellipse(f.x, f.y, f.r, f.r * .4, 0, 0, 7); cx.fill(); cx.strokeStyle = '#fff9b0'; cx.shadowColor = '#fff36b'; cx.shadowBlur = 14; cx.lineWidth = 3.5; for (let i = 0; i < 7; i++) { const a = i * .9 + S.t * 9; cx.beginPath(); cx.moveTo(f.x, f.y); for (let q = 1; q < 5; q++) cx.lineTo(f.x + Math.cos(a) * f.r * q / 4 + rnd(-14, 14), f.y + Math.sin(a) * f.r * .4 * q / 4 + rnd(-8, 8)); cx.stroke(); } }
    if (f.type === 'shard') { cx.globalAlpha = 1 - k; cx.fillStyle = '#e4f8ff'; cx.strokeStyle = '#6cc4ff'; for (let i = 0; i < 7; i++) { const a = i * .9, d = 70 * k; cx.save(); cx.translate(f.x + Math.cos(a) * d, f.y + Math.sin(a) * d * .6); cx.rotate(a); cx.beginPath(); cx.moveTo(10, 0); cx.lineTo(0, -4); cx.lineTo(-8, 0); cx.lineTo(0, 4); cx.closePath(); cx.fill(); cx.stroke(); cx.restore(); } }
    if (f.type === 'nova') { const r = f.r * (.2 + k * .8);
      cx.globalAlpha = .4 * (1 - k); cx.fillStyle = '#bfefff'; cx.beginPath(); cx.ellipse(f.x, f.y, r, r * .55, 0, 0, 7); cx.fill();
      cx.globalAlpha = .62 * (1 - k); cx.strokeStyle = '#ffffff'; cx.shadowColor = '#8fd8ff'; cx.shadowBlur = 20; cx.lineWidth = 8; cx.stroke();
      for (let i = 0; i < 14; i++) { const a = i * .449, x = f.x + Math.cos(a) * r, y = f.y + Math.sin(a) * r * .55; cx.fillStyle = '#e4f8ff'; cx.beginPath(); cx.moveTo(x, y - 34 * (1 - k)); cx.lineTo(x + 8, y); cx.lineTo(x - 8, y); cx.closePath(); cx.fill(); } }
    if (f.type === 'sky') { cx.globalAlpha = .62 * (1 - k); cx.strokeStyle = '#fff9b0'; cx.shadowColor = '#fff36b'; cx.shadowBlur = 24; cx.lineWidth = 7; cx.beginPath(); let x = f.x + rnd(-30, 30), y = f.y - 560; cx.moveTo(x, y);
      for (let i = 1; i <= 8; i++) { x = f.x + (i === 8 ? 0 : rnd(-26, 26)); y = f.y - 560 + i * 70; cx.lineTo(x, y); } cx.stroke(); cx.fillStyle = '#fff36b'; cx.globalAlpha = .5 * (1 - k); cx.beginPath(); cx.ellipse(f.x, f.y, 90, 36, 0, 0, 7); cx.fill(); }
    if (f.type === 'warn' && !f.done) { const sh = q => { cx.beginPath(); if (f.len) { cx.save(); cx.translate(f.x, f.y); cx.rotate(f.a); cx.rect(0, -f.w, f.len * q, f.w * 2); cx.restore(); } else cx.ellipse(f.x, f.y, f.r * q, f.r * FLAT * q, 0, 0, 7); };
      cx.globalAlpha = .3; cx.fillStyle = '#ff2d4a'; sh(1); cx.fill(); cx.globalAlpha = .45; sh(Math.min(1, k)); cx.fill(); cx.globalAlpha = .95; cx.strokeStyle = '#ff5a70'; cx.lineWidth = 4; sh(1); cx.stroke(); }
    if (f.type === 'arrowE') { cx.strokeStyle = TH.c; cx.lineWidth = 4; const x = f.x + (f.tx - f.x) * k, y = f.y + (f.ty - f.y) * k; cx.beginPath(); cx.moveTo(x, y); cx.lineTo(x - (f.tx - f.x) * .06, y - (f.ty - f.y) * .06); cx.stroke(); }
    cx.restore();
  });
  cx.save(); cx.setTransform(1, 0, 0, 1, 0, 0); cx.globalAlpha = FXA; cx.drawImage(fgC, 0, 0); cx.restore();   // 이펙트 겹을 반투명하게: 몬스터가 항상 비쳐 보인다
  if (S.shield > 0) { cx.save(); const a = Math.min(1, S.shield / S.shieldMax), q = h.sz / 86; cx.globalAlpha = .55 + a * .35; cx.strokeStyle = '#ffd34d'; cx.lineWidth = 2.5; cx.beginPath(); cx.ellipse(h.x, h.y - 38 * q, 46 * q, 56 * q, 0, 0, 7); cx.stroke(); cx.globalAlpha = .1; cx.fillStyle = '#ffe680'; cx.fill(); cx.restore(); }   // 몸에 붙는 얇은 막(사용자: 너무 커서 다른 효과를 가림)
  S.texts.forEach(t => {
    if (!t.lab && !OPT.num) return;
    cx.save(); const life = t.lab ? 1.6 : .7; cx.globalAlpha = 1 - Math.max(0, t.t / life - .6) * 2.5;
    const y = t.y - t.t * (t.lab ? 26 : 50), sc = t.lab ? 1 : t.t < .08 ? 1.6 - t.t * 7 : 1;
    cx.translate(t.x, y); cx.scale(sc, sc); cx.textAlign = 'center'; cx.lineJoin = 'round';
    cx.font = t.rx ? '900 27px Pre' : t.lab ? '800 20px Pre' : `900 ${t.crit ? 34 : t.big ? 28 : 21}px Pre`;
    cx.strokeStyle = 'rgba(40,20,0,.9)'; cx.lineWidth = 5; cx.strokeText(t.v, 0, 0); cx.fillStyle = t.c; cx.fillText(t.v, 0, 0);
    cx.restore();
  });
  cx.restore();
  weather();
  if (S.phase2) { cx.save(); cx.globalAlpha = .1 + Math.sin(S.t * 3) * .03; cx.fillStyle = TH.c; cx.fillRect(0, 0, W, H); cx.restore(); }
  if (S.cine) drawCine();
}
/* 물웅덩이: 사용자가 만든 그림(pond.webp, 2026-12-21)에 부드러운 물가와 움직이는 물결을 얹는다 */
const POND = {forest:['pond', 'rgba(70,52,24,.75)'], snow:['pond_snow', 'rgba(255,255,255,1)'], swamp:['pond_swamp', 'rgba(16,12,10,.9)'], ice:['pond_ice', 'rgba(52,118,180,.8)']};
function pondImg(p, st) {
  p.im = p.im || {}; if (p.im[st]) return p.im[st];
  const [n, sh] = POND[st], im = IMG[n]; if (!im.naturalWidth) return null;
  const c = document.createElement('canvas'), W2 = p.r + 40, H2 = p.r * .4 + 40; c.width = W2 * 2; c.height = H2 * 2; const g = c.getContext('2d'); g.translate(W2, H2); if (Math.sin(p.seed * 9) > 0) g.scale(-1, 1);
  g.shadowColor = sh; g.shadowBlur = 24; g.drawImage(im, -p.r, -p.r * .4, p.r * 2, p.r * .8); g.shadowBlur = 0; g.shadowColor = 'transparent';
  if (st === 'ice') { g.globalCompositeOperation = 'source-atop'; g.strokeStyle = '#ffffff'; g.lineCap = 'round';
    for (let i = 0; i < 9; i++) { let x = Math.cos(i * 2.4 + p.seed) * p.r * .55, y = Math.sin(i * 1.7 + p.seed) * p.r * .22, a = i * 1.3 + p.seed; g.lineWidth = 2.6; g.beginPath(); g.moveTo(x, y); for (let q = 0; q < 4; q++) { a += Math.sin(i * 3 + q * 5) * .8; x += Math.cos(a) * p.r * .14; y += Math.sin(a) * p.r * .06; g.lineTo(x, y); } g.stroke(); } }
  return p.im[st] = c;
}
function drawPond(p) {
  if (p.seed === undefined) p.seed = p.x * .013 + p.y * .007;
  if (p.x + p.r < S.cam.x - 60 || p.x - p.r > S.cam.x + W + 60 || p.y + p.r < S.cam.y - 60 || p.y - p.r > S.cam.y + H + 60) return;
  const im = pondImg(p, p.on ? 'ice' : chapKey); if (!im) return; cx.drawImage(im, p.x - im.width / 2, p.y - im.height / 2);
  if (p.on) return;
  cx.save(); cx.translate(p.x, p.y); cx.strokeStyle = '#ffffff'; cx.lineCap = 'round';
  for (let i = 0; i < 3; i++) { const q = (S.t * .22 + i / 3 + p.seed) % 1, ox = Math.sin(p.seed + i * 2.1) * p.r * .3, oy = Math.cos(p.seed + i * 1.7) * p.r * .1; cx.globalAlpha = .5 * (1 - q) * Math.min(1, q * 6); cx.lineWidth = 2; cx.beginPath(); cx.ellipse(ox, oy, p.r * .34 * q + 4, p.r * .13 * q + 2, 0, 0, 7); cx.stroke(); }
  for (let i = 0; i < 6; i++) { const x = Math.sin(p.seed * 3 + i * 1.9) * p.r * .6 + Math.sin(S.t * .8 + i) * 9, y = Math.cos(p.seed + i * 2.6) * p.r * .22, l = p.r * (.05 + (i % 3) * .025); cx.globalAlpha = .28 + .22 * Math.sin(S.t * 1.7 + i * 1.3); cx.lineWidth = 3; cx.beginPath(); cx.moveTo(x - l, y); cx.quadraticCurveTo(x, y - 4, x + l, y); cx.stroke(); }
  cx.restore();
}
/* 챕터 날씨: 설원은 눈, 늪은 비 (2단계에서 거세짐) */
const FL = Array.from({length:150}, () => ({x:Math.random(), y:Math.random(), s:Math.random()}));
function weather() {
  if (chapKey === 'forest') return;
  const p2 = S.phase2, n = p2 ? 150 : 60, t = S.t; cx.save();
  if (chapKey === 'snow') { cx.fillStyle = '#ffffff'; for (let i = 0; i < n; i++) { const f = FL[i], sp = p2 ? 420 : 60, x = ((f.x * W - t * sp * (.6 + f.s) + Math.sin(t + i) * 12) % W + W) % W, y = (f.y * H + t * (60 + f.s * 60)) % H; cx.globalAlpha = .55 + f.s * .4; cx.beginPath(); cx.arc(x, y, 1.6 + f.s * 3, 0, 7); cx.fill(); } }
  else { cx.strokeStyle = p2 ? '#8dffce' : '#b9d6e6'; cx.lineWidth = 1.6; for (let i = 0; i < n; i++) { const f = FL[i], y = (f.y * H + t * (700 + f.s * 300)) % H, x = ((f.x * W - t * 120) % W + W) % W; cx.globalAlpha = .18 + f.s * .25; cx.beginPath(); cx.moveTo(x, y); cx.lineTo(x - 5, y + 26); cx.stroke(); } }
  cx.restore();
}
function glow(x, y, r, c) { cx.save(); const g = cx.createRadialGradient(x, y, 2, x, y, r); g.addColorStop(0, '#ffffff'); g.addColorStop(.45, c); g.addColorStop(1, c + '00'); cx.fillStyle = g; cx.beginPath(); cx.arc(x, y, r, 0, 7); cx.fill(); cx.restore(); }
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
  cx.font = '800 22px Pre'; cx.fillStyle = col; cx.fillText(`${GNAME[c.g]} ${TNAME[d.t]} 증강체 ${S.aug.length}/${PL().at.length}`, tx, H / 2 - 40);
  cx.font = '900 58px Pre'; cx.strokeStyle = 'rgba(0,0,0,.7)'; cx.lineWidth = 8; cx.strokeText(d.name, tx, H / 2 + 22); cx.fillStyle = '#ffffff'; cx.fillText(d.name, tx, H / 2 + 22);
  cx.font = '600 19px Pre'; cx.fillStyle = '#e6ecfa'; wrap(descOf(c.k), tx, H / 2 + 60, 560, 27);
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

/* ---------- 일시정지(Esc): 이어 하기, 다시 시작, 첫 화면으로, 화면 설정, 조작 방법 ---------- */
let PAUSE = false, ASK = '', BACK = null;
const OPT = {shake:1, num:1, speed:1, auto:0, ...(SAVE.opt || {})}; if (FAST) OPT.speed = FAST;
/* 전투 속도는 OPT.speed 한 곳에만 둔다. 바꾸는 곳은 setSpeed뿐이라 버튼 표시와 실제 속도가 늘 같다. 전투를 다시 시작하거나 새로 고쳐도 이어진다 */
function setSpeed(v) { OPT.speed = v; [1, 2].forEach(n => { $('sp' + n).classList.toggle('on', n === v); $('sp' + n).setAttribute('aria-pressed', n === v); }); if (!FAST) { SAVE.opt = OPT; save(); } }
setSpeed(OPT.speed);
const augCell = a => `<div class="cl"><img src="${ICON[a.k].src}" alt=""><b>${CARDS[a.k].name}</b><span class="gr g-${a.g}">${GNAME[a.g]} ${TNAME[CARDS[a.k].t]}</span></div>`;
function paintPause() {
  $('psInfo').textContent = `${TH.name}, ${CLASS[S.weapon].name}, ${S.wave === 15 ? '보스전' : (TR() ? `웨이브 ${Math.max(0, S.step) + 1} / ${SEQ().length - 1}` : '웨이브')}, 전투 시간 ${fmt(S.fightT)}`;
  $('psRx').innerHTML = Object.values(REACT).map(x => `<li>${reactLine(x)}</li>`).join('');
  $('psAug').classList.toggle('six', PL().at.length > 4); $('psAug').innerHTML = PL().at.map((_, i) => { const a = S.aug[i]; return a ? augCell(a) : `<div class="cl"><i>${i + 1}</i><b>아직 없음</b><small>${atName(i)}</small></div>`; }).join('');
  $('psRe').textContent = ASK === 're' ? '한 번 더 누르면 다시 시작합니다' : '이 챕터 처음부터 다시 하기'; $('psHome').textContent = ASK === 'home' ? '한 번 더 누르면 첫 화면으로 나갑니다' : '첫 화면으로 나가기';
  $('psRe').classList.toggle('ask', ASK === 're'); $('psHome').classList.toggle('ask', ASK === 'home');
  document.querySelectorAll('#ovPause [data-o]').forEach(b => { const on = OPT[b.dataset.o]; b.textContent = on ? '켬' : '끔'; b.setAttribute('aria-pressed', !!on); });
  document.querySelectorAll('#ovPause [data-v]').forEach(b => b.setAttribute('aria-pressed', OPT.speed === +b.dataset.v));
}
function pause(v) {
  if (v === PAUSE || (v && (!['fight', 'pick', 'cine', 'ready'].includes(S.state) || $('ovStart').classList.contains('on')))) return;
  PAUSE = v; ASK = ''; for (const k in KEY) KEY[k] = 0; DRAG.on = 0; $('ovPause').classList.toggle('on', v);
  if (v) { BACK = document.activeElement; paintPause(); $('psGo').focus(); } else { if (BACK && BACK !== document.body && BACK.focus && S.state === 'pick') BACK.focus(); else if (document.activeElement) document.activeElement.blur(); last = performance.now(); }
}
function leave() { pause(false); showInfo(-1); $('ovPick').classList.remove('on'); $('toast').classList.remove('on'); toastT = 0; setManual(false); }
addEventListener('keydown', e => { if (e.code !== 'Escape' || e.repeat) return; e.preventDefault(); pause(!PAUSE); });
document.addEventListener('visibilitychange', () => { if (document.hidden && !AUTO && S.state === 'fight') pause(true); });   // 다른 창을 보고 오면 멈춰 있다
$('btnPause').onclick = () => pause(true); $('psGo').onclick = () => pause(false);
$('psRe').onclick = () => { if (ASK !== 're') { ASK = 're'; paintPause(); return; } leave(); begin(S.weapon); };
$('psHome').onclick = () => { if (ASK !== 'home') { ASK = 'home'; paintPause(); return; } goHome(); };
/* 첫 화면으로 가는 길은 이것 하나다. 전투 상태(회오리, 광폭화, 몸집, 붙은 속성)를 모두 지워 미리 보기에 남지 않게 한다 */
function goHome() { leave(); WEAPON = S.weapon; reset(); DEMO.p = null; DEMO.fx = []; $('bossbox').style.display = 'none'; $('ovRes').classList.remove('on'); paintStart(); $('ovStart').classList.add('on'); $('btnGo').focus(); }
$('ovPause').addEventListener('click', e => { const o = e.target.closest('[data-o]'), v = e.target.closest('[data-v]'); if (o && o.dataset.o === 'auto') { setAuto(!OPT.auto); paintPause(); } else if (o) { OPT[o.dataset.o] = OPT[o.dataset.o] ? 0 : 1; SAVE.opt = OPT; save(); paintPause(); } if (v) { setSpeed(+v.dataset.v); paintPause(); } });
$('ovPause').addEventListener('keydown', e => { if (e.key !== 'Tab') return; const f = [...$('ovPause').querySelectorAll('button')], i = f.indexOf(document.activeElement); e.preventDefault(); f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus(); });

/* ---------- 반복 ---------- */
paintTac(); setChap(CHAP[Q.get('c')] ? Q.get('c') : 'forest'); reset(); paintStart();
let last = performance.now();
function loop(now) {
  const dt = Math.min(.05, (now - last) / 1000); last = now;
  if ($('ovStart').classList.contains('on')) { drawDemo(dt); requestAnimationFrame(loop); return; }
  if (PAUSE) { requestAnimationFrame(loop); return; }
  for (let i = 0; i < OPT.speed; i++) update(dt);
  draw(); paintBoss(); requestAnimationFrame(loop);
}
if (!Q.has('sim')) requestAnimationFrame(loop);
renderSlots(); updWaves(); hud();
function setChap(k) { chapKey = k; TH = CHAP[k]; $('chName').textContent = TH.name; $('chWeak').textContent = '약점 ' + EN[TH.weak]; $('chWeak').className = 'wk ' + {frost:'w-f', fire:'w-r', bolt:'w-b'}[TH.weak]; $('bossName').textContent = TH.boss; }
function begin(w) { WEAPON = w; reset(); FARM.kills = FARM.gold = 0; openTac(false); $('bossName').textContent = TH.boss; $('ovStart').classList.remove('on'); $('ovRes').classList.remove('on'); $('bossbox').style.display = 'none'; renderSlots(); updWaves(); hud(); if (TR()) openPick(); else startWave(); }
/* 증강체 한 장을 적용한다 */
function own(k, g, b) {
  const c = CARDS[k]; S.aug.push({k, g, boost:b}); S.lv[k] = b;
  if (k === 'hp_titan') { const q = S.hp / S.hpMax; S.hpMax = Math.round(S.hpMax * R.hTitanUp); S.hp = S.hpMax * q; }
  if (c.el) { S.el[c.el] = Math.max(S.el[c.el] || 0, b); S.en[c.el] = elN(c.el); }
  if (c.merc) S.party.push({k:MERC[TH.weak], x:S.hero.x + 70, y:S.hero.y - 30, sz:g === 'l' ? 88 : SZ, cd:0, rate:.7, dmg:ATK() * (g === 'l' ? R.king : R.merc) * b, kind:'lance', el:TH.weak, bob:.7, ox:74, oy:-34, join:1, hp:1700, hpMax:1700, down:0, scd:99});
}
/* 보스전은 30초. 시간이 끝나도 진 전투로 처리한다(사용자 2026-12-22 20시: 방치형은 보통 30초) */
const cutText = c => isB() ? `보스의 체력을 ${c}% 깎았습니다` : goal().k === 'kill' ? `적의 ${c}%를 처치했습니다` : `30초 가운데 ${Math.floor(c * .3)}초를 버텼습니다`;
function lose(late) {
  const b = S.enemies.find(e => e.boss);
  S.won = false; S.state = 'over'; S.late = late; S.bossLeft = S.wave !== 15 ? 1 : isB() ? (b ? Math.max(0, b.hp / b.max) : 1) : goal().k === 'kill' ? (S.queue.length + S.enemies.length) / S.total : 1 - S.bossT / goal().t;
  S.got = !TR() && S.wave === 15 && 1 - S.bossLeft >= NEED; S.shake = 14;
  if (late || S.got) toast(late ? '제한 시간이 끝났습니다' : '쓰러졌습니다', S.got ? `증강체 ${nextGrant()}장을 새로 고르고 바로 다시 도전합니다` : cutText(Math.round((1 - S.bossLeft) * 100)));
  setTimeout(S.got ? failPick : end, S.got || late ? 1100 : 500);
}
/* 보스에게 지면 결과 화면 없이 바로 증강체를 고른다(사용자 2026-12-22 20시) */
function failPick() { if (S.state === 'over' && S.got) retry(); }
/* 증강체는 일회용(사용자 2026-12-23): 질 때마다 고를 수 있는 장수만 1장씩 늘고(최대 4장), 어떤 증강체를 쓸지는 처음부터 전부 다시 고른다 */
const nextGrant = () => Math.min(PL().at.length, S.grant + (S.got ? 1 : 0));
function retry() {
  const cut = Math.round((1 - S.bossLeft) * 100), late = S.late, grant = nextGrant(), fails = S.fails + 1;
  const wTot0 = S.wTot0; WEAPON = S.weapon; reset(); bossTxt = ''; S.wTot = S.wTot0 = wTot0 || waveFoes(5).reduce((a, x) => a + x[1], 0); S.fails = fails; S.cut = cut; S.late = late; S.grant = grant; S.step = SEQ().length - 2; S.wave = SEQ()[S.step];
  $('ovRes').classList.remove('on'); $('bossbox').style.display = 'none'; $('bossName').textContent = TH.boss; renderSlots(); updWaves(); hud();
  if (grant) { S.bg = newFarm(); openPick(); } else startWave();
}
/* 시작 화면: 고른 캐릭터가 공격 모션을 되풀이해 보여 준다 */
const DEMO = {p:null, fx:[]};
function drawDemo(dt) {
  const c = $('stHero'), g = c.getContext('2d'), k = WPN[WEAPON].img; if (!DEMO.p || DEMO.p.k !== k) { DEMO.p = {k, main:1, demo:1, face:1, bob:0, cd:.7, na:0}; DEMO.fx = []; }
  const p = DEMO.p; S.t += dt; p.bob += dt * 6; p.cd -= dt; if (p.act) p.act.t += dt * .75;
  if (p.cd <= 0) { p.cd = p.na % 3 === 2 ? 1.5 : .72; p.na++; strike(p, 0, p.na, p.na % 3 === 2); p.act.sp = 1;
    if (WEAPON === 'sword') DEMO.fx.push({type:'slash', dir:[1, -1, 1][p.na % 3], x:262, y:226, a:0, r:p.na % 3 === 2 ? 205 : 170, w:p.na % 3 === 2 ? 1.4 : 1, c:'#bfefff', t:0, life:.36, s:Math.random()});
    else DEMO.fx.push({type:'shot', x:WEAPON === 'bow' ? 330 : 350, y:WEAPON === 'bow' ? 262 : 200, t:0, life:.5}, {type:'ring', x:WEAPON === 'bow' ? 330 : 350, y:WEAPON === 'bow' ? 262 : 200, r:46, c:WEAPON === 'bow' ? '#ffe9a0' : '#c06bff', t:0, life:.3, s:.4}); }
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); g.scale(c.width / 520, c.width / 520); G = g;
  rig(p, 222, 380, 300); DEMO.fx.forEach(f => { f.t += dt; const k = f.t / f.life; if (k >= 1) return; g.save(); if (f.type === 'shot') { const x = f.x + k * 260, c = WEAPON === 'bow' ? '#ffe9a0' : '#c06bff', a = Math.min(1, (1 - k) * 3); if (WEAPON === 'bow') { streak(x - 120, f.y, 0, 0, 120, 7, pal(c)[1], a); streak(x - 90, f.y, 0, 0, 90, 3, '#ffffff', a); } else { for (let i = 6; i > 0; i--) lite(x - i * 13, f.y + Math.sin(S.t * 20 + i) * 4, 30 - i * 3, c, a * .6); lite(x, f.y, 40, c, a); lite(x, f.y, 18, '#ffffff', a); } } else FXD[f.type](f, k); g.restore(); }); DEMO.fx = DEMO.fx.filter(f => f.t < f.life); G = cx;
}
function paintStart() {
  document.querySelectorAll('.chp').forEach(b => { b.setAttribute('aria-pressed', b.dataset.c === chapKey); b.querySelector('small').textContent = TR() ? CHAP[b.dataset.c].tip : `${goalOf(b.dataset.c).n}, ${goalOf(b.dataset.c).t}초`; b.querySelector('.ok').innerHTML = ['sword', 'bow', 'staff'].map(w => { const y = SAVE.win[winKey(b.dataset.c, w)]; return `<i class="${y ? 'y' : ''}" role="img" aria-label="${CLASS[w].name} ${y ? '클리어' : '아직 못 깸'}" title="${CLASS[w].name}: ${y ? '클리어' : '아직 못 깸'}"><s><img src="img2d/web/${WPN[w].img}.webp" alt=""></s></i>`; }).join(''); });   // 깬 캐릭터는 밝게 체크, 못 깬 캐릭터는 흐리게(사용자 2026-12-21)
  document.querySelectorAll('.wpn').forEach(b => { b.setAttribute('aria-pressed', b.dataset.w === WEAPON); b.classList.toggle('win', !!SAVE.win[winKey(chapKey, b.dataset.w)]); });
  const c = CLASS[WEAPON]; $('ovStart').dataset.c = chapKey;
  $('stName').innerHTML = `${WNAME[WEAPON]}<i>캐릭터: ${c.name}</i>`;   // 증강체는 무기를 따른다(사용자 2026-12-22)
  $('stRole').textContent = c.role; $('stWpn').textContent = WNAME[WEAPON]; $('stHp').textContent = c.hp.toLocaleString();
  $('btnGo').textContent = TR() ? '시험 시작하기' : `${TH.name}으로 출발하기`; document.querySelectorAll('.kd').forEach(b => b.setAttribute('aria-pressed', (b.dataset.k === 't') === TR())); $('ovStart').classList.toggle('tr', TR()); $('c1T').textContent = TR() ? '이번 주 보스' : '챕터'; document.querySelectorAll('.md').forEach(b => b.setAttribute('aria-pressed', (b.dataset.m === 'h') === hardM())); $('mdD').textContent = TR() ? hardM() ? '적이 강하고, 증강체를 6번 고릅니다' : '증강체를 4번 고릅니다' : '보스전에서 질 때마다 고를 수 있는 증강체가 1장씩 늘어납니다'; $('kdD').textContent = TR() ? '같은 스펙으로 웨이브 14개와 보스전. 전투 중에 증강체를 골라 기록을 겨룹니다' : '웨이브 1개와 보스전. 지면 증강체를 새로 고르고 보스에게 바로 다시 도전합니다'; $('stSeen').innerHTML = album(); $('stClass').innerHTML = classHTML(WEAPON);
}
document.querySelectorAll('.chp').forEach(b => b.onclick = () => { setChap(b.dataset.c); reset(); paintStart(); });
document.querySelectorAll('.kd').forEach(b => b.onclick = () => { MODE = setMode(hardM(), b.dataset.k === 't'); SAVE.mode = MODE; save(); reset(); renderSlots(); updWaves(); paintStart(); });
document.querySelectorAll('.md').forEach(b => b.onclick = () => { MODE = setMode(b.dataset.m === 'h', TR()); SAVE.mode = MODE; save(); reset(); renderSlots(); updWaves(); paintStart(); });
document.querySelectorAll('.wpn').forEach(b => b.onclick = () => { WEAPON = b.dataset.w; reset(); paintStart(); });
$('btnGo').onclick = () => begin(WEAPON);
$('btnAgain').onclick = () => TR() || S.won || S.wave !== 15 ? begin(WEAPON) : retry();
$('btnBoss').onclick = callBoss;
$('btnNew').onclick = () => begin(WEAPON);
$('btnOther').onclick = goHome;
[1, 2].forEach(n => $('sp' + n).onclick = () => { setSpeed(n); $('sp' + n).blur(); });
if (AUTO) setTimeout(() => begin(WEAPON), 300);
/* 테스트용(?sim): 화면을 그리지 않고 한 전투를 끝까지 계산한다 */
window.__sim = (w, pick, c, max = 5) => { if (c) setChap(c); const log = []; begin(w);
  for (let t = 0; t < (TR() ? 1 : max); t++) { let n = 0; while (S.state !== 'over' && S.state !== 'end' && n++ < 60000) { if (S.state === 'pick') choose(pick === 'best' ? bestIdx() : Math.floor(Math.random() * 3)); else if (S.state === 'cine') { S.cine = null; startWave(); } else update(1 / 30); }
    log.push({n:S.aug.length, a:S.aug.map(a => a.k), won:S.won, wave:S.wave, bossT:+S.bossT.toFixed(0), t:+S.fightT.toFixed(0), left:+S.bossLeft.toFixed(2), got:S.got, hp:+(S.hp / S.hpMax).toFixed(2)});
    if (S.won || S.wave !== 15) break; retry(); }
  return {w, tries:log, g:S.aug.map(a => a.g).join(''), aug:S.aug.map(a => a.k)}; };
window.__S = () => S; window.__cast = castClass; window.__demo = drawDemo; window.__draw = draw;
})();

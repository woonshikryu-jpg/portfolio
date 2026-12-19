import * as THREE from 'three';
const $ = s => document.querySelector(s);
const cvs = $('#gl');
const renderer = new THREE.WebGLRenderer({ canvas: cvs, antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene();
const VIEW = 5.6;
const camera = new THREE.OrthographicCamera(-VIEW, VIEW, VIEW, -VIEW, .1, 100);
camera.position.set(0, 16, 11); camera.lookAt(0, 0, 0);
scene.add(new THREE.HemisphereLight(0xfff4e0, 0x6a5440, 1.35));
const sun = new THREE.DirectionalLight(0xffe6c0, 2.3); sun.position.set(-6, 14, 6); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: 1, far: 50 }); sun.shadow.bias = -.0006; scene.add(sun); scene.add(sun.target);
const rnd = (a, b) => a + Math.random() * (b - a);
const q = n => Math.round(n * 500) + 0;
function jitter(geo, amt) { const p = geo.attributes.position, v = new THREE.Vector3(), seen = new Map(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const k = q(v.x) + ',' + q(v.y) + ',' + q(v.z); if (!seen.has(k)) seen.set(k, [rnd(-amt, amt), rnd(-amt, amt), rnd(-amt, amt)]); const d = seen.get(k); p.setXYZ(i, v.x + d[0], v.y + d[1], v.z + d[2]); } geo.computeVertexNormals(); return geo; }
const flat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, flatShading: true, roughness: .9, ...o });
const world = new THREE.Group(); scene.add(world); const Y0 = 0;

// ground: stone plaza tiles (canvas texture)
function tileTex() {
  const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d');
  g.fillStyle = '#d8b783'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${Math.random() < .5 ? '255,240,210' : '150,110,70'},${Math.random() * .08})`; g.fillRect(Math.random() * 512, Math.random() * 512, 3, 3); }
  g.strokeStyle = 'rgba(140,100,60,.22)'; g.lineWidth = 3;
  const s = 128, h = s * .5;
  for (let y = -1; y < 6; y++) for (let x = -1; x < 6; x++) { const ox = x * s + (y % 2 ? h : 0), oy = y * s * .75; g.beginPath(); for (let k = 0; k < 6; k++) { const a = Math.PI / 3 * k + Math.PI / 6; const px = ox + Math.cos(a) * h * 1.15, py = oy + Math.sin(a) * h * 1.15; k ? g.lineTo(px, py) : g.moveTo(px, py); } g.closePath(); g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(7, 7); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
const groundMat = new THREE.MeshStandardMaterial({ map: tileTex(), roughness: 1 });
const ground = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), groundMat); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; world.add(ground);
const BASE = new THREE.Color(0xffffff), FROST = new THREE.Color(0xcfe6f2), SCORCH = new THREE.Color(0xd9a27a);
// props: ruins, cacti, rocks, dry bushes
function cactus() { const g = new THREE.Group(), m = flat(0x6f9a4e); const b = new THREE.Mesh(new THREE.CylinderGeometry(.18, .22, 1, 7), m); b.position.y = .5; b.castShadow = true; g.add(b); for (const s of [-1, 1]) { const a = new THREE.Mesh(new THREE.CylinderGeometry(.1, .12, .45, 6), m); a.position.set(s * .25, .6 + rnd(0, .2), 0); a.castShadow = true; g.add(a); } return g; }
const props = [];
for (let i = 0; i < 90; i++) {
  const a = rnd(0, 6.28), r = rnd(3.5, 24); let o;
  const k = i % 4;
  if (k === 0) o = cactus();
  else if (k === 1) { o = new THREE.Mesh(jitter(new THREE.DodecahedronGeometry(rnd(.25, .5), 0), .06), flat(0xa89580)); o.position.y = .15; }
  else if (k === 2) { o = new THREE.Mesh(jitter(new THREE.CylinderGeometry(.3, .34, rnd(.6, 1.6), 7), .04), flat(0xc9b08a)); o.position.y = .4; }
  else { o = new THREE.Group(); for (let j = 0; j < 5; j++) { const s = new THREE.Mesh(new THREE.ConeGeometry(.04, rnd(.3, .5), 3), flat(0x8a6a3c)); s.position.set(rnd(-.15, .15), .18, rnd(-.15, .15)); s.rotation.set(rnd(-.6, .6), 0, rnd(-.6, .6)); o.add(s); } }
  o.position.x = Math.cos(a) * r; o.position.z = Math.sin(a) * r; o.traverse(m => m.isMesh && (m.castShadow = true)); world.add(o); props.push(o);
}
// stone border wall on the right (like arena edge)
for (let i = 0; i < 14; i++) { const b = new THREE.Mesh(jitter(new THREE.BoxGeometry(.9, .5, .9), .05), flat(0xb79d78)); b.position.set(21 + (i % 2) * .1, .25, -12 + i * 1.8); b.castShadow = true; b.receiveShadow = true; world.add(b); }
// ---------- party ----------
const skin = flat(0xf2c9a0);
function head(g, y) { const h = new THREE.Mesh(new THREE.IcosahedronGeometry(.19, 1), skin); h.position.y = y; h.castShadow = true; g.add(h); for (const z of [-.06, .06]) { const e = new THREE.Mesh(new THREE.SphereGeometry(.025, 5, 3), new THREE.MeshBasicMaterial({ color: 0x1b1b22 })); e.position.set(.17, y + .02, z); g.add(e); } return h; }
function legs(g, col) { const ls = []; for (const z of [-.08, .08]) { const l = new THREE.Mesh(new THREE.BoxGeometry(.1, .24, .1), flat(col)); l.geometry.translate(0, -.12, 0); l.position.set(0, .26, z); l.castShadow = true; g.add(l); ls.push(l); } return ls; }
function knight() {
  const g = new THREE.Group(); g.userData.legs = legs(g, 0x3b3f4a);
  const b = new THREE.Mesh(new THREE.CylinderGeometry(.2, .25, .42, 7), flat(0x3f74d8, { metalness: .3, roughness: .5 })); b.position.y = .45; b.castShadow = true; g.add(b);
  head(g, .82);
  const helm = new THREE.Mesh(new THREE.SphereGeometry(.22, 7, 4, 0, 6.28, 0, 1.4), flat(0xc9ced8, { metalness: .6, roughness: .35 })); helm.position.y = .86; g.add(helm);
  const plume = new THREE.Mesh(new THREE.ConeGeometry(.05, .22, 4), flat(0xe04a4a)); plume.position.set(-.02, 1.1, 0); g.add(plume);
  const arm = new THREE.Group(); arm.position.set(.05, .58, .25); g.add(arm);
  const sw = new THREE.Mesh(new THREE.BoxGeometry(.05, .7, .1), flat(0xe8ecf2, { metalness: .7, roughness: .25 })); sw.position.y = .32; sw.castShadow = true; arm.add(sw);
  const gd = new THREE.Mesh(new THREE.BoxGeometry(.06, .05, .26), flat(0xd8a93c)); arm.add(gd);
  const sh = new THREE.Mesh(new THREE.CylinderGeometry(.2, .2, .05, 8), flat(0x2a4fa8)); sh.rotation.x = Math.PI / 2; sh.position.set(.1, .5, -.26); g.add(sh);
  g.userData.arm = arm; return g;
}
function mage() {
  const g = new THREE.Group(); g.userData.legs = legs(g, 0x2b2440);
  const b = new THREE.Mesh(new THREE.ConeGeometry(.28, .6, 7), flat(0x7a4fd0)); b.position.y = .5; b.castShadow = true; g.add(b);
  head(g, .9);
  const hat = new THREE.Mesh(new THREE.ConeGeometry(.24, .5, 7), flat(0x5a37a8)); hat.position.y = 1.18; hat.rotation.z = .2; hat.castShadow = true; g.add(hat);
  const brim = new THREE.Mesh(new THREE.CylinderGeometry(.32, .32, .03, 10), flat(0x5a37a8)); brim.position.y = .98; g.add(brim);
  const st = new THREE.Mesh(new THREE.CylinderGeometry(.025, .03, 1.1, 5), flat(0x7a5232)); st.position.set(.05, .6, .3); g.add(st);
  const orb = new THREE.Mesh(new THREE.IcosahedronGeometry(.09, 0), new THREE.MeshBasicMaterial({ color: 0xbfa6ff })); orb.position.set(.05, 1.2, .3); g.add(orb);
  g.userData.orb = orb; return g;
}
function archer() {
  const g = new THREE.Group(); g.userData.legs = legs(g, 0x4a3a2a);
  const b = new THREE.Mesh(new THREE.CylinderGeometry(.18, .23, .42, 7), flat(0x4f8f4a)); b.position.y = .45; b.castShadow = true; g.add(b);
  head(g, .82);
  const hood = new THREE.Mesh(new THREE.ConeGeometry(.23, .38, 7), flat(0x3d7038)); hood.position.set(-.03, .98, 0); hood.rotation.z = .35; g.add(hood);
  const bow = new THREE.Mesh(new THREE.TorusGeometry(.32, .025, 4, 10, Math.PI), flat(0x8a5a2c)); bow.position.set(.22, .58, .18); bow.rotation.z = -Math.PI / 2; g.add(bow);
  return g;
}

const party = [{ g: knight(), x: 0, z: 0, role: 'k' }, { g: mage(), x: -1.0, z: .6, role: 'm' }, { g: archer(), x: 1.0, z: .7, role: 'a' }];
party.forEach(p => { p.g.position.set(p.x, 0, p.z); p.g.scale.setScalar(1.25); world.add(p.g); p.cd = rnd(0, .5); });
const HERO = party[0];
const HP = HERO.g.position; const goal = new THREE.Vector3(); let wanderT = 0, moving = false, orbit = 1;
const CAM = new THREE.Vector3(0, 16, 11);
const auraMat = new THREE.MeshBasicMaterial({ color: 0xffd58a, transparent: true, opacity: .0, side: THREE.DoubleSide, depthWrite: false });
const aura = new THREE.Mesh(new THREE.RingGeometry(1.5, 1.62, 48), auraMat); aura.rotation.x = -Math.PI / 2; aura.position.y = .03; world.add(aura);

// monsters
const enemies = [];
const slimeGeo = new THREE.IcosahedronGeometry(.34, 1); slimeGeo.scale(1, .78, 1);
const SLIME = [0x6cc46a, 0x5fb5c9, 0xd38ad6, 0xe0b54a];
function spawn(boss) {
  const a = rnd(0, 6.28), r = boss ? 7.5 : rnd(7, 9);
  const col = boss ? 0xd8485e : SLIME[(wave + (Math.random() * 2 | 0)) % 4];
  const mat = new THREE.MeshStandardMaterial({ color: col, flatShading: true, roughness: .35, emissive: 0x000000 });
  const m = new THREE.Mesh(slimeGeo, mat); m.castShadow = true; const s = boss ? 3 : rnd(.95, 1.25); m.scale.setScalar(s);
  for (const zz of [-.1, .1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(.045, 5, 3), new THREE.MeshBasicMaterial({ color: 0x14141a })); e.position.set(-.27, .07, zz); m.add(e); }
  if (boss) { const cr = new THREE.Mesh(new THREE.CylinderGeometry(.16, .2, .14, 5, 1, true), flat(0xf3c541, { metalness: .6, roughness: .3, side: THREE.DoubleSide })); cr.position.y = .32; m.add(cr); }
  m.position.set(HP.x + Math.cos(a) * r, .26 * s, HP.z + Math.sin(a) * r); world.add(m);
  const hp = boss ? 220 : 3 + wave * .5;
  enemies.push({ m, hp, max: hp, sp: boss ? .55 : rnd(.9, 1.4), burn: 0, chill: 0, frozen: 0, boss, ph: rnd(0, 6), dead: 0, s, col });
}
// ---------- fx ----------
const parts = [], rings = [], coins = [];
const pGeo = new THREE.BoxGeometry(.08, .08, .08);
function burst(pos, color, n = 10, spd = 2.5, life = .7, up = 1) {
  for (let i = 0; i < n; i++) { const m = new THREE.Mesh(pGeo, new THREE.MeshBasicMaterial({ color, transparent: true })); m.position.copy(pos); world.add(m); parts.push({ m, v: new THREE.Vector3(rnd(-1, 1), rnd(.2, 1) * up, rnd(-1, 1)).multiplyScalar(spd), life, t: 0, g: up > 0 ? -4 : 0 }); }
}
function ring(pos, color, size = 2) { const m = new THREE.Mesh(new THREE.RingGeometry(.8, 1, 40), new THREE.MeshBasicMaterial({ color, transparent: true, side: THREE.DoubleSide, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.set(pos.x, .05, pos.z); world.add(m); rings.push({ m, t: 0, size }); }
const coinGeo = new THREE.CylinderGeometry(.09, .09, .03, 10), coinMat = flat(0xf3c541, { metalness: .7, roughness: .3, emissive: 0x3a2a00 });
function dropCoins(pos, n) { for (let i = 0; i < n; i++) { const m = new THREE.Mesh(coinGeo, coinMat); m.rotation.x = Math.PI / 2; m.position.copy(pos); world.add(m); coins.push({ m, v: new THREE.Vector3(rnd(-1.2, .6), rnd(2.5, 4), rnd(-.8, .8)), t: 0 }); } }

// ---------- augments ----------
const aug = { fire: 0, ice: 0, pierce: 0 }; const picks = [];
const CARD = {
  fire: { n: '불씨', d: '모든 공격에 화상, 3번 쌓이면 폭발', ic: '<path d="M12 22c4.4 0 7-2.9 7-6.6 0-3.5-2.4-5.4-3.6-8.4-.6 2.2-1.6 3.3-2.9 3.9C12.9 7.6 11.4 4.4 8.6 2c.4 3.6-1.3 5.9-2.6 7.7C4.9 11.3 5 13 5 15.4 5 19.1 7.6 22 12 22z"/>', c: '#ff8a3d' },
  ice: { n: '서리 칼날', d: '냉기가 3번 쌓이면 적이 얼어붙는다', ic: '<path d="M12 2v20M3.3 7l17.4 10M20.7 7L3.3 17M12 2l-2.5 2.5M12 2l2.5 2.5M12 22l-2.5-2.5M12 22l2.5-2.5"/>', c: '#8fe3ff' },
  pierce: { n: '꿰뚫는 화살', d: '공격이 적을 관통해 뒤의 적까지 맞힌다', ic: '<path d="M3 12h16M13 6l6 6-6 6M3 7l4 5-4 5"/>', c: '#ffe3a0' }
};
const svg = p => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;


// damage numbers (DOM)
const dmgBox = $('#dmg'); const nums = []; const vp = new THREE.Vector3();
function num(pos, val, cls = '', label = '') {
  const el = document.createElement('div'); el.className = 'dn ' + cls; el.innerHTML = (label ? `<small>${label}</small>` : '') + val; dmgBox.appendChild(el);
  nums.push({ el, p: pos.clone().add(new THREE.Vector3(rnd(-.3, .3), .9, 0)), t: 0 });
  if (nums.length > 40) { const o = nums.shift(); o.el.remove(); }
}
const fmt = v => { const x = v * 13.7 * (1 + wave * .6); return x >= 1000 ? (x / 1000).toFixed(1) + 'K' : Math.round(x) + ''; };

const shots = [];
function shoot(from, target, kind) {
  const col = aug.ice && aug.fire ? 0xffffff : aug.ice ? 0x8fe3ff : aug.fire ? 0xff8a3d : kind === 'm' ? 0xc9a8ff : 0xfff0c8;
  const len = aug.pierce ? 1.3 : kind === 'a' ? .55 : .25;
  const m = new THREE.Mesh(new THREE.BoxGeometry(.12, .12, len), new THREE.MeshBasicMaterial({ color: col }));
  const fp = from.clone(); fp.y = .8; m.position.copy(fp);
  const to = target.m.position.clone(); to.y = .5; const dir = to.sub(fp).normalize();
  m.lookAt(fp.clone().add(dir)); world.add(m);
  shots.push({ m, dir, life: 1.2, hits: new Set(), left: aug.pierce ? 2 + aug.pierce : 1 });
}
let wave = 1, kills = 0, gold = 0, picker = false, timeScale = 1, spawnT = 0, bossOut = false;
for (let i = 0; i < 0; i++);
const PICK_WAVES = [1, 3, 7, 11], WAVE_KILLS = 12;
function setHud() {
  $('#wv').textContent = wave === 15 ? '보스' : wave; $('#gold').textContent = gold.toLocaleString();
  $('#chips').innerHTML = picks.map(k => `<span style="color:${CARD[k].c}">${svg(CARD[k].ic)}</span>`).join('') + '<i></i>'.repeat(4 - picks.length);
  document.body.classList.toggle('due', picks.length < 4 && wave >= PICK_WAVES[picks.length] && !picker);
}
function openPicker() {
  if (picks.length >= 4) { toast('이번 전투의 증강체 4장을 모두 골랐어요'); return; }
  picker = true; document.body.classList.add('pick'); $('#pk-n').textContent = `증강체 선택  ${picks.length + 1} / 4`;
  $('#cards').innerHTML = ['fire', 'ice', 'pierce'].map(k => { const c = CARD[k], lv = aug[k] ? ` <em>Lv ${aug[k] + 1}</em>` : ''; return `<button class="cd" data-k="${k}" style="--c:${c.c}"><span class="r">희귀</span><span class="ic">${svg(c.ic)}</span><b>${c.n}${lv}</b><p>${c.d}</p></button>`; }).join(''); setHud();
}
function choose(k) {
  aug[k]++; picks.push(k); picker = false; document.body.classList.remove('pick');
  const col = new THREE.Color(CARD[k].c); auraMat.color.copy(col); auraMat.opacity = .7;
  party.forEach(p => burst(p.g.position.clone().setY(.7), col, 14, 3, .9, 1)); ring(HERO.g.position, col, 5);
  let msg = `${CARD[k].n} 적용: ${CARD[k].d}`; if (aug.fire && aug.ice && !aug._steam && (k === 'fire' || k === 'ice')) { aug._steam = 1; msg = '원소 반응 열림: 얼어붙은 적에게 화상이 터지면 증기 폭발'; }
  toast(msg); setHud();
}
$('#cards').addEventListener('click', e => { const b = e.target.closest('.cd'); if (b) choose(b.dataset.k); });
$('#pk-x').addEventListener('click', () => { picker = false; document.body.classList.remove('pick'); setHud(); });
let toastT; function toast(t) { const el = $('#toast'); el.textContent = t; el.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('on'), 3000); }
let hold = null; const holdEl = $('#hold');
cvs.addEventListener('pointerdown', e => { if (picker) return; hold = { x: e.clientX, y: e.clientY, t: performance.now() }; holdEl.style.left = e.clientX + 'px'; holdEl.style.top = e.clientY + 'px'; });
addEventListener('pointermove', e => { if (hold && Math.hypot(e.clientX - hold.x, e.clientY - hold.y) > 8) { hold = null; holdEl.classList.remove('on'); } });
addEventListener('pointerup', () => { hold = null; holdEl.classList.remove('on'); holdEl.style.setProperty('--p', 0); });
$('#hint-hold').addEventListener('click', openPicker);

let W = 1, H = 1;
function resize() {
  W = innerWidth; H = innerHeight; renderer.setSize(W, H, false);
  const tall = W / H < .8, a = W / H, v = tall ? 8 : VIEW;
  camera.left = -v * a; camera.right = v * a; camera.top = v; camera.bottom = -v;
  if (tall) camera.setViewOffset(W, H, 0, -H * .12, W, H); else camera.setViewOffset(W, H, -W * .2, 0, W, H);
  camera.updateProjectionMatrix();
}
addEventListener('resize', resize); resize();

function hit(e, dmg = 1, src) {
  const d = dmg + (aug.pierce ? .3 : 0); e.hp -= d;
  burst(e.m.position, aug.ice ? 0xbfefff : aug.fire ? 0xffa14a : 0xfff0c8, 3, 1.6, .35, 1);
  let label = '', cls = '';
  if (aug.fire) { e.burn++; if (e.burn >= 3) { e.burn = 0; const steam = aug.ice && e.frozen > 0; const ex = steam ? 5 : 2.5; e.hp -= ex; label = steam ? '증기 폭발' : '폭발'; cls = steam ? 'steam' : 'fire'; burst(e.m.position, steam ? 0xffffff : 0xff6a1a, steam ? 24 : 14, steam ? 4 : 3, .7, 1); ring(e.m.position, steam ? 0xffffff : 0xff6a1a, steam ? 3 : 2); for (const o of enemies) if (o !== e && !o.dead && o.m.position.distanceTo(e.m.position) < 1.6) o.hp -= 1.2; num(e.m.position, fmt(d + ex), cls, label); } }
  if (aug.ice) { e.chill++; if (e.chill >= 3 && e.frozen <= 0) { e.frozen = 1.2 + aug.ice * .4; e.chill = 0; burst(e.m.position, 0xd8f4ff, 10, 1.5, .6, 1); num(e.m.position, fmt(d), 'ice', '빙결'); label = 'x'; } }
  if (!label) num(e.m.position, fmt(d), src === 'k' ? 'big' : '');
  for (const o of enemies) if (!o.dead && o.hp <= 0) kill(o);
}
function kill(e) {
  e.dead = .001; dropCoins(e.m.position, e.boss ? 14 : 2); gold += e.boss ? 500 : 10 + wave * 2; kills++;
  burst(e.m.position, e.col, e.boss ? 40 : 10, e.boss ? 5 : 2.4, .7, 1);
  if (e.boss) { toast('보스 처치: 고른 증강체로 끝까지 바뀐 전투'); setTimeout(reset, 3000); }
  else if (wave < 15 && kills >= WAVE_KILLS) { kills = 0; wave++; if (PICK_WAVES.includes(wave) && picks.length < 4) toast(`${wave - 1}웨이브 클리어. 길게 눌러 증강체를 고를 차례`); }
  setHud();
}
function reset() { wave = 1; kills = 0; bossOut = false; picks.length = 0; aug.fire = aug.ice = aug.pierce = 0; aug._steam = 0; auraMat.opacity = 0; enemies.forEach(e => world.remove(e.m)); enemies.length = 0; setHud(); }

const clock = new THREE.Clock(); let snowT = 0, emberT = 0;
function tick() {
  const raw = Math.min(clock.getDelta(), .05);
  timeScale += ((picker ? .08 : 1) - timeScale) * .1; const dt = raw * timeScale, t = clock.elapsedTime;
  if (hold) { const p = Math.min((performance.now() - hold.t - 150) / 650, 1); if (p > 0) { holdEl.classList.add('on'); holdEl.style.setProperty('--p', p); } if (p >= 1) { hold = null; holdEl.classList.remove('on'); openPicker(); } }
  spawnT -= dt; const live = enemies.filter(e => !e.dead);
  if (wave < 15 && spawnT <= 0 && live.length < 16 + wave) { spawn(false); spawnT = Math.max(.18, .45 - wave * .02); }
  if (wave === 15 && !bossOut) { bossOut = true; spawn(true); toast('보스 등장'); }
  // hero movement: kite — run away from nearby monsters, circle around, stay in arena
  { let vx = 0, vz = 0;
    for (const e of live) { const ex = HP.x - e.m.position.x, ez = HP.z - e.m.position.z, d2 = ex * ex + ez * ez; if (d2 < 20) { const w = (e.boss ? 3 : 1) / Math.max(d2, .3); vx += ex * w; vz += ez * w; } }
    const rep = Math.hypot(vx, vz);
    wanderT -= dt; if (wanderT <= 0) { wanderT = rnd(2, 3.5); orbit = Math.random() < .5 ? 1 : -1; }
    // circle direction (perpendicular) so the hero runs around instead of only backing off
    let mx = 0, mz = 0;
    if (rep > .05) { const nx = vx / rep, nz = vz / rep; mx = nx * .8 - nz * .6 * orbit; mz = nz * .8 + nx * .6 * orbit; }
    else if (live.length) { const n = live[0]; const ex = n.m.position.x - HP.x, ez = n.m.position.z - HP.z, d = Math.hypot(ex, ez); if (d > 4.5) { mx = ex / d; mz = ez / d; } else { mx = -ez / d * orbit; mz = ex / d * orbit; } }
    // keep inside arena
    const cd = Math.hypot(HP.x, HP.z); if (cd > 12) { mx -= HP.x / cd * (cd - 12) * .5; mz -= HP.z / cd * (cd - 12) * .5; }
    const ml = Math.hypot(mx, mz); moving = ml > .05;
    if (moving) { const sp = (rep > .4 ? 2.6 : 1.8) * dt; HP.x += mx / ml * sp; HP.z += mz / ml * sp; goal.set(HP.x + mx, 0, HP.z + mz); }
    // followers
    party.forEach((p, i) => { if (!i) return; const tx = HP.x + p.x, tz = HP.z + p.z; p.g.position.x += (tx - p.g.position.x) * Math.min(1, dt * 4); p.g.position.z += (tz - p.g.position.z) * Math.min(1, dt * 4); });
    // walk anim
    party.forEach((p, i) => p.g.userData.legs.forEach((l, j) => l.rotation.z = moving ? Math.sin(t * 12 + i + j * Math.PI) * .6 : 0));
    // camera follow
    { const fx = camera.position.x - CAM.x, fz = camera.position.z - CAM.z, ox = HP.x - fx, oz = HP.z - fz, od = Math.hypot(ox, oz), dz = 2.2;
      if (od > dz) { const k = (od - dz) / od * Math.min(1, dt * 1.5); camera.position.x += ox * k; camera.position.z += oz * k; } camera.position.y = CAM.y; }
    camera.lookAt(camera.position.x - CAM.x, 0, camera.position.z - CAM.z);
    sun.position.set(HP.x - 6, 14, HP.z + 6); sun.target.position.set(HP.x, 0, HP.z); sun.target.updateMatrixWorld();
  }
  // party attacks
  const dh = e => (e.m.position.x - HP.x) ** 2 + (e.m.position.z - HP.z) ** 2; live.sort((a, b) => dh(a) - dh(b));
  party.forEach((p, i) => {
    const g = p.g, tgt = p.role === 'k' ? live[0] : live[Math.min(i, live.length - 1)];
    { let want; if (moving && (i > 0 || !tgt || dh(tgt) > 4)) want = Math.atan2(-(goal.z - HP.z), goal.x - HP.x); else if (tgt) want = Math.atan2(-(tgt.m.position.z - g.position.z), tgt.m.position.x - g.position.x); if (want !== undefined) { let df = want - g.rotation.y; df = Math.atan2(Math.sin(df), Math.cos(df)); g.rotation.y += df * .2; } }
    g.position.y = Math.abs(Math.sin(t * 4 + i)) * .04; p.cd -= dt;
    if (tgt && p.cd <= 0) {
      if (p.role === 'k') { if (tgt.m.position.distanceTo(g.position) < 2.6) { p.atk = .25; p.cd = .45 - picks.length * .03; for (const o of live) if (o.m.position.distanceTo(g.position) < 2.2) hit(o, 1.4, 'k'); ring(g.position, 0xfff2c8, 1.2); } else { p.cd = .1; } }
      else if (p.role === 'm') { p.cd = .9 - picks.length * .05; shoot(g.position, tgt, 'm'); }
      else { p.cd = .55 - picks.length * .04; shoot(g.position, tgt, 'a'); }
    }
    if (p.role === 'k') { p.atk = Math.max((p.atk || 0) - dt, 0); g.userData.arm.rotation.z = p.atk > 0 ? -1.7 * Math.sin(p.atk / .25 * Math.PI) : -.2; }
    if (p.role === 'm') g.userData.orb.material.color.set(aug.ice ? 0x8fe3ff : aug.fire ? 0xff9a4a : 0xc9a8ff);
  });
  aura.scale.setScalar(1 + Math.sin(t * 3) * .05); aura.position.x = HP.x; aura.position.z = HP.z;
  // enemies
  for (const e of enemies) {
    if (e.dead) { e.dead += dt; e.m.scale.multiplyScalar(.85); if (e.dead > .4) world.remove(e.m); continue; }
    const slow = e.frozen > 0 ? 0 : 1 - Math.min(e.chill, 2) * .25; if (e.frozen > 0) e.frozen -= dt;
    const ex = e.m.position.x - HP.x, ez = e.m.position.z - HP.z, d = Math.hypot(ex, ez), stop = e.boss ? 2 : 1.0;
    if (d > stop) { e.m.position.x -= ex / d * e.sp * slow * dt; e.m.position.z -= ez / d * e.sp * slow * dt; }
    if (d > 13) { const a2 = rnd(0, 6.28); e.m.position.x = HP.x + Math.cos(a2) * 8; e.m.position.z = HP.z + Math.sin(a2) * 8; }
    e.m.rotation.y = Math.atan2(ez, -ex) * -1 + Math.PI;
    const hop = e.frozen > 0 ? 0 : Math.abs(Math.sin(t * 5 + e.ph));
    e.m.position.y = .26 * e.s + hop * .18 * e.s;
    e.m.scale.set(e.s * (1 + (1 - hop) * .12), e.s * (1 - (1 - hop) * .1), e.s * (1 + (1 - hop) * .12));
    e.m.material.color.set(e.frozen > 0 ? 0xcdeeff : e.col); e.m.material.emissive.set(e.burn ? 0x7a2a08 : e.frozen > 0 ? 0x1d4a66 : 0x000000);
  }
  // separate enemies a little
  for (let i = 0; i < live.length; i++) for (let j = i + 1; j < live.length; j++) { const a = live[i].m.position, b = live[j].m.position, dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz), m = .55 * (live[i].s + live[j].s) * .8; if (d > 0 && d < m) { const push = (m - d) / 2 / d; a.x -= dx * push; a.z -= dz * push; b.x += dx * push; b.z += dz * push; } }
  for (let i = shots.length - 1; i >= 0; i--) { const s = shots[i]; s.m.position.addScaledVector(s.dir, 14 * dt); s.life -= dt; for (const e of enemies) { if (e.dead || s.hits.has(e)) continue; if (Math.hypot(s.m.position.x - e.m.position.x, s.m.position.z - e.m.position.z) < .45 * e.s) { s.hits.add(e); hit(e); s.left--; if (s.left <= 0) { s.life = 0; break; } } } if (s.life <= 0) { world.remove(s.m); shots.splice(i, 1); } }
  for (let i = parts.length - 1; i >= 0; i--) { const p = parts[i]; p.t += dt; p.v.y += p.g * dt; p.m.position.addScaledVector(p.v, dt); p.m.material.opacity = 1 - p.t / p.life; if (p.t >= p.life) { world.remove(p.m); parts.splice(i, 1); } }
  for (let i = rings.length - 1; i >= 0; i--) { const r = rings[i]; r.t += dt * 1.8; r.m.scale.setScalar(1 + r.t * r.size); r.m.material.opacity = 1 - r.t; if (r.t >= 1) { world.remove(r.m); rings.splice(i, 1); } }
  for (let i = coins.length - 1; i >= 0; i--) { const c = coins[i]; c.t += dt; c.m.rotation.z += dt * 10; if (c.t < .5) { c.v.y -= 9 * dt; c.m.position.addScaledVector(c.v, dt); if (c.m.position.y < .05) { c.m.position.y = .05; c.v.y *= -.4; } } else { c.m.position.lerp(new THREE.Vector3(HP.x, .8, HP.z), .2); if (c.t > .85) { world.remove(c.m); coins.splice(i, 1); } } }
  // numbers
  for (let i = nums.length - 1; i >= 0; i--) { const n = nums[i]; n.t += raw; n.p.y += raw * 1.1; vp.copy(n.p).project(camera); n.el.style.transform = `translate(${(vp.x * .5 + .5) * W}px,${(-vp.y * .5 + .5) * H}px) translate(-50%,-50%) scale(${n.t < .12 ? .6 + n.t * 4 : 1})`; n.el.style.opacity = n.t > .6 ? 1 - (n.t - .6) / .3 : 1; if (n.t > .9) { n.el.remove(); nums.splice(i, 1); } }
  const target = BASE.clone().lerp(FROST, Math.min(aug.ice * .3, .75)); if (aug.fire) target.lerp(SCORCH, Math.min(aug.fire * .15, .35)); groundMat.color.lerp(target, .02);
  if (aug.ice) { snowT -= raw; if (snowT <= 0) { snowT = .04 / aug.ice; burst(new THREE.Vector3(HP.x + rnd(-12, 12), 7, HP.z + rnd(-10, 10)), 0xeaf7ff, 1, .3, 3, -1); parts[parts.length - 1].v.set(rnd(-.2, .2), -2.4, rnd(-.2, .2)); } }
  if (aug.fire) { emberT -= raw; if (emberT <= 0) { emberT = .06 / aug.fire; burst(new THREE.Vector3(HP.x + rnd(-10, 10), .2, HP.z + rnd(-9, 9)), 0xffa14a, 1, .2, 2, 1); const q2 = parts[parts.length - 1]; q2.v.set(rnd(-.2, .2), 1.4, rnd(-.2, .2)); q2.g = 0; } }
  renderer.render(scene, camera); requestAnimationFrame(tick);
}
wave = 1; for (let i = 0; i < 12; i++) spawn(false); enemies.forEach(e => { const k = rnd(.4, .9); e.m.position.x *= k; e.m.position.z *= k; });
setHud(); tick();

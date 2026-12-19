import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

const $ = s => document.querySelector(s);
const cvs = $('#gl');
const renderer = new THREE.WebGLRenderer({ canvas: cvs, antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
scene.fog = new THREE.Fog(0x16283a, 26, 60);
const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 200);
camera.position.set(3, 10.5, 21);
const controls = new OrbitControls(camera, cvs);
controls.target.set(0, .6, 0);
controls.enableDamping = true; controls.dampingFactor = .06;
controls.enablePan = false; controls.enableZoom = false;
controls.minPolarAngle = .7; controls.maxPolarAngle = 1.25;
controls.minAzimuthAngle = -.9; controls.maxAzimuthAngle = .9;

scene.add(new THREE.HemisphereLight(0xcfe3ff, 0x40302a, 1.2));
const sun = new THREE.DirectionalLight(0xffe0b5, 2.6);
sun.position.set(6, 14, 8); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -11, right: 11, top: 8, bottom: -8, near: 1, far: 40 });
sun.shadow.bias = -.0008; sun.shadow.normalBias = .03; scene.add(sun);
const rim = new THREE.DirectionalLight(0x7fc8ff, 1.1); rim.position.set(-10, 6, -10); scene.add(rim);

const rnd = (a, b) => a + Math.random() * (b - a);
const q = n => Math.round(n * 500) + 0;
function jitter(geo, amt, keepTop) {
  const p = geo.attributes.position, v = new THREE.Vector3(), seen = new Map();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const k = q(v.x) + ',' + q(v.y) + ',' + q(v.z);
    if (!seen.has(k)) seen.set(k, [rnd(-amt, amt), keepTop && v.y > 0 ? 0 : rnd(-amt, amt), rnd(-amt, amt)]);
    const d = seen.get(k); p.setXYZ(i, v.x + d[0], v.y + d[1], v.z + d[2]);
  }
  geo.computeVertexNormals(); return geo;
}
const flat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, flatShading: true, roughness: .9, ...o });

// ---------- the land strip ----------
const world = new THREE.Group(); scene.add(world);
const L = 15, D = 6, Y0 = .35;
const GRASS = new THREE.Color(0x86ad5e), FROST = new THREE.Color(0xd6ecf5), SCORCH = new THREE.Color(0x8a6a44);
const topMat = flat(GRASS.clone());
const top = new THREE.Mesh(jitter(new THREE.BoxGeometry(L, .7, D, 12, 1, 4), .14, true), topMat); top.receiveShadow = true; world.add(top);
const cliff = new THREE.Mesh(jitter(new THREE.BoxGeometry(L - .3, 1.4, D - .3, 12, 2, 4), .22), flat(0x9b8164)); cliff.position.y = -1.05; world.add(cliff);
for (let i = 0; i < 9; i++) { const c = new THREE.Mesh(jitter(new THREE.ConeGeometry(rnd(1.2, 1.9), rnd(2.5, 4.5), 7), .3), flat(0x6e5d52)); c.rotation.x = Math.PI; c.position.set(-L / 2 + 1.2 + i * 2.2 + rnd(-.4, .4), -2.6 - rnd(0, 1), rnd(-1.6, 1.6)); world.add(c); }
const road = new THREE.Mesh(new THREE.PlaneGeometry(L - .2, 1.7), flat(0xc8a878)); road.rotation.x = -Math.PI / 2; road.position.set(0, Y0 + .01, .5); road.receiveShadow = true; world.add(road);
for (const z of [-.37, 1.37]) { const e = new THREE.Mesh(new THREE.PlaneGeometry(L - .2, .12), flat(0xa98d62)); e.rotation.x = -Math.PI / 2; e.position.set(0, Y0 + .012, z); world.add(e); }

// scrolling props (wrap around)
const scroll = [];
function addS(obj, x) { obj.position.x = x; world.add(obj); scroll.push(obj); return obj; }
const treeMats = [flat(0x4f8a4b), flat(0x3f7845), flat(0x6a9a4a)];
function tree(s) {
  const g = new THREE.Group();
  const t = new THREE.Mesh(new THREE.CylinderGeometry(.09, .13, .6, 5), flat(0x6b4b35)); t.position.y = .3;
  const c1 = new THREE.Mesh(jitter(new THREE.ConeGeometry(.6, 1.2, 6), .06), treeMats[Math.random() * 2 | 0]); c1.position.y = 1;
  const c2 = new THREE.Mesh(jitter(new THREE.ConeGeometry(.45, .9, 6), .05), treeMats[2]); c2.position.y = 1.55;
  [t, c1, c2].forEach(m => { m.castShadow = true; g.add(m); }); g.scale.setScalar(s); g.rotation.y = rnd(0, 6); return g;
}
for (let i = 0; i < 12; i++) { const g = tree(rnd(.75, 1.15)); g.position.set(0, Y0, rnd(-2.9, -1.3)); addS(g, -L / 2 + i * 1.25 + rnd(-.3, .3)); }
for (let i = 0; i < 3; i++) { const g = tree(rnd(.5, .65)); g.position.set(0, Y0, rnd(2.6, 2.9)); addS(g, -L / 2 + i * 5.2 + rnd(0, 1)); }
for (let i = 0; i < 10; i++) { // fence along front
  const g = new THREE.Group();
  for (const dx of [-.5, .5]) { const p = new THREE.Mesh(new THREE.BoxGeometry(.08, .42, .08), flat(0x7a5a3c)); p.position.set(dx, .21, 0); p.castShadow = true; g.add(p); }
  const r = new THREE.Mesh(new THREE.BoxGeometry(1.05, .05, .06), flat(0x8c6a48)); r.position.y = .3; g.add(r);
  g.position.set(0, Y0, 1.85); if (i % 3 !== 2) addS(g, -L / 2 + i * 2);
}
for (let i = 0; i < 5; i++) { // lamp posts
  const g = new THREE.Group();
  const p = new THREE.Mesh(new THREE.CylinderGeometry(.04, .05, 1.1, 5), flat(0x4a3a30)); p.position.y = .55; p.castShadow = true; g.add(p);
  const l = new THREE.Mesh(new THREE.OctahedronGeometry(.1, 0), new THREE.MeshBasicMaterial({ color: 0xffc46a })); l.position.y = 1.15; g.add(l);
  g.position.set(0, Y0, -.75); addS(g, -L / 2 + 2 + i * 4);
}
for (let i = 0; i < 14; i++) { const m = new THREE.Mesh(jitter(new THREE.DodecahedronGeometry(rnd(.15, .35), 0), .04), flat(0x9a948c)); m.position.set(0, Y0 + .1, Math.random() < .5 ? rnd(-2.8, -1) : rnd(1.6, 2.8)); m.castShadow = true; addS(m, rnd(-L / 2, L / 2)); }
const fcols = [0xffe17a, 0xff9fb6, 0xffffff, 0xb59bff];
for (let i = 0; i < 60; i++) { const f = new THREE.Mesh(new THREE.SphereGeometry(.045, 5, 3), flat(fcols[i % 4])); f.position.set(0, Y0 + .06, Math.random() < .5 ? rnd(-3, -.6) : rnd(1.5, 3)); addS(f, rnd(-L / 2, L / 2)); }
for (let i = 0; i < 20; i++) { const m = new THREE.Mesh(new THREE.CircleGeometry(rnd(.3, .7), 7), flat(i % 2 ? 0x77a052 : 0x92b866)); m.rotation.x = -Math.PI / 2; m.position.set(0, Y0 + .006, Math.random() < .5 ? rnd(-2.9, -.7) : rnd(1.5, 2.9)); addS(m, rnd(-L / 2, L / 2)); }
for (let i = 0; i < 24; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(rnd(.1, .25), .02, rnd(.08, .16)), flat(0xb09068)); m.position.set(0, Y0 + .02, rnd(-.2, 1.2)); m.rotation.y = rnd(0, 3); addS(m, rnd(-L / 2, L / 2)); }
for (let i = 0; i < 4; i++) { // mushrooms
  const g = new THREE.Group(); const st = new THREE.Mesh(new THREE.CylinderGeometry(.04, .05, .16, 5), flat(0xf1e6d2)); st.position.y = .08; g.add(st);
  const cap = new THREE.Mesh(new THREE.SphereGeometry(.12, 6, 3, 0, 6.28, 0, 1.6), flat(i % 2 ? 0xd9534f : 0xe88f3a)); cap.position.y = .15; g.add(cap);
  g.position.set(0, Y0, rnd(-2.5, -1.2)); addS(g, rnd(-L / 2, L / 2));
}

// distant islands (parallax)
const far = [];
for (let i = 0; i < 5; i++) {
  const g = new THREE.Group(); const s = rnd(.6, 1.2);
  const tp = new THREE.Mesh(jitter(new THREE.CylinderGeometry(1.6, 1.4, .4, 7), .1), flat(0x5f7d57)); g.add(tp);
  const un = new THREE.Mesh(jitter(new THREE.ConeGeometry(1.4, 2.4, 7), .2), flat(0x3e3a40)); un.rotation.x = Math.PI; un.position.y = -1.4; g.add(un);
  const tr = tree(.9); tr.position.y = .2; g.add(tr);
  g.scale.setScalar(s * .7); g.position.set(-24 + i * 12 + rnd(-2, 2), rnd(-3.5, .5), rnd(-34, -26)); scene.add(g); far.push(g);
}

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
const party = [{ g: knight(), x: -2.4, z: .55, role: 'k' }, { g: mage(), x: -3.4, z: .15, role: 'm' }, { g: archer(), x: -3.9, z: .95, role: 'a' }];
party.forEach(p => { p.g.position.set(p.x, Y0, p.z); p.g.scale.setScalar(1.05); world.add(p.g); p.cd = rnd(0, .5); });
const HERO = party[0];
const auraMat = new THREE.MeshBasicMaterial({ color: 0xffd58a, transparent: true, opacity: .0, side: THREE.DoubleSide, depthWrite: false });
const aura = new THREE.Mesh(new THREE.RingGeometry(.45, .55, 32), auraMat); aura.rotation.x = -Math.PI / 2; aura.position.set(HERO.x, Y0 + .03, HERO.z); world.add(aura);

// ---------- monsters ----------
const enemies = [];
const slimeGeo = new THREE.IcosahedronGeometry(.34, 1); slimeGeo.scale(1, .78, 1);
const SLIME = [0x6cc46a, 0x5fb5c9, 0xd38ad6];
function spawnGroup() {
  const n = wave >= 15 ? 0 : 3 + Math.min(wave / 4 | 0, 3);
  for (let i = 0; i < n; i++) spawn(false, 8.5 + i * .9 + rnd(0, .4), rnd(.1, 1.0));
  if (wave >= 15) spawn(true, 8.6, .55);
}
function spawn(boss, x, z) {
  const col = boss ? 0xd8485e : SLIME[wave % 3];
  const mat = new THREE.MeshStandardMaterial({ color: col, flatShading: true, roughness: .35, emissive: 0x000000 });
  const m = new THREE.Mesh(slimeGeo, mat); m.castShadow = true;
  const s = boss ? 2.6 : rnd(.85, 1.1); m.scale.setScalar(s);
  for (const zz of [-.1, .1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(.045, 5, 3), new THREE.MeshBasicMaterial({ color: 0x14141a })); e.position.set(-.28, .06, zz); m.add(e); }
  if (boss) { const cr = new THREE.Mesh(new THREE.CylinderGeometry(.16, .2, .14, 5, 1, true), flat(0xf3c541, { metalness: .6, roughness: .3, side: THREE.DoubleSide })); cr.position.y = .32; m.add(cr); }
  m.position.set(x, Y0 + .26 * s, z); world.add(m);
  enemies.push({ m, hp: boss ? 70 : 4 + wave * .4, sp: boss ? .25 : rnd(.35, .55), burn: 0, chill: 0, frozen: 0, boss, ph: rnd(0, 6), dead: 0, s, col });
}

// ---------- fx ----------
const parts = [], rings = [], coins = [];
const pGeo = new THREE.BoxGeometry(.08, .08, .08);
function burst(pos, color, n = 10, spd = 2.5, life = .7, up = 1) {
  for (let i = 0; i < n; i++) { const m = new THREE.Mesh(pGeo, new THREE.MeshBasicMaterial({ color, transparent: true })); m.position.copy(pos); world.add(m); parts.push({ m, v: new THREE.Vector3(rnd(-1, 1), rnd(.2, 1) * up, rnd(-1, 1)).multiplyScalar(spd), life, t: 0, g: up > 0 ? -4 : 0 }); }
}
function ring(pos, color, size = 2) { const m = new THREE.Mesh(new THREE.RingGeometry(.8, 1, 40), new THREE.MeshBasicMaterial({ color, transparent: true, side: THREE.DoubleSide, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.set(pos.x, Y0 + .05, pos.z); world.add(m); rings.push({ m, t: 0, size }); }
const coinGeo = new THREE.CylinderGeometry(.09, .09, .03, 10), coinMat = flat(0xf3c541, { metalness: .7, roughness: .3, emissive: 0x3a2a00 });
function dropCoins(pos, n) { for (let i = 0; i < n; i++) { const m = new THREE.Mesh(coinGeo, coinMat); m.rotation.x = Math.PI / 2; m.position.copy(pos); world.add(m); coins.push({ m, v: new THREE.Vector3(rnd(-1.2, .6), rnd(2.5, 4), rnd(-.8, .8)), t: 0 }); } }

const shots = [];
function shoot(from, target, kind) {
  const col = aug.ice && aug.fire ? 0xffffff : aug.ice ? 0x8fe3ff : aug.fire ? 0xff8a3d : kind === 'm' ? 0xbfa6ff : 0xfff0c8;
  const len = aug.pierce ? 1.1 : kind === 'a' ? .5 : .2;
  const m = new THREE.Mesh(new THREE.BoxGeometry(.1, .1, len), new THREE.MeshBasicMaterial({ color: col }));
  const fp = from.clone(); fp.y += .7; m.position.copy(fp);
  const to = target.m.position.clone(); const dir = to.sub(fp).normalize();
  m.lookAt(fp.clone().add(dir)); world.add(m);
  shots.push({ m, dir, life: 1.4, hits: new Set(), left: aug.pierce ? 2 + aug.pierce : 1 });
}

// ---------- augments ----------
const aug = { fire: 0, ice: 0, pierce: 0 }; const picks = [];
const CARD = {
  fire: { n: '불씨', d: '모든 공격에 화상, 3번 쌓이면 폭발', ic: '<path d="M12 22c4.4 0 7-2.9 7-6.6 0-3.5-2.4-5.4-3.6-8.4-.6 2.2-1.6 3.3-2.9 3.9C12.9 7.6 11.4 4.4 8.6 2c.4 3.6-1.3 5.9-2.6 7.7C4.9 11.3 5 13 5 15.4 5 19.1 7.6 22 12 22z"/>', c: '#ff8a3d' },
  ice: { n: '서리 칼날', d: '냉기가 3번 쌓이면 적이 얼어붙는다', ic: '<path d="M12 2v20M3.3 7l17.4 10M20.7 7L3.3 17M12 2l-2.5 2.5M12 2l2.5 2.5M12 22l-2.5-2.5M12 22l2.5-2.5"/>', c: '#8fe3ff' },
  pierce: { n: '꿰뚫는 화살', d: '공격이 적을 관통해 뒤의 적까지 맞힌다', ic: '<path d="M3 12h16M13 6l6 6-6 6M3 7l4 5-4 5"/>', c: '#ffe3a0' }
};
const svg = p => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;

let wave = 1, gold = 0, picker = false, timeScale = 1, walking = true, nextGroup = 1.2, bossDone = false;
const PICK_WAVES = [1, 3, 7, 11];
function setHud() {
  $('#wv').textContent = wave === 15 ? '보스' : wave;
  $('#gold') && ($('#gold').textContent = gold.toLocaleString());
  $('#chips').innerHTML = picks.map(k => `<span style="color:${CARD[k].c}">${svg(CARD[k].ic)}</span>`).join('') + '<i></i>'.repeat(4 - picks.length);
  document.body.classList.toggle('due', picks.length < 4 && wave >= PICK_WAVES[picks.length] && !picker);
}
function openPicker() {
  if (picks.length >= 4) { toast('이번 전투의 증강체 4장을 모두 골랐어요'); return; }
  picker = true; document.body.classList.add('pick');
  $('#pk-n').textContent = `증강체 선택  ${picks.length + 1} / 4`;
  $('#cards').innerHTML = ['fire', 'ice', 'pierce'].map(k => { const c = CARD[k], lv = aug[k] ? ` <em>Lv ${aug[k] + 1}</em>` : ''; return `<button class="cd" data-k="${k}" style="--c:${c.c}"><span class="r">희귀</span><span class="ic">${svg(c.ic)}</span><b>${c.n}${lv}</b><p>${c.d}</p></button>`; }).join('');
  setHud();
}
function choose(k) {
  aug[k]++; picks.push(k); picker = false; document.body.classList.remove('pick');
  const col = new THREE.Color(CARD[k].c); auraMat.color.copy(col); auraMat.opacity = .8;
  party.forEach(p => burst(p.g.position.clone().setY(Y0 + .6), col, 14, 3, .9, 1)); ring(HERO.g.position, col, 4);
  let msg = `${CARD[k].n} 적용: ${CARD[k].d}`;
  if (aug.fire && aug.ice && !aug._steam && (k === 'fire' || k === 'ice')) { aug._steam = 1; msg = '원소 반응 열림: 얼어붙은 적에게 화상이 터지면 증기 폭발'; }
  toast(msg); setHud();
}
$('#cards').addEventListener('click', e => { const b = e.target.closest('.cd'); if (b) choose(b.dataset.k); });
$('#pk-x').addEventListener('click', () => { picker = false; document.body.classList.remove('pick'); setHud(); });
let toastT; function toast(t) { const el = $('#toast'); el.textContent = t; el.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('on'), 3200); }

let hold = null; const holdEl = $('#hold');
cvs.addEventListener('pointerdown', e => { if (picker) return; hold = { x: e.clientX, y: e.clientY, t: performance.now() }; holdEl.style.left = e.clientX + 'px'; holdEl.style.top = e.clientY + 'px'; });
addEventListener('pointermove', e => { if (hold && Math.hypot(e.clientX - hold.x, e.clientY - hold.y) > 8) { hold = null; holdEl.classList.remove('on'); } });
addEventListener('pointerup', () => { hold = null; holdEl.classList.remove('on'); holdEl.style.setProperty('--p', 0); });
$('#hint-hold').addEventListener('click', openPicker);

function resize() {
  const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); camera.aspect = w / h;
  camera.fov = w / h < .8 ? 58 : 30;
  if (w > 900) camera.setViewOffset(w, h, -w * .2, h * .02, w, h); else camera.setViewOffset(w, h, 0, -h * .06, w, h);
  camera.updateProjectionMatrix();
}
addEventListener('resize', resize); resize();

function hit(e, dmg = 1) {
  e.hp -= dmg + (aug.pierce ? .3 : 0);
  burst(e.m.position, aug.ice ? 0xbfefff : aug.fire ? 0xffa14a : 0xfff0c8, 4, 1.8, .4, 1);
  if (aug.fire) { e.burn++; if (e.burn >= 3) { e.burn = 0; const steam = aug.ice && e.frozen > 0; e.hp -= steam ? 5 : 2.5; burst(e.m.position, steam ? 0xffffff : 0xff6a1a, steam ? 26 : 16, steam ? 4 : 3, .8, 1); ring(e.m.position, steam ? 0xffffff : 0xff6a1a, steam ? 3 : 2); for (const o of enemies) if (o !== e && !o.dead && o.m.position.distanceTo(e.m.position) < 1.4) o.hp -= 1.2; } }
  if (aug.ice) { e.chill++; if (e.chill >= 3 && e.frozen <= 0) { e.frozen = 1.2 + aug.ice * .4; e.chill = 0; burst(e.m.position, 0xd8f4ff, 10, 1.5, .6, 1); } }
  for (const o of enemies) if (!o.dead && o.hp <= 0) kill(o);
}
function kill(e) {
  e.dead = .001; dropCoins(e.m.position, e.boss ? 14 : 3); gold += e.boss ? 500 : 12 + wave * 2;
  burst(e.m.position, e.col, e.boss ? 40 : 12, e.boss ? 5 : 2.6, .8, 1);
  if (e.boss) { bossDone = true; toast('보스 처치: 고른 증강체로 끝까지 바뀐 전투. 다음 챕터로'); setTimeout(reset, 3000); }
  setHud();
}
function reset() {
  wave = 1; picks.length = 0; aug.fire = aug.ice = aug.pierce = 0; aug._steam = 0; bossDone = false; auraMat.opacity = 0;
  enemies.forEach(e => world.remove(e.m)); enemies.length = 0; nextGroup = 1.2; setHud();
}

// ---------- loop ----------
const clock = new THREE.Clock(); let snowT = 0, emberT = 0, walkT = 0;
function tick() {
  const raw = Math.min(clock.getDelta(), .05);
  timeScale += ((picker ? .08 : 1) - timeScale) * .1;
  const dt = raw * timeScale, t = clock.elapsedTime;
  if (hold) { const p = Math.min((performance.now() - hold.t - 150) / 650, 1); if (p > 0) { holdEl.classList.add('on'); holdEl.style.setProperty('--p', p); } if (p >= 1) { hold = null; holdEl.classList.remove('on'); openPicker(); } }

  const live = enemies.filter(e => !e.dead);
  const front = live.reduce((a, e) => (!a || e.m.position.x < a.m.position.x ? e : a), null);
  walking = !front || front.m.position.x - HERO.x > 2.6;
  const spd = walking ? 2.2 : 0;

  // group spawn while walking
  if (!live.length && !bossDone) { nextGroup -= dt; if (nextGroup <= 0) { spawnGroup(); nextGroup = 1.6; } }

  // scroll world
  const dx = spd * dt;
  for (const o of scroll) { o.position.x -= dx; if (o.position.x < -L / 2 + .2) o.position.x += L - .4; }
  for (const f of far) { f.position.x -= dx * .12; if (f.position.x < -32) f.position.x += 60; f.position.y += Math.sin(t * .6 + f.position.z) * .002; }

  // party animation
  walkT += dt * (walking ? 9 : 0);
  party.forEach((p, i) => {
    const g = p.g, ph = walkT + i * 1.3;
    g.position.y = Y0 + (walking ? Math.abs(Math.sin(ph)) * .08 : 0);
    g.userData.legs.forEach((l, j) => l.rotation.z = walking ? Math.sin(ph + j * Math.PI) * .6 : 0);
    p.cd -= dt;
    if (!walking && front && p.cd <= 0) {
      if (p.role === 'k') { p.atk = .25; p.cd = .55 - picks.length * .04; if (front.m.position.x - HERO.x < 3.2) setTimeout(() => !front.dead && hit(front, 1.6), 120); shoot(g.position, front, 'k'); }
      else if (p.role === 'm') { p.cd = 1.0 - picks.length * .05; shoot(g.position, front, 'm'); }
      else { p.cd = .7 - picks.length * .05; shoot(g.position, front, 'a'); }
    }
    if (p.role === 'k') { p.atk = Math.max((p.atk || 0) - dt, 0); g.userData.arm.rotation.z = p.atk > 0 ? -1.6 * Math.sin(p.atk / .25 * Math.PI) : (walking ? -.3 : -.15); }
    if (p.role === 'm') g.userData.orb.material.color.set(aug.ice ? 0x8fe3ff : aug.fire ? 0xff9a4a : 0xbfa6ff);
  });
  aura.position.x = HERO.x; aura.scale.setScalar(1 + Math.sin(t * 3) * .08);

  // enemies
  for (const e of enemies) {
    if (e.dead) { e.dead += dt; e.m.scale.multiplyScalar(.85); if (e.dead > .4) world.remove(e.m); continue; }
    const slow = e.frozen > 0 ? 0 : 1 - Math.min(e.chill, 2) * .25; if (e.frozen > 0) e.frozen -= dt;
    const minX = HERO.x + 1.1 + (e.boss ? .9 : 0);
    let nx = e.m.position.x - dx - (e.m.position.x > minX ? e.sp * slow * dt : 0);
    e.m.position.x = Math.max(nx, minX + (enemies.indexOf(e) % 3) * .35);
    const hop = e.frozen > 0 ? 0 : Math.abs(Math.sin(t * 5 + e.ph));
    e.m.position.y = Y0 + .26 * e.s + hop * .2 * e.s;
    e.m.scale.set(e.s * (1 + (1 - hop) * .12), e.s * (1 - (1 - hop) * .1), e.s * (1 + (1 - hop) * .12));
    e.m.material.color.set(e.frozen > 0 ? 0xcdeeff : e.col);
    e.m.material.emissive.set(e.burn ? 0x7a2a08 : e.frozen > 0 ? 0x1d4a66 : 0x000000);
    if (e.burn && Math.random() < dt * 8) burst(e.m.position, 0xff7a2a, 1, .8, .5, 1);
  }
  // shots
  for (let i = shots.length - 1; i >= 0; i--) {
    const s = shots[i]; s.m.position.addScaledVector(s.dir, 13 * dt); s.life -= dt;
    for (const e of enemies) { if (e.dead || s.hits.has(e)) continue; if (s.m.position.distanceTo(e.m.position) < .45 * e.s) { s.hits.add(e); hit(e); s.left--; if (s.left <= 0) { s.life = 0; break; } } }
    if (s.life <= 0) { world.remove(s.m); shots.splice(i, 1); }
  }
  // particles / rings / coins
  for (let i = parts.length - 1; i >= 0; i--) { const p = parts[i]; p.t += dt; p.v.y += p.g * dt; p.m.position.addScaledVector(p.v, dt); p.m.material.opacity = 1 - p.t / p.life; p.m.rotation.x += dt * 4; if (p.t >= p.life) { world.remove(p.m); parts.splice(i, 1); } }
  for (let i = rings.length - 1; i >= 0; i--) { const r = rings[i]; r.t += dt * 1.6; r.m.scale.setScalar(1 + r.t * r.size); r.m.material.opacity = 1 - r.t; if (r.t >= 1) { world.remove(r.m); rings.splice(i, 1); } }
  for (let i = coins.length - 1; i >= 0; i--) {
    const c = coins[i]; c.t += dt; c.m.rotation.z += dt * 10;
    if (c.t < .6) { c.v.y -= 9 * dt; c.m.position.addScaledVector(c.v, dt); if (c.m.position.y < Y0 + .05) { c.m.position.y = Y0 + .05; c.v.y *= -.4; } }
    else { c.m.position.lerp(new THREE.Vector3(HERO.x, Y0 + .8, HERO.z), .18); if (c.t > .95) { world.remove(c.m); coins.splice(i, 1); } }
  }
  // waves: advance when a group is cleared
  if (!live.length && enemies.length && enemies.every(e => e.dead > .35)) {
    enemies.length = 0;
    if (wave < 15) { wave++; if (PICK_WAVES.includes(wave) && picks.length < 4) toast(`${wave - 1}웨이브 클리어. 길게 눌러 증강체를 고를 차례`); if (wave === 15) toast('보스 웨이브'); setHud(); }
  }

  // world reacts
  const target = GRASS.clone().lerp(FROST, Math.min(aug.ice * .32, .8)); if (aug.fire) target.lerp(SCORCH, Math.min(aug.fire * .12, .3));
  topMat.color.lerp(target, .02);
  if (aug.ice) { snowT -= raw; if (snowT <= 0) { snowT = .05 / aug.ice; burst(new THREE.Vector3(rnd(-9, 9), 6, rnd(-3, 3)), 0xeaf7ff, 1, .3, 3.2, -1); parts[parts.length - 1].v.set(rnd(-.2, .2), -1.6, rnd(-.2, .2)); } }
  if (aug.fire) { emberT -= raw; if (emberT <= 0) { emberT = .07 / aug.fire; burst(new THREE.Vector3(rnd(-9, 9), Y0 + .2, rnd(-2.8, 2.8)), 0xffa14a, 1, .2, 2.2, 1); const q2 = parts[parts.length - 1]; q2.v.set(rnd(-.2, .2), 1.4, rnd(-.2, .2)); q2.g = 0; } }
  world.position.y = Math.sin(t * .8) * .1;

  controls.update(); renderer.render(scene, camera); requestAnimationFrame(tick);
}
setHud(); tick();
setTimeout(() => toast('길게 누르면 첫 증강체를 고를 수 있어요'), 2500);

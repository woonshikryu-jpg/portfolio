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
scene.fog = new THREE.Fog(0x16283a, 30, 70);
const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 200);
camera.position.set(17, 13, 19);
const controls = new OrbitControls(camera, cvs);
controls.target.set(0, 0.2, 0);
controls.enableDamping = true; controls.dampingFactor = 0.06;
controls.enablePan = false; controls.enableZoom = false;
controls.minPolarAngle = 0.55; controls.maxPolarAngle = 1.22;
controls.autoRotate = true; controls.autoRotateSpeed = 0.35;

// lights
scene.add(new THREE.HemisphereLight(0xcfe3ff, 0x40302a, 1.15));
const sun = new THREE.DirectionalLight(0xffe0b5, 2.6);
sun.position.set(10, 16, 6); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10, near: 1, far: 50 });
sun.shadow.bias = -0.0008; sun.shadow.normalBias = 0.03;
scene.add(sun);
const rim = new THREE.DirectionalLight(0x7fc8ff, 1.2); rim.position.set(-12, 6, -10); scene.add(rim);

// helpers
const rnd = (a, b) => a + Math.random() * (b - a);
function jitter(geo, amt, keepTop) {
  const p = geo.attributes.position, v = new THREE.Vector3(), seen = new Map();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const k = v.x.toFixed(3) + ',' + v.y.toFixed(3) + ',' + v.z.toFixed(3);
    if (!seen.has(k)) seen.set(k, [rnd(-amt, amt), keepTop && v.y > 0 ? 0 : rnd(-amt, amt), rnd(-amt, amt)]);
    const d = seen.get(k); p.setXYZ(i, v.x + d[0], v.y + d[1], v.z + d[2]);
  }
  geo.computeVertexNormals(); return geo;
}
const flat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, flatShading: true, roughness: .9, ...o });

// island
const island = new THREE.Group(); scene.add(island);
const GRASS = new THREE.Color(0x86ad5e), FROST = new THREE.Color(0xd6ecf5), SCORCH = new THREE.Color(0x8a6a44);
const topMat = flat(GRASS.clone());
const top = new THREE.Mesh(jitter(new THREE.CylinderGeometry(6, 5.8, .7, 11, 1), .18, true), topMat);
top.receiveShadow = true; top.castShadow = true; island.add(top);
const edge = new THREE.Mesh(jitter(new THREE.CylinderGeometry(5.85, 5.4, 1.1, 11, 1), .2), flat(0x9b8164));
edge.position.y = -.85; edge.receiveShadow = true; island.add(edge);
const under = new THREE.Mesh(jitter(new THREE.ConeGeometry(5.4, 6.5, 11, 4), .45), flat(0x6e5d52));
under.rotation.x = Math.PI; under.position.y = -4.6; island.add(under);
// sand ring path
const path = new THREE.Mesh(new THREE.RingGeometry(2.1, 2.9, 22, 1), flat(0xc9b38a));
path.rotation.x = -Math.PI / 2; path.position.y = .36; path.receiveShadow = true; island.add(path);
// trees + rocks
const treeMats = [flat(0x4f8a4b), flat(0x3f7845), flat(0x6a9a4a)];
for (let i = 0; i < 11; i++) {
  const a = i / 11 * Math.PI * 2 + rnd(-.2, .2), r = rnd(4.1, 5.2), g = new THREE.Group();
  const s = rnd(.7, 1.15);
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(.09, .13, .6, 5), flat(0x6b4b35)); trunk.position.y = .3;
  const c1 = new THREE.Mesh(jitter(new THREE.ConeGeometry(.6, 1.2, 6), .06), treeMats[i % 3]); c1.position.y = 1;
  const c2 = new THREE.Mesh(jitter(new THREE.ConeGeometry(.45, .9, 6), .05), treeMats[(i + 1) % 3]); c2.position.y = 1.55;
  [trunk, c1, c2].forEach(m => { m.castShadow = true; g.add(m); });
  g.scale.setScalar(s); g.position.set(Math.cos(a) * r, .35, Math.sin(a) * r); g.rotation.y = rnd(0, 6);
  if (i % 3 === 1) continue; island.add(g);
}
for (let i = 0; i < 9; i++) {
  const a = rnd(0, 6.28), r = rnd(3.3, 5.3);
  const m = new THREE.Mesh(jitter(new THREE.DodecahedronGeometry(rnd(.18, .42), 0), .05), flat(0x9a948c));
  m.position.set(Math.cos(a) * r, .4, Math.sin(a) * r); m.castShadow = true; island.add(m);
}
// floating rocks
const floaters = [];
for (let i = 0; i < 5; i++) {
  const m = new THREE.Mesh(jitter(new THREE.DodecahedronGeometry(rnd(.22, .45), 0), .12), flat(0x7d6b5e));
  const a = i / 5 * 6.28 + .4, r = rnd(7, 8.5);
  m.position.set(Math.cos(a) * r, rnd(-5, -2.5), Math.sin(a) * r); m.userData = { y: m.position.y, p: rnd(0, 6) };
  scene.add(m); floaters.push(m);
}
// core crystal (주인공 자리)
const ped = new THREE.Mesh(jitter(new THREE.CylinderGeometry(.75, .95, .55, 7), .04), flat(0xb7ab98));
ped.position.y = .62; ped.castShadow = true; ped.receiveShadow = true; island.add(ped);
const coreMat = new THREE.MeshStandardMaterial({ color: 0xfff1d0, emissive: 0xffc870, emissiveIntensity: 1.1, flatShading: true, roughness: .25, metalness: .1 });
const core = new THREE.Mesh(new THREE.OctahedronGeometry(.55, 0), coreMat);
core.scale.y = 1.6; core.position.y = 2.0; core.castShadow = true; island.add(core);
const coreLight = new THREE.PointLight(0xffc870, 6, 9, 1.6); coreLight.position.y = 2; island.add(coreLight);
const halo = new THREE.Mesh(new THREE.RingGeometry(.95, 1.05, 40), new THREE.MeshBasicMaterial({ color: 0xffd58a, transparent: true, opacity: .55, side: THREE.DoubleSide }));
halo.rotation.x = -Math.PI / 2; halo.position.y = .92; island.add(halo);

// enemies
const enemies = [];
const eGeo = new THREE.IcosahedronGeometry(.46, 0);
function spawn(boss) {
  const a = rnd(0, 6.28), r = boss ? 5 : rnd(4.6, 5.4);
  const mat = flat(boss ? 0x6a2a3a : 0x4b3a6e, { emissive: 0x000000 });
  const m = new THREE.Mesh(eGeo, mat); m.castShadow = true;
  const s = boss ? 2.4 : rnd(.8, 1.05); m.scale.setScalar(s);
  m.position.set(Math.cos(a) * r, .38 + .46 * s, Math.sin(a) * r);
  const eye = new THREE.Mesh(new THREE.SphereGeometry(.06, 6, 4), new THREE.MeshBasicMaterial({ color: boss ? 0xff5a6e : 0xffe7a0 }));
  eye.position.set(0, .08, .3); m.add(eye);
  island.add(m);
  enemies.push({ m, hp: boss ? 60 : 3, max: boss ? 60 : 3, sp: boss ? .28 : rnd(.45, .7), burn: 0, chill: 0, frozen: 0, boss, ph: rnd(0, 6), dead: 0, s });
}

// particles
const parts = [];
const pGeo = new THREE.BoxGeometry(.08, .08, .08);
function burst(pos, color, n = 10, spd = 2.5, life = .7, up = 1) {
  for (let i = 0; i < n; i++) {
    const m = new THREE.Mesh(pGeo, new THREE.MeshBasicMaterial({ color, transparent: true }));
    m.position.copy(pos); island.add(m);
    parts.push({ m, v: new THREE.Vector3(rnd(-1, 1), rnd(.2, 1) * up, rnd(-1, 1)).multiplyScalar(spd), life, t: 0, g: up > 0 ? -4 : 0 });
  }
}
const rings = [];
function ring(pos, color, size = 2) {
  const m = new THREE.Mesh(new THREE.RingGeometry(.8, 1, 40), new THREE.MeshBasicMaterial({ color, transparent: true, side: THREE.DoubleSide }));
  m.rotation.x = -Math.PI / 2; m.position.set(pos.x, .42, pos.z); island.add(m); rings.push({ m, t: 0, size });
}

// projectiles
const shots = [];
function fire(target) {
  const col = aug.ice && aug.fire ? 0xffffff : aug.ice ? 0x8fe3ff : aug.fire ? 0xff8a3d : 0xffe3a0;
  const len = aug.pierce ? 1.1 : .22;
  const m = new THREE.Mesh(new THREE.BoxGeometry(.13, .13, len), new THREE.MeshBasicMaterial({ color: col }));
  const from = core.position.clone(); m.position.copy(from);
  const to = target.m.position.clone(); const dir = to.sub(from).normalize();
  m.lookAt(m.position.clone().add(dir)); island.add(m);
  shots.push({ m, dir, life: 1.6, hits: new Set(), left: aug.pierce ? 2 + aug.pierce : 1 });
}

// augments
const aug = { fire: 0, ice: 0, pierce: 0 };
const picks = [];
const CARD = {
  fire: { n: '불씨', k: '속성 효과', d: '모든 공격에 화상, 3번 쌓이면 폭발', ic: '<path d="M12 22c4.4 0 7-2.9 7-6.6 0-3.5-2.4-5.4-3.6-8.4-.6 2.2-1.6 3.3-2.9 3.9C12.9 7.6 11.4 4.4 8.6 2c.4 3.6-1.3 5.9-2.6 7.7C4.9 11.3 5 13 5 15.4 5 19.1 7.6 22 12 22z"/>', c: '#ff8a3d' },
  ice: { n: '서리 칼날', k: '속성 효과', d: '냉기가 3번 쌓이면 적이 얼어붙는다', ic: '<path d="M12 2v20M3.3 7l17.4 10M20.7 7L3.3 17M12 2l-2.5 2.5M12 2l2.5 2.5M12 22l-2.5-2.5M12 22l2.5-2.5"/>', c: '#8fe3ff' },
  pierce: { n: '꿰뚫는 화살', k: '공격 모양', d: '공격이 적을 관통해 뒤의 적까지 맞힌다', ic: '<path d="M3 12h16M13 6l6 6-6 6M3 7l4 5-4 5"/>', c: '#ffe3a0' }
};
const svg = p => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;

// game state
let wave = 1, kills = 0, spawnT = 0, fireT = 0, timeScale = 1, bossOut = false, picker = false;
const WAVE_KILLS = 6, PICK_WAVES = [1, 3, 7, 11];
function setHud() {
  $('#wv').textContent = wave === 15 ? '보스' : wave;
  $('#chips').innerHTML = picks.map(k => `<span style="color:${CARD[k].c}">${svg(CARD[k].ic)}</span>`).join('') + '<i></i>'.repeat(4 - picks.length);
  const due = picks.length < 4 && wave >= PICK_WAVES[picks.length];
  document.body.classList.toggle('due', due && !picker);
}

// picker UI
function openPicker() {
  if (picks.length >= 4) { toast('이번 전투의 증강체 4장을 모두 골랐어요'); return; }
  picker = true; controls.autoRotate = false; document.body.classList.add('pick');
  $('#pk-n').textContent = `증강체 선택  ${picks.length + 1} / 4`;
  $('#cards').innerHTML = ['fire', 'ice', 'pierce'].map(k => {
    const c = CARD[k], lv = aug[k] ? ` <em>Lv ${aug[k] + 1}</em>` : '';
    return `<button class="cd" data-k="${k}" style="--c:${c.c}"><span class="r">희귀</span><span class="kk">${c.k}</span><span class="ic">${svg(c.ic)}</span><b>${c.n}${lv}</b><p>${c.d}</p></button>`;
  }).join('');
  setHud();
}
function choose(k) {
  aug[k]++; picks.push(k); picker = false; document.body.classList.remove('pick');
  controls.autoRotate = true;
  const col = new THREE.Color(CARD[k].c);
  coreMat.emissive.copy(col); coreLight.color.copy(col); halo.material.color.copy(col);
  burst(core.position, col, 40, 5, 1.1, 1); ring(core.position, col, 6);
  let msg = `${CARD[k].n} 적용: ${CARD[k].d}`;
  if (aug.fire && aug.ice && (k === 'fire' || k === 'ice') && !aug._steam) { aug._steam = 1; msg = '원소 반응 열림: 얼어붙은 적에게 화상이 터지면 증기 폭발'; }
  toast(msg); setHud();
}
$('#cards').addEventListener('click', e => { const b = e.target.closest('.cd'); if (b) choose(b.dataset.k); });
$('#pk-x').addEventListener('click', () => { picker = false; document.body.classList.remove('pick'); controls.autoRotate = true; setHud(); });
let toastT;
function toast(t) { const el = $('#toast'); el.textContent = t; el.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('on'), 3200); }

// hold interaction
let hold = null;
const holdEl = $('#hold');
cvs.addEventListener('pointerdown', e => { if (picker) return; hold = { x: e.clientX, y: e.clientY, t: performance.now() }; holdEl.style.left = e.clientX + 'px'; holdEl.style.top = e.clientY + 'px'; });
addEventListener('pointermove', e => { if (hold && Math.hypot(e.clientX - hold.x, e.clientY - hold.y) > 8) { hold = null; holdEl.classList.remove('on'); } });
addEventListener('pointerup', () => { hold = null; holdEl.classList.remove('on'); holdEl.style.setProperty('--p', 0); });
$('#hint-hold').addEventListener('click', openPicker);

// resize
function resize() {
  const w = innerWidth, h = innerHeight;
  renderer.setSize(w, h, false); camera.aspect = w / h; camera.fov = w / h < .8 ? 54 : 32;
  if (w > 900) camera.setViewOffset(w, h, -w * 0.17, 0, w, h); else camera.clearViewOffset();
  camera.updateProjectionMatrix();
}
addEventListener('resize', resize); resize();

// loop
const clock = new THREE.Clock(); let snowT = 0, emberT = 0;
const tmp = new THREE.Vector3();
function tick() {
  const raw = Math.min(clock.getDelta(), .05);
  timeScale += ((picker ? .08 : 1) - timeScale) * .1;
  const dt = raw * timeScale, t = clock.elapsedTime;

  if (hold) {
    const p = Math.min((performance.now() - hold.t - 150) / 650, 1);
    if (p > 0) { holdEl.classList.add('on'); holdEl.style.setProperty('--p', p); }
    if (p >= 1) { hold = null; holdEl.classList.remove('on'); openPicker(); }
  }

  // spawn
  spawnT -= dt;
  const alive = enemies.filter(e => !e.dead).length;
  if (wave < 15 && spawnT <= 0 && alive < 7) { spawn(false); spawnT = Math.max(.45, 1.2 - wave * .05); }
  if (wave === 15 && !bossOut) { bossOut = true; spawn(true); toast('보스 등장: 15웨이브'); }

  // shoot
  fireT -= dt;
  const live = enemies.filter(e => !e.dead);
  if (fireT <= 0 && live.length) {
    live.sort((a, b) => a.m.position.lengthSq() - b.m.position.lengthSq());
    fire(live[0]); fireT = .55 - Math.min(picks.length, 4) * .05;
  }

  // enemies
  for (const e of enemies) {
    if (e.dead) { e.dead += dt; e.m.scale.multiplyScalar(.86); if (e.dead > .4) island.remove(e.m); continue; }
    const slow = e.frozen > 0 ? 0 : 1 - Math.min(e.chill, 2) * .25;
    if (e.frozen > 0) e.frozen -= dt;
    tmp.copy(e.m.position).setY(0);
    const d = tmp.length();
    if (d > 1.5) { tmp.normalize().multiplyScalar(-e.sp * slow * dt); e.m.position.add(tmp); }
    e.m.position.y = .38 + .46 * e.s + (e.frozen > 0 ? 0 : Math.abs(Math.sin(t * 6 + e.ph)) * .18 * e.s);
    e.m.lookAt(0, e.m.position.y, 0);
    const mat = e.m.material;
    mat.color.set(e.frozen > 0 ? 0xbfe8ff : e.boss ? 0x6a2a3a : 0x4b3a6e);
    mat.emissive.set(e.burn ? 0x8a3008 : e.frozen > 0 ? 0x1d4a66 : 0x140c24);
    if (e.burn && Math.random() < dt * 8) burst(e.m.position, 0xff7a2a, 1, .8, .5, 1);
  }

  // shots
  for (let i = shots.length - 1; i >= 0; i--) {
    const s = shots[i]; s.m.position.addScaledVector(s.dir, 14 * dt); s.life -= dt;
    for (const e of enemies) {
      if (e.dead || s.hits.has(e)) continue;
      if (s.m.position.distanceTo(e.m.position) < .45 * e.s) {
        s.hits.add(e); hit(e); s.left--;
        if (s.left <= 0) { s.life = 0; break; }
      }
    }
    if (s.life <= 0) { island.remove(s.m); shots.splice(i, 1); }
  }

  // particles
  for (let i = parts.length - 1; i >= 0; i--) {
    const p = parts[i]; p.t += dt; p.v.y += p.g * dt; p.m.position.addScaledVector(p.v, dt);
    p.m.material.opacity = 1 - p.t / p.life; p.m.rotation.x += dt * 4;
    if (p.t >= p.life) { island.remove(p.m); parts.splice(i, 1); }
  }
  for (let i = rings.length - 1; i >= 0; i--) {
    const r = rings[i]; r.t += dt * 1.6; r.m.scale.setScalar(1 + r.t * r.size); r.m.material.opacity = 1 - r.t;
    if (r.t >= 1) { island.remove(r.m); rings.splice(i, 1); }
  }

  // world reacts to picks
  const target = GRASS.clone().lerp(FROST, Math.min(aug.ice * .32, .8));
  if (aug.fire) target.lerp(SCORCH, Math.min(aug.fire * .12, .3));
  topMat.color.lerp(target, .02);
  if (aug.ice) { snowT -= raw; if (snowT <= 0) { snowT = .06 / aug.ice; burst(new THREE.Vector3(rnd(-6, 6), 6, rnd(-6, 6)), 0xeaf7ff, 1, .3, 3.2, -1); parts[parts.length - 1].v.set(rnd(-.2, .2), -1.6, rnd(-.2, .2)); } }
  if (aug.fire) { emberT -= raw; if (emberT <= 0) { emberT = .08 / aug.fire; const a = rnd(0, 6.28), r = rnd(1, 5); burst(new THREE.Vector3(Math.cos(a) * r, .5, Math.sin(a) * r), 0xffa14a, 1, .2, 2.2, 1); const q = parts[parts.length - 1]; q.v.set(rnd(-.2, .2), 1.4, rnd(-.2, .2)); q.g = 0; } }

  core.rotation.y += raw * 1.2; core.position.y = 2 + Math.sin(t * 2) * .12;
  halo.scale.setScalar(1 + Math.sin(t * 3) * .05);
  island.position.y = Math.sin(t * .8) * .15;
  floaters.forEach(f => { f.position.y = f.userData.y + Math.sin(t * .9 + f.userData.p) * .35; f.rotation.y += raw * .2; });

  controls.update();
  renderer.render(scene, camera);
  requestAnimationFrame(tick);
}
function hit(e) {
  e.hp -= 1 + (aug.pierce ? .3 : 0);
  burst(e.m.position, aug.ice ? 0xbfefff : aug.fire ? 0xffa14a : 0xfff0c8, 4, 1.8, .4, 1);
  if (aug.fire) { e.burn++; if (e.burn >= 3) { e.burn = 0; const steam = aug.ice && e.frozen > 0; e.hp -= steam ? 4 : 2; burst(e.m.position, steam ? 0xffffff : 0xff6a1a, steam ? 26 : 16, steam ? 4 : 3, .8, 1); ring(e.m.position, steam ? 0xffffff : 0xff6a1a, steam ? 3 : 2); for (const o of enemies) if (o !== e && !o.dead && o.m.position.distanceTo(e.m.position) < 1.6) o.hp -= 1; } }
  if (aug.ice) { e.chill++; if (e.chill >= 3 && e.frozen <= 0) { e.frozen = 1.2 + aug.ice * .4; e.chill = 0; burst(e.m.position, 0xd8f4ff, 10, 1.5, .6, 1); } }
  for (const o of enemies) if (!o.dead && o.hp <= 0) kill(o);
}
function kill(e) {
  e.dead = .001; kills++;
  burst(e.m.position, e.boss ? 0xff6a7a : 0x8f7bb0, e.boss ? 40 : 10, e.boss ? 5 : 2.6, .8, 1);
  if (e.boss) { toast('보스 처치: 고른 증강체로 끝까지 바뀐 전투'); setTimeout(reset, 2600); return; }
  if (wave < 15 && kills >= WAVE_KILLS) { kills = 0; wave++; if (PICK_WAVES.includes(wave) && picks.length < 4) toast(`${wave}웨이브를 깼어요. 길게 눌러 증강체를 고를 차례`); }
  setHud();
}
function reset() {
  wave = 1; kills = 0; bossOut = false; picks.length = 0; aug.fire = aug.ice = aug.pierce = 0; aug._steam = 0;
  coreMat.emissive.set(0xffc870); coreLight.color.set(0xffc870); halo.material.color.set(0xffd58a);
  enemies.forEach(e => island.remove(e.m)); enemies.length = 0; setHud();
}
setHud(); tick();
setTimeout(() => toast('길게 누르면 첫 증강체를 고를 수 있어요'), 2500);

import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
const rnd = (a, b) => a + Math.random() * (b - a);
const flat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, flatShading: true, roughness: .55, ...o });
const smooth = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .35, metalness: .05, ...o });
const skin = smooth(0xf6cfa8);
function eyes(g, y, x = .17) { for (const z of [-.065, .065]) { const e = new THREE.Mesh(new THREE.SphereGeometry(.03, 12, 8), new THREE.MeshBasicMaterial({ color: 0x1b1b22 })); e.position.set(x, y, z); g.add(e); } }
function head(g, y) { const h = new THREE.Mesh(new THREE.SphereGeometry(.2, 32, 20), skin); h.position.y = y; h.castShadow = true; g.add(h); eyes(g, y + .02); }
function legs(g, col) { for (const z of [-.08, .08]) { const l = new THREE.Mesh(new THREE.CapsuleGeometry(.05, .14, 6, 12), smooth(col)); l.position.set(0, .14, z); g.add(l); } }
function knight() {
  const g = new THREE.Group(); legs(g, 0x3b3f4a);
  const b = new THREE.Mesh(new THREE.CapsuleGeometry(.2, .18, 8, 20), smooth(0x3f74e0, { metalness: .35, roughness: .3 })); b.position.y = .46; g.add(b);
  head(g, .82);
  const helm = new THREE.Mesh(new THREE.SphereGeometry(.225, 32, 16, 0, Math.PI * 2, 0, 1.35), smooth(0xd9dee8, { metalness: .7, roughness: .25 })); helm.position.y = .86; g.add(helm);
  const plume = new THREE.Mesh(new THREE.ConeGeometry(.05, .24, 12), smooth(0xf0445e)); plume.position.set(-.02, 1.12, 0); g.add(plume);
  const arm = new THREE.Group(); arm.position.set(.02, .55, .28); arm.rotation.set(.55, 0, -.25); g.add(arm);
  const sw = new THREE.Mesh(new THREE.BoxGeometry(.05, .75, .11), smooth(0xf2f5fa, { metalness: .8, roughness: .15 })); sw.position.y = .36; arm.add(sw);
  const gd = new THREE.Mesh(new THREE.BoxGeometry(.07, .06, .3), smooth(0xffc93c, { metalness: .6 })); arm.add(gd);
  const sh = new THREE.Mesh(new THREE.CylinderGeometry(.21, .21, .06, 32), smooth(0x2a4fa8)); sh.rotation.x = Math.PI / 2; sh.position.set(.1, .48, -.27); g.add(sh);
  const em = new THREE.Mesh(new THREE.CylinderGeometry(.08, .08, .07, 5), smooth(0xffc93c)); em.rotation.x = Math.PI / 2; em.position.set(.1, .48, -.3); g.add(em);
  return g;
}
function slime(col, s = 1, boss) {
  const g = new THREE.Group();
  const geo = new THREE.SphereGeometry(.4, 48, 32); geo.scale(1, .78, 1); geo.translate(0, .3, 0);
  const m = new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({ color: col, roughness: .18, clearcoat: 1, clearcoatRoughness: .15, sheen: .4 })); g.add(m);
  const hl = new THREE.Mesh(new THREE.SphereGeometry(.09, 16, 12), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .7 })); hl.scale.set(1.4, .7, 1); hl.position.set(.12, .52, -.16); g.add(hl);
  for (const z of [-.11, .11]) { const e = new THREE.Mesh(new THREE.SphereGeometry(.055, 16, 12), new THREE.MeshBasicMaterial({ color: 0x1b1b22 })); e.position.set(.33, .36, z); g.add(e); const w = new THREE.Mesh(new THREE.SphereGeometry(.018, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff })); w.position.set(.38, .38, z + .015); g.add(w); }
  if (boss) { const cr = new THREE.Mesh(new THREE.CylinderGeometry(.16, .2, .16, 5, 1, true), smooth(0xffc93c, { metalness: .7, roughness: .2, side: THREE.DoubleSide })); cr.position.y = .66; g.add(cr); }
  g.scale.setScalar(s); return g;
}
const ICON = { fire: 'M12 22c4.4 0 7-2.9 7-6.6 0-3.5-2.4-5.4-3.6-8.4-.6 2.2-1.6 3.3-2.9 3.9C12.9 7.6 11.4 4.4 8.6 2c.4 3.6-1.3 5.9-2.6 7.7C4.9 11.3 5 13 5 15.4 5 19.1 7.6 22 12 22z', ice: 'M12 2v20M3.3 7l17.4 10M20.7 7L3.3 17M12 2l-2.5 2.5M12 2l2.5 2.5M12 22l-2.5-2.5M12 22l2.5-2.5', pierce: 'M3 12h16M13 6l6 6-6 6M3 7l4 5-4 5' };
function cardTex(k, name, col) {
  const c = document.createElement('canvas'); c.width = 360; c.height = 500; const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 500); gr.addColorStop(0, '#ffffff'); gr.addColorStop(1, '#eef4ff'); g.fillStyle = gr; g.fillRect(0, 0, 360, 500);
  g.fillStyle = '#4FB6FF'; g.beginPath(); g.roundRect(26, 26, 82, 40, 20); g.fill(); g.fillStyle = '#fff'; g.font = '800 24px Pre, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('희귀', 67, 47);
  g.fillStyle = col + '22'; g.beginPath(); g.arc(180, 205, 92, 0, Math.PI * 2); g.fill();
  g.save(); g.translate(180, 205); g.scale(5.2, 5.2); g.translate(-12, -12); g.strokeStyle = col; g.lineWidth = 2; g.lineCap = g.lineJoin = 'round'; g.stroke(new Path2D(ICON[k])); g.restore();
  g.fillStyle = '#1F3150'; g.font = '800 44px Pre, sans-serif'; g.fillText(name, 180, 385);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
function card(k, name, col) {
  const g = new THREE.Group(); const W = .72, H = 1, D = .06;
  const shape = new THREE.Shape(); const r = .07; shape.moveTo(-W / 2 + r, -H / 2); shape.lineTo(W / 2 - r, -H / 2); shape.quadraticCurveTo(W / 2, -H / 2, W / 2, -H / 2 + r); shape.lineTo(W / 2, H / 2 - r); shape.quadraticCurveTo(W / 2, H / 2, W / 2 - r, H / 2); shape.lineTo(-W / 2 + r, H / 2); shape.quadraticCurveTo(-W / 2, H / 2, -W / 2, H / 2 - r); shape.lineTo(-W / 2, -H / 2 + r); shape.quadraticCurveTo(-W / 2, -H / 2, -W / 2 + r, -H / 2);
  const body = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: D, bevelEnabled: true, bevelThickness: .015, bevelSize: .015, bevelSegments: 4 }), smooth(0x1F3150, { metalness: .2 })); body.position.z = -D / 2; g.add(body);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(W - .06, H - .06), new THREE.MeshStandardMaterial({ map: cardTex(k, name, col), roughness: .5 })); face.position.z = D / 2 + .017; g.add(face);
  return g;
}
function coin() { const m = new THREE.Mesh(new THREE.CylinderGeometry(.12, .12, .04, 40), smooth(0xffc93c, { metalness: .8, roughness: .2, emissive: 0x332200 })); return m; }
function crystal(col) { const m = new THREE.Mesh(new THREE.OctahedronGeometry(.3, 0), new THREE.MeshPhysicalMaterial({ color: col, roughness: .05, transmission: .2, clearcoat: 1, flatShading: true, emissive: col, emissiveIntensity: .25 })); m.scale.y = 1.6; return m; }

function setup(w, h, fov = 28) {
  const r = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); r.setSize(w, h); r.setPixelRatio(1); r.outputColorSpace = THREE.SRGBColorSpace; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.1; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
  const s = new THREE.Scene(); const pm = new THREE.PMREMGenerator(r); s.environment = pm.fromScene(new RoomEnvironment(), .04).texture; s.environmentIntensity = .38; s.add(new THREE.HemisphereLight(0xffffff, 0x8aa0c0, 1.2));
  const k = new THREE.DirectionalLight(0xffffff, 2.4); k.position.set(4, 6, 5); k.castShadow = true; k.shadow.mapSize.set(2048, 2048); Object.assign(k.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4 }); s.add(k);
  const f = new THREE.DirectionalLight(0xbfe2ff, 1.2); f.position.set(-5, 2, 3); s.add(f);
  const b = new THREE.DirectionalLight(0xffe6c0, 1.4); b.position.set(-2, 3, -5); s.add(b);
  const c = new THREE.PerspectiveCamera(fov, w / h, .1, 100); return { r, s, c };
}
const out = {};
function shot(name, w, h, build, cam, look) {
  const { r, s, c } = setup(w, h); build(s); c.position.set(...cam); c.lookAt(...look);
  s.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  r.render(s, c); out[name] = r.domElement.toDataURL('image/png'); r.dispose();
}
// hero composition: knight + 3 floating cards + slimes
shot('hero', 1400, 1100, s => {
  const k = knight(); k.scale.setScalar(2.3); k.rotation.y = -Math.PI / 2 + .55; k.position.set(-.1, -1.1, .4); s.add(k);
  const cards = [['fire', '불씨', '#FF7A2E'], ['ice', '서리 칼날', '#2EA8F0'], ['pierce', '꿰뚫는 화살', '#F2B90F']];
  cards.forEach(([kk, n, col], i) => { const c = card(kk, n, col); c.scale.setScalar(i === 1 ? 1.25 : 1.05); c.position.set(-1.4 + i * 1.35, 1.25 + (i === 1 ? .35 : 0), -1.2 + (i === 1 ? .4 : 0)); c.rotation.set(.05, (1 - i) * .35, (1 - i) * .08); s.add(c); });
  const sl = [[0x5CC85A, 1.6, 1.9, -1.0, .2], [0x38B6D6, 1.1, -1.9, -1.0, .9], [0xE07AD8, .9, 2.4, -1.05, 1.4], [0xF0445E, 1.0, -2.6, -1.05, -.6]];
  sl.forEach(([col, sc, x, y, z], i) => { const m = slime(col, sc, i === 0); m.position.set(x, y, z); m.rotation.y = Math.atan2(z, -x); s.add(m); });
  for (let i = 0; i < 6; i++) { const cn = coin(); cn.position.set(rnd(-1.5, 1.5), rnd(-.2, .9), rnd(.8, 1.6)); cn.rotation.set(rnd(0, 3), rnd(0, 3), rnd(0, 3)); s.add(cn); }
  const cr = crystal(0x7FD3FF); cr.position.set(2.0, .9, -.8); s.add(cr);
  const sh = new THREE.Mesh(new THREE.CircleGeometry(4, 48), new THREE.ShadowMaterial({ opacity: .18 })); sh.rotation.x = -Math.PI / 2; sh.position.y = -1.1; s.add(sh);
}, [0, 1.4, 10.5], [0, .3, 0]);
shot('slime_g', 600, 520, s => { const m = slime(0x5CC85A, 2.2); m.rotation.y = -Math.PI / 2 + .7; m.position.y = -.9; s.add(m); }, [0, .6, 5], [0, 0, 0]);
shot('slime_b', 600, 520, s => { const m = slime(0x38B6D6, 2.2); m.rotation.y = -Math.PI / 2 - .7; m.position.y = -.9; s.add(m); }, [0, .6, 5], [0, 0, 0]);
shot('slime_boss', 700, 640, s => { const m = slime(0xF0445E, 2.4, true); m.rotation.y = -Math.PI / 2 + .6; m.position.y = -1; s.add(m); }, [0, .8, 5.5], [0, 0, 0]);
shot('card_ice', 500, 600, s => { const c = card('ice', '서리 칼날', '#2EA8F0'); c.scale.setScalar(2.4); c.rotation.set(.12, -.45, .12); s.add(c); }, [0, 0, 6], [0, 0, 0]);
shot('card_fire', 500, 600, s => { const c = card('fire', '불씨', '#FF7A2E'); c.scale.setScalar(2.4); c.rotation.set(-.1, .5, -.14); s.add(c); }, [0, 0, 6], [0, 0, 0]);
shot('knight', 600, 760, s => { const k = knight(); k.scale.setScalar(3); k.rotation.y = -Math.PI / 2 + .55; k.position.y = -1.8; s.add(k); }, [0, .3, 9.5], [0, 0, 0]);
shot('coins', 500, 400, s => { for (let i = 0; i < 9; i++) { const c = coin(); c.scale.setScalar(2.2); c.position.set(rnd(-1, 1), rnd(-.6, .6), rnd(-.4, .4)); c.rotation.set(rnd(0, 3), rnd(0, 3), rnd(0, 3)); s.add(c); } }, [0, 0, 5], [0, 0, 0]);
shot('crystal', 400, 520, s => { const c = crystal(0x7FD3FF); c.scale.set(2.4, 3.8, 2.4); c.rotation.set(.2, .5, .15); s.add(c); }, [0, 0, 5], [0, 0, 0]);
window.__out = out;

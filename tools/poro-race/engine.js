// 포로 경주 엔진 v2 — 시뮬레이션(node)과 프로토타입(브라우저)이 같은 파일을 씀
// 핵심: 기운(배터리처럼 생각) — 직선에서 쓰면 빨라지고 코너에서 찬다. 체력 — 레이스 내내 닳기만 함. 앞에서 바람을 맞으면 많이, 뒤에 붙어 가면 적게 닳고, 결승 직전 남은 체력이 막판 스퍼트가 됨
(function (root) {
  const P = {
    L: 4000, laps: 1, seg: 8, v0: 48, dt: 0.1,   // 한 바퀴 4,000m를 한 번만 돎(코너를 크게, 확실히 꺾이게) · 이전: 한 바퀴 2,000m · 2바퀴 · 기본 속도 초속 48m(맵을 2배로 키우고 속도도 2배 — 속도감)
    apt: { up: 0.1, down: 0.04, cUp: 0.07, cDown: 0.03, home: 0.2, side: 1.6, outK: 0.3 },  // 적성 = 어디서 속도를 더 내나: 직진형은 직선에서 +7% · 코너에서 −3%, 코너형은 반대
    vent: { charge: 12, min: 0.6, k: 1.2, max: 3, burst: 0.1, pass: 0.8 },   // 길막 보상: 막혀 있는 동안 기운이 초당 12씩 참 · 풀리면 막혀 있던 시간 ×1.2초(최대 3초) 동안 +10% 「치고 나가기」, 0.8초는 앞 포로 옆을 밀고 지나감
    energy: { cap: 100, start: 100, boost: 0.08, burst: 0.14, use: 22, charge: 9, cornerCharge: 1.6 },   // 기운: 쓰는 동안 +8%에 남은 기운만큼 최대 +14% 더 · 초당 22 소모 · 코너에서 초당 9 충전(코너형 ×1.6)
    slip: { gap: 25, bonus: 0.12, wind: 0.02, side: 2, windV: 0.08 },   // 직선 바람: 맞는 바람만큼 속도 −(8% × 바람) — 1위 −8% · 바깥 혼자 −5.6% · 무리 뒤 −2.4%(뒤에 숨은 포로가 직선에서 더 빠름) // 슬립스트림: 직선에서 같은 줄 앞 포로 12m 안쪽이면 +10% · 맨 앞은 맞바람 −4%
    accel: 0.22,                                            // 속도 변화는 부드럽게
    track: { start: 30, narrow: 14, taper: [30, 160] },       // 길 폭: 출발선만 8마리가 나란히(24), 그 뒤로 서킷마다 3~4마리 폭으로 좁아짐
    body: { len: 3.4, wid: 2.4, side: 7 },                  // 포로 크기 · 옆으로 비키는 속도(초당)
    cheer: { hp: 0, cap: 1.6, front: 0.3, wind: 0, draft: 0, squeeze: 0, side: 0 },   // 응원은 경주 결과에 영향 없음(중계 카메라 출연 비중만 바꿈) — 값은 0
    hp: { pow: 1.2, zoneSlip: 0.5, tire: 0.4, tireHp: 60, wWind: 0.6, windIn: 0.3, windOut: 0.7, shelter: 14, shelterW: 3.5, fatHp: 45, sprint: 0.7, boost: 0.5, start: 100, lap2: 0.1, lap2At: 0.55, burn: 1.3, far: 40, minPace: 0.05, curve: 1, low: 40, fade: 0.06, kick: 260, kickUse: 6,
      style: { '선두': { pace: 0.55, kick: 260, k: 1.35 }, '추격': { pace: 0.8, kick: 260, k: 1.2 }, '중위': { pace: 0.5, kick: 300, k: 1.15, sq: 1.2 }, '후미': { pace: 0.45, kick: 380, k: 1 } } },
    // 체력(100점, 회복 없음): 1초에 1.3 × (바람 60% + 성격 페이스 40%) — 바람: 맨 앞 1 · 옆이 트인 자리 0.7 · 다른 포로 뒤에 붙음 0.3, 기운을 쓰면 바람만큼 더 닳음
    //   성격 페이스: 선두 0.55 · 추격 0.8 · 중위 0.6 · 후미 0.45 · 후반(경주 55%부터) 체력 45점 아래면 최대 −10% 지침 · 0이면 기운도 못 씀
    //   결승 직선 = 막판 스퍼트: 속도 ×(1 + 0.45 × 성격 세기 × 그날 막판 컨디션(0.3~1.7) × 체력/100), 결승선에서 체력 · 기운 0
    squeeze: { narrow: 0, kick: 2, nunchi: 0.6, base: 0.2, grow: 0.6, good: 1.6, bad: 0.6, cheer: 0, cost: 15, time: 1.1, slow: 0.04 },
    // 비집기: 막혀 있으면 초당 (0.2 + 막힌 시간×0.6) 확률로 앞 포로 옆을 비집고 나감 · 지금 구간이 적성(직선=직진형, 코너=코너형)이면 ×1.6, 아니면 ×0.6
    //         응원 기세 ×(1+0.6×기세) · 남은 기운이 많을수록 · 스퍼트 중 ×2 · 중위는 ×1.8(틈을 잘 봄), 대가도 ×0.6 · 대가는 기운 28(속도는 1.1초 동안 −4%만)
    snack: 30,                                             // (기획에서 뺀 기능 — 함수만 남겨 둠)
    target: { '선두': 0, '추격': 5, '중위': 8, '후미': 16 }, luck: 0.35, pack: { k: 0.12, range: 6 }, final: 260, dash: { until: 0.08, k: 0.06 }, lane: { k: 1.6 },   // 결승 260m 전부터는 누구나 기운 · 체력을 결승선에서 0이 되게 다 쏟음 · 선두는 출발 8% 동안 +6% 대시 · 성격마다 좋아하는 자리로 옆 이동
    inside: { k: 1, max: 0.2, look: 50, minK: 1 / 400, w: { '선두': 0.9, '추격': 0.8, '중위': 0.6, '후미': 0.5 } },   // 인코스: 코너 안쪽은 도는 길이 짧아 같은 힘으로 더 앞으로 감(반지름 R에서 안쪽 y m → 길이 ×(1 − y/R)). 코너가 다가오면 성격마다 안쪽을 파고드는 정도(길 폭 절반 대비)
    form: 0.02, swing: 0.02, noise: 0.015,   // 같은 포로 종족이라 타고난 차이는 작게(판마다 ±2%, 후반 ±2%) — 승부는 바람 · 체력 · 결승 직선의 막판 컨디션
    lose: 15, backAt: 0.8, back: { follow: 22, keep: 30 }, nunchiE: 50
  };
  // 성격 = 기운을 언제 쓰는가(경주 진행도 prog, 남은 기운 e)
  const STRAT = {
    '선두': (prog, e) => prog < .5 ? e > 0 : e > 50,         // 처음부터 다 쓰며 달아남
    '추격': (prog, e) => e > 45,                              // 직선마다 조금씩, 늘 반쯤 남김
    '중위': (prog, e) => prog < .35 ? e >= 99 : e > P.nunchiE, // 초반엔 넘치는 만큼만, 중반부터 남는 만큼 씀
    '후미': (prog, e, gap) => prog >= P.backAt ? e > 0 : gap > P.back.follow ? e > P.back.keep : e >= 99   // 선두 그룹 꼬리(선두와 40m 안)는 놓치지 않게 따라가고, 나머지는 아꼈다가 결승 직전에 몰아 씀
  };
  // ── 서킷: 직선(S 길이) · 코너(C 각도°, 반지름, +왼쪽 −오른쪽). 표시(1)한 두 직선 길이를 풀어 정확히 닫음
  const CIRCUITS = [
    { key: 'fast', name: '고속 서킷', desc: '아주 긴 결승 직선, 크게 휘어 도는 고속 코너 둘 · 길 폭 26m(8마리 나란히)', width: 26, segs: [['S', 4.487], ['C', -110, 2.4], ['S', 1.447, 1], ['C', -70, 1.1], ['S', 2.667], ['C', 50, 1.2], ['C', -100, 1.0], ['S', 2.767, 1], ['C', -130, 2.2]] },
    { key: 'mid', name: '균형 서킷', desc: '크게 꺾이는 헤어핀 하나, 고속 코너 하나, 직선과 코너가 고루 · 길 폭 24m(8마리 나란히)', width: 24, segs: [['S', 4.215], ['C', -90, 1.2], ['S', 3.826, 1], ['C', -150, 0.9], ['S', 0.368, 1], ['C', 80, 1.1], ['C', -110, 2.4], ['S', 1.418], ['C', -90, 1.0]] },
    { key: 'tech', name: '테크니컬 서킷', desc: '좌우로 크게 꺾이는 좁은 코너가 이어지고 고속 코너 하나, 긴 결승 직선 · 길 폭 22m(8마리 나란히)', width: 22, segs: [['S', 8.129], ['C', -100, 0.9], ['C', 80, 0.9], ['S', 5.924], ['C', -150, 0.85], ['S', 2.839], ['C', 110, 0.9], ['C', -120, 0.9], ['S', 5.967, 1], ['C', -60, 2.2], ['S', 7.452, 1], ['C', -120, 0.9]] }
  ];
  function walk(segs, extra) {
    let x = 0, y = 0, a = 0; const pts = [], kinds = [], sgn = [], hs = [];
    segs.forEach(([t, v, r], i) => {
      if (t === 'S') { const L = v + (extra[i] || 0), n = Math.max(2, Math.round(L * 40)); for (let k = 0; k < n; k++) { pts.push([x, y]); kinds.push('S'); hs.push(false); sgn.push(0); x += Math.cos(a) * L / n; y += Math.sin(a) * L / n; } }
      else { const ang = v * Math.PI / 180, L = Math.abs(ang) * r, n = Math.max(3, Math.round(L * 40)), fast = r >= 2; for (let k = 0; k < n; k++) { pts.push([x, y]); kinds.push(fast ? 'F' : 'C'); hs.push(fast); sgn.push(Math.sign(v)); a += ang / n * .5; x += Math.cos(a) * L / n; y += Math.sin(a) * L / n; a += ang / n * .5; } }
    });
    return { pts, kinds, sgn, hs, end: [x, y] };
  }
  const N = 800;
  function buildCircuit(c) {
    const adj = c.segs.map((s, i) => s[0] === 'S' && s[2] === 1 ? i : -1).filter(i => i >= 0);
    const b = walk(c.segs, {}), d1 = walk(c.segs, { [adj[0]]: 1 }), d2 = walk(c.segs, { [adj[1]]: 1 });
    const ax = d1.end[0] - b.end[0], ay = d1.end[1] - b.end[1], bx = d2.end[0] - b.end[0], by = d2.end[1] - b.end[1], det = ax * by - ay * bx;
    const u = (-b.end[0] * by + b.end[1] * bx) / det, v = (-ax * b.end[1] + ay * b.end[0]) / det;
    const w = walk(c.segs, { [adj[0]]: u, [adj[1]]: v }), Pp = w.pts, cum = [0];
    for (let i = 1; i <= Pp.length; i++) { const a = Pp[i - 1], q = Pp[i % Pp.length]; cum.push(cum[i - 1] + Math.hypot(q[0] - a[0], q[1] - a[1])); }
    const Lt = cum[Pp.length]; let pts = [], kinds = [], sgn = [], hs = [], j = 0;
    for (let k = 0; k < N; k++) { const t = k / N * Lt; while (cum[j + 1] < t) j++; const a = Pp[j], q = Pp[(j + 1) % Pp.length], f = (t - cum[j]) / (cum[j + 1] - cum[j] || 1); pts.push([(a[0] + (q[0] - a[0]) * f) / Lt * 8, (a[1] + (q[1] - a[1]) * f) / Lt * 8]); kinds.push(w.kinds[j]); sgn.push(w.sgn[j]); hs.push(w.hs[j]); }
    // 출발 · 결승선을 가장 긴 직선의 끝(다음 코너 바로 앞)에 둠 — 결승 앞 직선 전체가 마지막 추격 구간
    const runs = []; for (let k = 0; k < N; k++) if (kinds[k] !== kinds[(k - 1 + N) % N]) runs.push(k);
    let best = { len: 0, s: 0 }; runs.forEach((s, r) => { const e = runs[(r + 1) % runs.length], len = ((e - s) + N) % N; if (kinds[s] === 'S' && len > best.len) best = { len, s }; });
    const sh = (best.s + best.len - 2) % N, rot = arr => arr.slice(sh).concat(arr.slice(0, sh));
    pts = rot(pts); kinds = rot(kinds); sgn = rot(sgn); hs = rot(hs);
    // 곡률(1/m, 왼쪽으로 꺾이면 +): 인코스 계산용 — 포로의 옆 위치 y도 왼쪽이 +
    const raw = pts.map((b, i) => { const a = pts[(i - 1 + N) % N], q = pts[(i + 1) % N]; let d = Math.atan2(q[1] - b[1], q[0] - b[0]) - Math.atan2(b[1] - a[1], b[0] - a[0]); d = Math.atan2(Math.sin(d), Math.cos(d)); return d / (P.L / N); });
    const kap = raw.map((_, i) => { let t = 0; for (let j = -2; j <= 2; j++) t += raw[(i + j + N) % N]; return t / 5; });
    const rr = []; for (let k = 0; k < N; k++) if (k === 0 || kinds[k] !== kinds[k - 1]) rr.push({ from: k / N * P.L, k: kinds[k], sgn: sgn[k] });
    rr.forEach((r, i) => r.to = i + 1 < rr.length ? rr[i + 1].from : P.L);
    const longest = Math.max(...rr.filter(r => r.k === 'S').map(r => r.to - r.from));
    return { key: c.key, name: c.name, desc: c.desc, width: c.width, pts, kinds, sgn, hs, kap, fastCorners: c.segs.filter(s => s[0] === 'C' && s[2] >= 2).length, runs: rr, curveRatio: kinds.filter(k => k === 'C').length / N, corners: rr.filter(r => r.k === 'C').length, longest, home: rr[rr.length - 1].to - rr[rr.length - 1].from };
  }
  const BUILT = CIRCUITS.map(buildCircuit);
  function rng(seed) { let s = (Math.imul(seed >>> 0 ^ 0x9E3779B9, 0x85EBCA6B) >>> 0) || 1; const f = () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; for (let k = 0; k < 8; k++) f(); return f; }
  function makeCourse(idx) { return BUILT[idx]; }
  function kapAt(course, d) { const x = ((d % P.L) + P.L) % P.L; return course.kap[Math.min(N - 1, Math.floor(x / P.L * N))]; }
  function kapAhead(course, d, len) { let t = 0, n = 0; for (let s = 0; s <= len; s += P.L / N) { t += kapAt(course, d + s); n++; } return t / n; }
  function segAt(course, d) { const x = ((d % P.L) + P.L) % P.L; return course.kinds[Math.min(N - 1, Math.floor(x / P.L * N))]; }
  function newRace(entries, course, seed) {
    const R = rng(seed);
    return { R, course, t: 0, done: false, total: P.L * P.laps, finished: [], passes: 0, leadChanges: 0, lastLead: -1,
      poros: entries.map((e, i) => ({ i, name: e.name, apt: e.apt, style: e.style, d: 0, y: (i - 3.5) * 2.8, ty: (i - 3.5) * 2.8 * .3, blocked: false, passWait: 0, rage: 0, burst: 0, bursts: 0, sq: 0, squeezes: 0, blockT: 0, hp: P.hp.start, kicking: false, kickFrom: null, hpAtKick: null, eSpent: 0, e: P.energy.start, boosting: false, drafting: false, snacked: false,
        fin: null, v: 0, nz: 0, form: 1 + (R() * 2 - 1) * P.form, swung: false, cheerK: 0, cheerHelp: null, snackAt: null, snackGain: 0, rank: i + 1 })) };
  }
  function halfW(d, course) { const T = P.track, n = course ? course.width : T.narrow, k = Math.max(0, Math.min(1, (d - T.taper[0]) / (T.taper[1] - T.taper[0]))); return (T.start + (n - T.start) * k) / 2; }
  function ranks(race) { return race.poros.slice().sort((a, b) => (a.fin ?? 1e9) - (b.fin ?? 1e9) || b.d - a.d); }
  // cheerShare: 포로별 최근 응원 비율(합 1). 없으면 응원 없음
  function step(race, cheerShare) {
    const dt = P.dt, R = race.R, order = ranks(race), E = P.energy;
    const prevRank = race.poros.map(p => p.rank);
    order.forEach((p, k) => p.rank = k + 1);
    const live = race.poros.filter(p => p.fin === null).sort((a, b) => b.d - a.d);
    for (const p of race.poros) {
      if (p.fin !== null) continue;
      const prog = Math.max(0, p.d) / race.total, seg0 = segAt(race.course, p.d), seg = seg0 === 'F' ? 'S' : seg0;   // 고속 코너(F)는 전속력 구간 — 직선처럼 달림
      p.nz += ((R() * 2 - 1) - p.nz) * .15;
      if (!p.swung && prog > .5) { p.swung = true; p.form *= 1 + (R() * 2 - 1) * P.swing; }   // 그날 컨디션은 후반에 한 번 더 출렁임
      let m = p.form * (1 + p.nz * P.noise * 2);
      const inHome = race.total - p.d < race.course.home; const A = P.apt, hk = inHome ? A.home : 1; m *= seg0 === 'S' ? (p.apt === '직진' ? 1 + A.up * hk : 1 - A.down * hk) : (p.apt === '코너' ? 1 + A.cUp : 1 - A.cDown);   // 직선: 직진형 +10% · 코너형 −4% / 코너(고속 코너 포함): 코너형 +7% · 직진형 −3%   // 결승 직선에선 적성 차이가 줄고 남은 힘이 승부를 가름
      { const I = P.inside, kp = kapAt(race.course, Math.max(0, p.d)); if (kp) { let g = kp * p.y * I.k; if (g < 0 && p.apt === '코너') g *= P.apt.outK; m /= 1 - Math.max(-I.max, Math.min(I.max, g)); } }   // 코너형은 바깥 길로 돌아도 손해가 적어 바깥으로 추월 가능   // 인코스: 안쪽은 짧은 길, 바깥쪽은 긴 길
      if (p.burst > 0) { m *= 1 + P.vent.burst; p.burst -= dt; }
      if (p.style === '선두' && prog < P.dash.until) m *= 1 + P.dash.k;   // 선두: 출발하자마자 튀어 나감
      const left = race.total - p.d, allOut = left < race.course.home, tLeft = Math.max(.4, left / Math.max(8, p.v || P.v0));   // 결승선까지 남은 시간(초)   // 길막에서 풀려난 직후: 참았던 만큼 치고 나감
      const ck = cheerShare ? Math.min(P.cheer.cap, (cheerShare[p.i] || 0) * race.poros.length) / P.cheer.cap * (P.cheer.front + (1 - P.cheer.front) * (p.rank - 1) / (race.poros.length - 1)) : 0; p.cheerK = ck; p.cheerHelp = null;   // 응원 기세 0~1
      // 기운: 직선에서 성격 전략대로 쓰면 빨라지고, 코너에서 찬다
      p.boosting = p.e > 0 && p.hp > 0 && (allOut || seg === 'S' && (STRAT[p.style](prog, p.e, Math.max(0, live[0].d - p.d)) || (p.chance && p.e > 25) || (live[0].d - p.d > P.target[p.style] + P.lose && p.e > P.back.keep)));   // 결승 직전엔 누구나 남은 기운을 다 씀   // 앞이 막혔다가 옆이 열리면 아껴 둔 기운으로 치고 나감
      if (p.boosting) { m *= 1 + E.boost + E.burst * p.e / E.cap;   // 기운이 많이 남아 있을수록 더 세게 치고 나감
        const use = allOut ? Math.max(E.use, p.e / tLeft) : E.use; p.eSpent += Math.min(p.e, use * dt); p.e = Math.max(0, p.e - use * dt); }   // 결승 직전엔 결승선에서 0이 되게 남김없이
      if (seg === 'C' && !allOut) p.e = Math.min(E.cap, p.e + E.charge * (p.apt === '코너' ? E.cornerCharge : 1) * dt);   // 코너형은 코너에서 더 빨리 참
      // 슬립스트림: 직선에서 바로 앞 포로 뒤에 붙으면 빨라짐
      let f = null; for (const q of live) { const g = q.d - p.d; if (q !== p && g > 0 && g < P.slip.gap * (1 + P.cheer.draft * ck) && Math.abs(q.y - p.y) < P.body.wid * P.slip.side && (!f || g < f.d - p.d)) f = q; }
      p.drafting = seg === 'S' && !!f;
      // 체력: 바람을 맞는 만큼 닳음. 결승 직전에는 남은 체력을 스퍼트로 씀
      const H = P.hp, HS = H.style[p.style], kd = race.course.home;   // 막판 스퍼트 = 결승 앞 직선 전체
      const zone = left < kd; p.kicking = zone && p.hp > 0;
      if (zone && p.kickFrom === null) { p.kickFrom = p.rank; p.hpAtKick = p.hp; p.luck = 1 - P.luck + R() * 2 * P.luck; }   // 결승 직선 컨디션: 그날 막판에 힘이 얼마나 붙는지는 아무도 모름   // 스퍼트 구간에 들어설 때의 순위 · 체력
      if (p.kicking) {
        const hk = p.hpAtKick, fz = Math.min(1, 1 - left / kd);   // 결승 직선을 얼마나 왔나(0~1)
        m *= (1 + H.sprint * HS.k * p.luck * Math.pow(hk / H.start, H.pow)) * (1 - H.tire * Math.max(0, H.tireHp - hk) / H.tireHp * fz);   // 아껴 둔 체력만큼 끝까지 밀고 나감 · 바람을 맞느라 체력이 빠진 포로는 직선 뒤쪽으로 갈수록 처짐
        p.hp = Math.max(0, p.hp - p.hp / tLeft * dt); }   // 스퍼트 구간: 남은 체력을 결승선에서 딱 0이 되게 나눠 씀
      else { let shel = false; for (const q of live) { const g = q.d - p.d; if (q !== p && g > 0 && g < H.shelter && Math.abs(q.y - p.y) < H.shelterW) { shel = true; break; } }
        const wind = p.rank === 1 ? 1 : shel ? H.windIn : H.windOut;   // 바람: 맨 앞 1 · 옆이 트인 자리 0.7 · 다른 포로 뒤에 붙음 0.3
        p.wind = wind; if (seg === 'S') m *= 1 - P.slip.windV * wind; const drain = H.burn * (H.wWind * wind + (1 - H.wWind) * HS.pace);
        p.hp = Math.max(0, p.hp - (drain + (p.boosting ? H.boost * wind : 0)) * dt); }   // 기운을 써도 바람을 덜 맞는 뒤쪽은 체력이 덜 닳음
      const hpF = zone ? p.hpAtKick : p.hp; if (hpF < H.low) m *= 1 - H.fade * (1 - hpF / H.low);
      if (!zone && prog > .06) { const gp = Math.max(0, live[0].d - p.d), d = (gp - P.target[p.style]) / P.pack.range; m *= 1 + P.pack.k * Math.max(seg === 'S' && p.style !== '후미' ? 0 : -1, Math.min(1, d)); }   // 후미는 직선에서도 무리 꼬리를 지킴(결승 직선 전까지 앞으로 나가지 않음)   // 직선에서는 붙어 오는 뒷주자를 붙잡지 않음 — 바람을 덜 맞는 만큼 따라붙음   // 결승 직선 전까지: 성격마다 좋아하는 자리(선두와 거리)를 지키며 무리를 이룸 — 선두 맨 앞 · 추격 바로 뒤 · 중위 무리 가운데 · 후미 맨 뒤에서 힘을 아낌   // 무리: 결승 직선 전까지는 뒤처진 포로가 무리에 끌려가 크게 벌어지지 않음 — 승부는 결승 직선에서
      if (prog > H.lap2At && !zone) m *= 1 - H.lap2 * Math.max(0, H.fatHp - p.hp) / H.fatHp;   // 후반: 앞에서 바람을 맞느라 체력이 빠진 포로부터 지침   // 후반: 힘을 다 쓴 포로는 처지고, 아낀 포로는 조금만 빨라짐(진짜 힘은 결승 직선에서)   // 2바퀴째: 힘을 아껴 둔 포로는 빨라지고, 다 쓴 포로는 느려짐 — 뒤처진 무리가 따라붙음   // 체력이 바닥나면 느려짐 · 스퍼트 구간에선 들어설 때 체력으로 정함(스퍼트에 다 쏟아도 더 느려지지 않음, 지쳐서 들어온 포로는 계속 처짐)
      if (p.drafting) { m *= 1 + P.slip.bonus * (left < race.course.home ? P.hp.zoneSlip : 1) * (1 - .4 * (f.d - p.d) / P.slip.gap); if (ck > .05 && f.d - p.d > P.slip.gap) p.cheerHelp = '슬립'; }
      p.headwind = seg === 'S' && p.rank === 1;          // 맨 앞은 바람을 정면으로 맞음
      if (p.headwind) { m *= 1 - P.slip.wind * (1 - P.cheer.wind * ck); if (ck > .05) p.cheerHelp = '바람'; }
      let tv = P.v0 * m;
      // 길막: 바로 앞에 겹쳐 달리는 포로가 있으면 빈 쪽으로 비켜 추월, 빈 곳이 없으면 뒤따라감
      const B = P.body, hw = halfW(p.d, race.course) - B.wid / 2;
      let fr = null; for (const q of live) { if (q === p) continue; const g = q.d - p.d; if (g > 0 && g < B.len * 1.6 && Math.abs(q.y - p.y) < B.wid) { if (!fr || g < fr.d - p.d) fr = q; } }
      p.blocked = false; if (!fr) p.chance = false;
      if (p.sq > 0) { p.sq -= dt; tv *= 1 - P.squeeze.slow; fr = null; }   // 비집고 나가는 중: 앞 포로 옆을 어깨로 밀며 지나감
      if (fr && tv > fr.v * .98) {
        const tol = B.wid * .95 * (1 - P.cheer.squeeze * ck), clear = y => y >= -hw && y <= hw && !live.some(q => q !== p && Math.abs(q.y - y) < tol && q.d - p.d > -B.len * .6 && q.d - p.d < B.len * 1.2);
        let c1 = p.y + B.wid * 1.05, c2 = p.y - B.wid * 1.05, o1 = clear(c1), o2 = clear(c2);
        for (let k = 2; k <= 4 && !o1 && !o2; k++) { c1 = p.y + B.wid * 1.05 * k; c2 = p.y - B.wid * 1.05 * k; o1 = clear(c1); o2 = clear(c2); }   // 바로 옆이 막혀도 두세 줄 옆까지 빈 줄을 찾아 옮겨 감(길 폭 8마리)
        const kc = kapAt(race.course, Math.max(0, p.d)), inSide = Math.sign(kc) || (R() < .5 ? 1 : -1), want = Math.abs(kc) > P.inside.minK && p.apt === '코너' ? -inSide : inSide;   // 코너에서: 코너형은 바깥으로, 나머지는 안쪽으로 비켜 감
        if (o1 || o2) p.ty = o1 && o2 ? (want > 0 ? c1 : c2) : o1 ? c1 : c2;
        p.chance = !!(o1 || o2); if (ck > .05) p.cheerHelp = '길막';
        if (fr.d - p.d < B.len * 1.15 && Math.abs(p.ty - p.y) > .2 ? true : fr.d - p.d < B.len * 1.15) { tv = Math.min(tv, fr.v); p.blocked = true; }
      }
      if (p.blocked) p.blockRun = (p.blockRun || 0) + dt; else if (p.blockRun) { if (p.blockRun >= .5) p.blockLong = (p.blockLong || 0) + p.blockRun; p.blockRun = 0; }   // 0.5초 넘게 갇혀 있던 시간만 따로 셈(잠깐 걸렸다 옆으로 빠진 건 빼고)
      if (p.blocked) { p.passWait += dt; p.blockT += dt;
        const S = P.squeeze, fit = ((p.apt === '직진') === (seg === 'S') ? S.good : S.bad) * (p.kicking ? S.kick : 1) * (P.hp.style[p.style].sq || 1);   // 중위는 틈을 잘 봄
        const ch = (S.base + S.grow * p.passWait) * fit * Math.pow(11.5 / race.course.width, S.narrow) * (1 + S.cheer * ck) * (.35 + .65 * p.e / E.cap) * dt;
        if (R() < ch) { p.sq = S.time; p.squeezes++; p.passWait = 0; p.blocked = false; tv = P.v0 * m * (1 - S.slow); const c = Math.min(p.e, S.cost * (p.style === '중위' ? S.nunchi : 1)); p.e -= c; p.eSpent += c; if (c < S.cost) p.hp = Math.max(0, p.hp - (S.cost - c) * .4);   // 기운이 모자라면 모자란 만큼 체력으로 냄 race.squeezeEvent = p.i;
          p.ty = Math.max(-hw, Math.min(hw, p.y + (fr.y >= p.y ? -1 : 1) * B.wid * .55)); if (ck > .05) p.cheerHelp = '길막'; } }
      else p.passWait = Math.max(0, p.passWait - dt * 2);
      const V = P.vent;   // 길막 보상: 막힌 동안 답답함이 기운이 되고, 풀리면 확실히 치고 나감
      if (p.blocked) { p.rage += dt; const g = Math.min(E.cap - p.e, V.charge * dt); p.e += g; p.eVent = (p.eVent || 0) + g; }
      else if (p.rage >= V.min) { p.burst = Math.min(V.max, p.rage * V.k); p.sq = Math.max(p.sq, V.pass); p.bursts++; p.rage = 0; race.burstEvent = p.i; }
      else p.rage = Math.max(0, p.rage - dt);
      if (!fr && p.sq <= 0 && p.burst <= 0) {   // 성격마다 좋아하는 자리: 선두 가운데(가장 빠른 길) · 추격 선두 바로 뒤 · 중위 틈을 찾아 좌우로 · 후미 바깥쪽(막판엔 바깥에서 몰아침)
        const ld = live[0]; let pref = 0; const ka = kapAhead(race.course, Math.max(0, p.d), P.inside.look), corner = Math.abs(ka) > P.inside.minK;
        if (p.style === '중위') { p.weaveT = (p.weaveT ?? 0) - dt; if (p.weaveT <= 0) { p.weave = (R() * 2 - 1) * hw * .35; p.weaveT = 1 + R() * 1.2; } }
        if (corner) pref = Math.sign(ka) * hw * P.inside.w[p.style] + (p.style === '중위' ? p.weave * .4 : 0);   // 코너가 다가오면 안쪽으로 파고듦(선두가 가장 깊게, 후미는 조금 바깥의 넓은 라인)
        else if (p.style === '추격') pref = ld !== p && ld.d - p.d < 25 ? ld.y + (ld.y > 0 ? -1 : 1) * B.wid * .6 : 0;   // 선두 바로 뒤, 반 마리쯤 안쪽으로 비켜 — 바람은 피하고 언제든 옆으로 나갈 수 있게
        else if (p.style === '중위') pref = p.weave;
        else if (p.style === '후미') pref = hw * (prog < P.backAt ? .7 : .95);
        p.ty += (pref - p.ty) * Math.min(1, P.lane.k * dt); }
      p.ty = Math.max(-hw, Math.min(hw, p.ty)); const dy = p.ty - p.y; const sv = B.side * (1 + P.cheer.side * ck) * ((p.apt === '직진') === (seg === 'S') ? P.apt.side : 1);   // 적성 구간에선 옆으로도 빨리 비켜 추월이 쉬움
      p.y += Math.max(-sv * dt, Math.min(sv * dt, dy)); p.y = Math.max(-hw, Math.min(hw, p.y));
      p.v = race.t === 0 ? tv * .5 : p.v + (tv - p.v) * P.accel; if (p.blocked) p.v = Math.min(p.v, tv);
    }
    for (const p of race.poros) {
      if (p.fin !== null) continue;
      p.d += p.v * dt;
      if (p.d >= race.total) { p.d = race.total; p.fin = race.t + dt; race.finished.push(p.i); }
    }
    race.t += dt;
    // 추월 · 선두 교체는 앞선 차이가 2 이상 벌어졌을 때만 셈(나란히 달리며 엎치락뒤치락하는 건 한 번)
    const o2 = ranks(race), lead = o2[0];
    if (race.lastLead < 0) race.lastLead = lead.i;
    else if (lead.i !== race.lastLead && lead.d - race.poros[race.lastLead].d > 2 && race.t > 3) { race.leadChanges++; race.lastLead = lead.i; race.leadEvent = lead.i; }
    if (!race.ahead) race.ahead = {};
    for (let a = 0; a < o2.length; a++) for (let b = a + 1; b < o2.length; b++) { const x = o2[a], y = o2[b], key = x.i < y.i ? x.i + '-' + y.i : y.i + '-' + x.i, gap = x.d - y.d, cur = race.ahead[key];
      if (cur === undefined) { race.ahead[key] = x.i; continue; }
      if (cur !== x.i && gap > 2 && x.fin === null && race.t > 3) { race.ahead[key] = x.i; race.passes++; } }
    if (race.finished.length === race.poros.length) race.done = true;
  }
  function giveSnack(race, i) {        // 한 판에 한 번, 기운을 가득 채움. 기운이 많이 남아 있으면 넘치는 만큼 버려짐
    const p = race.poros[i];
    if (p.snacked) return { res: 'used', gain: 0 };
    const gain = Math.min(P.snack, P.energy.cap - p.e); p.e += gain; p.snacked = true; p.snackAt = race.t; p.snackGain = gain;
    return { res: gain >= P.snack * .8 ? 'ok' : gain >= P.snack * .4 ? 'half' : 'waste', gain };
  }
  const api = { P, STRAT, halfW, CIRCUITS: BUILT, rng, makeCourse, segAt, newRace, step, ranks, giveSnack };
  if (typeof module !== 'undefined') module.exports = api; else root.PoroEngine = api;
})(this);

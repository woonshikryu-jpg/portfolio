// 포로 경주 엔진 v3 — 시뮬레이션(node)과 프로토타입(브라우저)이 같은 파일을 씀
// 핵심
//  · 기운(0~100): 직선 · 코너 어디서든 쓸 수 있음. 쓰는 동안 빨라지는 정도 = 기운 효과 × 남은 체력 비율. 안 쓰고 달리면 다시 참
//  · 체력(100 → 바닥 20): 맞는 바람 · 기운 사용만큼 닳고, 다시 차지 않음. 0이 되지는 않음
//  · 바람: 맨 앞 · 혼자 달리면 정면으로, 앞 포로 바로 뒤에 붙으면 적게 → 인코스(레일)를 따라 「기차놀이」하듯 한 줄로 붙어 감
//  · 추월: 앞 포로보다 빨리 가려면 한 줄 바깥(아웃코스)으로 나가서 지나간 뒤 다시 레일로 들어옴
//  · 결승 직선: 들어서는 순간의 남은 체력 · 기운으로 도착 시간이 정해짐 → 거리 대 체력의 싸움, 마지막 40%에서 뒤가 몰아침
(function (root) {
  const P = {
    L: 4000, laps: 1, seg: 8, v0: 48, dt: 0.1,   // 한 바퀴 4,000m를 한 번 돎 · 기본 속도 초속 48m
    apt: { up: 0.008, down: 0.008, cUp: 0.012, cDown: 0.008, boostFit: 1.15, boostUnfit: 0.95, side: 1.6, outK: 0.3, charge: 1.2, homeUp: 0.004 },
    //  적성: 맞는 구간(직진형 = 직선, 코너형 = 코너, 고속 코너는 공통) 속도 +1% · 기운 효과 ×1.15 · 기운 충전 ×1.2 · 옆으로 비키는 속도 ×1.6, 안 맞는 구간 −1% · 기운 효과 ×0.95
    //        코너형은 바깥 길 손해 ×0.3 · 결승 직선은 접전이라 작은 차이도 크게 작용 — 서킷마다 유리한 적성이 갈림
    energy: { cap: 100, start: 100, boost: 0.2, use: 20, charge: 7 },
    //  기운: 쓰는 동안 속도 +(20% × 남은 체력 비율) · 1초에 20 소모 · 안 쓰는 동안 1초에 7 충전(맞는 구간이면 ×1.5)
    hp: { start: 100, floor: 20, cruise: 0.12, wind: 0.78, boost: 0.6, form: 0.1 },
    //  체력: 1초에 (0.25 + 0.75 × 바람) 닳고, 기운을 쓰는 동안 0.9 × (0.5 + 0.5 × 바람) 더 닳음 · 바닥 20 · 판마다 소모량 ±10%(그날 컨디션)
    wind: { lead: 0.66, open: 0.8, shelter: 0.3, gap: 14, side: 2.2, speed: 0.07 },
    //  바람: 맨 앞 1 · 혼자 0.8 · 앞 포로 14m 안 · 옆 2.2m 안에 붙으면 0.3 / 직선 · 고속 코너에서 속도 −(7% × 바람)
    home: { base: 46, hp: 8.73, e: 2.78, luck: 0.015, late: 0.4 },
    //  결승 직선 속도(m/초) = 46 + 8.7 × 남은 체력 비율 + 2.8 × 남은 기운 비율, 그날 막판 컨디션 ±1.5% — 앞 60%는 다 같이, 마지막 40%에서 차이가 한꺼번에 드러남(도착 시간은 같게)
    pace: { k: 0.12, range: 5, cost: 0.44, target: { '선두': 0, '추격': 4, '중위': 12.6, '후미': 13.6 } },
    //  자리 잡기(기수처럼 페이스 조절): 성격마다 원하는 자리(선두와 0 · 5 · 10 · 17m)를 향해 속도를 최대 ±8% 조절. 따라붙을 땐 체력을 더 쓰고(×0.6), 늦출 땐 아낌
    accel: 0.22,
    track: { start: 30, narrow: 14, taper: [30, 160] },       // 길 폭: 출발 30m → 서킷 폭(22~26m, 8마리 나란히)
    body: { len: 3.4, wid: 2.4, side: 7 },                  // 포로 크기 · 옆으로 비키는 속도(초당 m)
    rail: { gap: 0.4, back: 1.4, look: 2 },                 // 레일(인코스)에서 벽과의 틈 · 추월 후 앞 포로를 몸 길이 1.4배 넘게 지나면 레일로 돌아옴
    inside: { k: 1, max: 0.2 },                             // 인코스: 코너 안쪽은 도는 길이 짧아 같은 힘으로 더 앞으로 감(반지름 R, 안쪽 y m → ÷(1 − y/R))
    cheer: { cap: 1.6, front: 0.3 },                         // 응원은 결과에 영향 없음(중계 출연 비중만)
    snack: 30,                                             // (기획에서 뺀 기능 — 함수만 남겨 둠)
    form: 0.02, noise: 0.015, dash: { until: 0.06, k: 0.05 },
    //  타고난 차이: 판마다 ±2% · 0.1초마다 ±1.5% 흔들림 · 선두는 출발 6% 동안 +5% 대시
    style: {
      // 성격 = 기운을 쓰는 계획(keep: 이 아래로는 아낌) + 원하는 자리(pace.target)
      '선두': { keep: 48.8, lead: 3.8, lane: 0 },      // 맨 앞을 원함. 앞에 누가 있으면 10m 안에서 기운으로 앞질러 가고, 뒤에서 3m 안으로 붙으면 떼어 냄
      '추격': { keep: 27.5, lane: 0 },               // 선두 바로 뒤. 자리보다 3m 넘게 처지면 기운으로 따라붙음
      '중위': { keep: 65.1, lane: 0 },             // 무리 가운데. 레일에서 반 줄 떨어져 틈을 봄
      '후미': { keep: 75.6, lane: 0 }                // 무리 꼬리에 붙어 아낌. 8m 넘게 처질 때만 따라붙음
    }
  };
  // 성격 = 기운을 언제 쓰는가 (prog 경주 진행도, e 기운, gap 선두와 거리, behind 바로 뒤 포로와의 거리)
  const STRAT = {
    '선두': (p, prog, gap, behind) => p.e > P.style['선두'].keep && ((gap > 0 && gap < 10) || (gap === 0 && behind < P.style['선두'].lead)),
    '추격': (p, prog, gap) => p.e > P.style['추격'].keep && gap > P.pace.target['추격'] + 3,
    '중위': (p, prog, gap) => p.e > P.style['중위'].keep && gap > P.pace.target['중위'] + 4,
    '후미': (p, prog, gap) => p.e > P.style['후미'].keep && gap > P.pace.target['후미'] + 8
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
    if (course.railSign === undefined) course.railSign = Math.sign(course.kap.reduce((a, b) => a + b, 0)) || -1;   // 레일(인코스) = 서킷이 주로 꺾이는 쪽
    return { R, course, t: 0, done: false, total: P.L * P.laps, finished: [], passes: 0, leadChanges: 0, lastLead: -1,
      poros: entries.map((e, i) => ({ i, name: e.name, apt: e.apt, style: e.style, d: 0, y: (i - 3.5) * 3.2, ty: (i - 3.5) * 3.2, blocked: false, passing: null, burst: 0, bursts: 0, sq: 0, squeezes: 0, blockT: 0, blockLong: 0, blockRun: 0,
        hp: P.hp.start, e: P.energy.start, eSpent: 0, boosting: false, drafting: false, wind: 1, kicking: false, kickFrom: null, hpAtKick: null, eAtKick: null, vHome: null, snacked: false,
        fin: null, v: 0, nz: 0, form: 1 + (R() * 2 - 1) * P.form, drain: 1 + (R() * 2 - 1) * P.hp.form, rank: i + 1, cheerK: 0, cheerHelp: null })) };
  }
  function halfW(d, course) { const T = P.track, n = course ? course.width : T.narrow, k = Math.max(0, Math.min(1, (d - T.taper[0]) / (T.taper[1] - T.taper[0]))); return (T.start + (n - T.start) * k) / 2; }
  function ranks(race) { return race.poros.slice().sort((a, b) => (a.fin ?? 1e9) - (b.fin ?? 1e9) || b.d - a.d); }
  function step(race, cheerShare) {
    const dt = P.dt, R = race.R, E = P.energy, H = P.hp, W = P.wind, B = P.body, course = race.course, rs = course.railSign;
    ranks(race).forEach((p, k) => p.rank = k + 1);
    const live = race.poros.filter(p => p.fin === null).sort((a, b) => b.d - a.d);
    const lead = live[0];
    for (const p of race.poros) {
      if (p.fin !== null) continue;
      const prog = Math.max(0, p.d) / race.total, seg0 = segAt(course, p.d), straight = seg0 === 'S', fast = seg0 !== 'C';
      const left = race.total - p.d, home = left < course.home, hw = halfW(p.d, course) - B.wid / 2;
      const neutral = seg0 === 'F', fit = !neutral && (p.apt === '직진' ? straight : !straight), unfit = !neutral && !fit;   // 지금 구간이 적성에 맞나(고속 코너는 둘 다 아님)
      p.nz += ((R() * 2 - 1) - p.nz) * .15;
      let m = p.form * (1 + p.nz * P.noise * 2);
      // 바람: 바로 앞(14m 안 · 옆 2.2m 안)에 포로가 있으면 바람을 적게 맞음
      let shel = null; for (const q of live) { const g = q.d - p.d; if (q !== p && g > 0 && g < W.gap && Math.abs(q.y - p.y) < W.side && (!shel || g < shel.d - p.d)) shel = q; }
      p.wind = p === lead ? W.lead : shel ? W.shelter : W.open; p.drafting = !!shel && fast;
      if (!home) {
        // 적성
        m *= fit ? 1 + (straight ? P.apt.up : P.apt.cUp) : unfit ? 1 - (straight ? P.apt.down : P.apt.cDown) : 1;
        if (fast) m *= 1 - W.speed * p.wind;   // 직선 · 고속 코너: 맞는 바람만큼 느려짐 → 뒤에 붙은 포로가 따라붙음
        if (p.style === '선두' && prog < P.dash.until) m *= 1 + P.dash.k;
        // 기운: 성격 계획대로 어디서든 씀. 효과는 남은 체력 비율만큼
        const gap = Math.max(0, lead.d - p.d), bh = live.find(q => q.d < p.d), behind = bh ? p.d - bh.d : 99;
        p.boosting = p.e > 1 && (STRAT[p.style](p, prog, gap, behind) || (p.passing !== null && p.e > 25));
        let pc = 0; if (p !== lead && prog > .04) { const PC = P.pace; pc = Math.max(0, Math.min(1, (gap - PC.target[p.style] - PC.range) / PC.range)); m *= 1 + PC.k * pc; }   // 자리 잡기: 원하는 자리보다 많이 처지면 힘을 내서 따라붙음(늦추는 건 앞 포로 뒤에 붙어 가는 것으로 자연스럽게)
        if (p.boosting) { m *= 1 + E.boost * p.hp / H.start * (fit ? P.apt.boostFit : unfit ? P.apt.boostUnfit : 1); const u = Math.min(p.e, E.use * dt); p.e -= u; p.eSpent += u; }
        else p.e = Math.min(E.cap, p.e + E.charge * (fit ? P.apt.charge : 1) * dt);
        // 체력: 바람 + 기운 사용, 바닥 20
        const drain = (H.cruise + H.wind * p.wind + (p.boosting ? H.boost * (.5 + .5 * p.wind) : 0) + P.pace.cost * Math.max(0, pc) - P.pace.cost * .5 * Math.max(0, -pc)) * p.drain;
        p.hp = Math.max(H.floor, p.hp - drain * dt);
      } else {
        // 결승 직선: 들어서는 순간 남은 체력 · 기운으로 직선 속도가 정해짐
        if (p.kickFrom === null) { p.kickFrom = p.rank; p.hpAtKick = p.hp; p.eAtKick = p.e; const Hm = P.home;
          p.vHome = (Hm.base + Hm.hp * p.hp / H.start + Hm.e * p.e / E.cap) * (1 + (R() * 2 - 1) * Hm.luck) * (p.apt === '직진' ? 1 + P.apt.homeUp : 1); }
        p.kicking = true; p.boosting = p.e > 0;
        const tLeft = Math.max(.3, left / p.vHome); p.eSpent += Math.min(p.e, p.e / tLeft * dt); p.e = Math.max(0, p.e - p.e / tLeft * dt); p.hp = Math.max(H.floor, p.hp - (p.hp - H.floor) / tLeft * dt);
        if (p.vLate === undefined) { const Hm = P.home, vc = Hm.base + Hm.hp * .55 + Hm.e * .5, a = 1 - Hm.late, T = left / p.vHome, rest = T - a * left / vc;
          p.vEarly = vc; p.vLate = rest > .2 ? Math.min(p.vHome * 1.6, Hm.late * left / rest) : p.vHome; p.lateAt = left * Hm.late; }   // 결승 직선 앞부분은 다 같이 달리고, 마지막 40%에서 남은 체력 차이가 한꺼번에 드러남(도착 시간은 같음)
        m = (left > p.lateAt ? p.vEarly : p.vLate) / P.v0 * (1 + p.nz * P.noise);
      }
      // 인코스: 코너 안쪽은 길이 짧음(코너형은 바깥 길 손해가 적음)
      const kp = kapAt(course, Math.max(0, p.d)); if (kp) { let g = kp * p.y * P.inside.k; if (g < 0 && p.apt === '코너') g *= P.apt.outK; m /= 1 - Math.max(-P.inside.max, Math.min(P.inside.max, g)); }
      let tv = P.v0 * m;
      // 레일(인코스)을 따라 한 줄로 · 앞 포로보다 빠르면 한 줄 바깥으로 나가 추월하고 다시 레일로
      const railY = rs * (hw - P.rail.gap), outDir = -rs, lane = B.wid * 1.15;
      let fr = null; for (const q of live) { if (q === p) continue; const g = q.d - p.d; if (g > 0 && g < B.len * 1.7 && Math.abs(q.y - p.y) < B.wid * .95 && (!fr || g < fr.d - p.d)) fr = q; }
      const clear = (y, ahead, back) => y * rs <= hw + .01 && -y * rs <= hw + .01 && !live.some(q => q !== p && Math.abs(q.y - y) < B.wid * .95 && q.d - p.d > -B.len * back && q.d - p.d < B.len * ahead);
      p.blocked = false;
      p.following = false;
      if (fr && tv > fr.v * 1.005) {
        const wantPass = p.boosting || home || tv > fr.v * 1.1;   // 기운을 써서 치고 나갈 때 · 결승 직선 · 앞 포로가 확실히 느릴 때만 추월하러 나감. 아니면 뒤에 붙어 감(기차놀이)
        if (!wantPass) { tv = Math.min(tv, fr.v * (fr.d - p.d < B.len * 1.3 ? 1 : 1.01)); p.following = true; }
        let to = null; if (wantPass) for (let k = 1; k <= 6 && to === null; k++) { const y = p.y + outDir * lane * k; if (Math.abs(y) > hw + .01) break; if (clear(y, 1.6, .7)) to = y; }   // 바깥으로 한 줄씩 빈 줄을 찾음
        if (to === null && p.apt === '직진' === false) { const y = p.y - outDir * lane; if (Math.abs(y) <= hw && clear(y, 1.6, .7)) to = y; }   // 코너형은 안쪽 틈도 노림
        if (to !== null) { if (p.passing === null) p.passOuts = (p.passOuts || 0) + 1; p.ty = to; p.passing = fr.i; }
        if (wantPass && fr.d - p.d < B.len * 1.2) { tv = Math.min(tv, fr.v); p.blocked = true; }
      }
      // 추월을 마쳤으면(지나간 포로를 몸 길이 1.4배 넘게 앞섰으면) 레일 쪽으로 한 줄씩 돌아옴
      if (p.passing !== null) { const q = race.poros[p.passing]; p.passT = (p.passT || 0) + dt; if (q.fin !== null || p.d - q.d > B.len * P.rail.back || q.d - p.d > B.len * 4 || p.passT > 2.5) { p.passing = null; p.passT = 0; } }
      if (p.passing === null && !p.blocked) {
        const st = P.style[p.style], want = home && p.style === '후미' ? railY + outDir * lane * 3 : railY + outDir * lane * (st.lane || 0);
        const step1 = Math.abs(want - p.y) < lane ? want : p.y + Math.sign(want - p.y) * lane;
        if (Math.abs(step1 - p.y) > .05 && clear(step1, 0.9, 0.5)) p.ty = step1; else if (Math.abs(want - p.y) < .05) p.ty = want; else p.ty = p.y;   // 레일 쪽 줄이 비면 한 줄씩 들어감, 아니면 지금 줄 유지
      }
      p.ty = Math.max(-hw, Math.min(hw, p.ty));
      const sv = B.side * (fit ? P.apt.side : 1), dy = p.ty - p.y; p.y += Math.max(-sv * dt, Math.min(sv * dt, dy)); p.y = Math.max(-hw, Math.min(hw, p.y));
      p.v = race.t === 0 ? tv * .5 : p.v + (tv - p.v) * P.accel; if (p.blocked) p.v = Math.min(p.v, tv);
      if (p.blocked) { p.blockT += dt; p.blockRun += dt; } else if (p.blockRun) { if (p.blockRun >= .5) p.blockLong += p.blockRun; p.blockRun = 0; }
      const ck = cheerShare ? Math.min(P.cheer.cap, (cheerShare[p.i] || 0) * race.poros.length) / P.cheer.cap : 0; p.cheerK = ck;
    }
    for (const p of race.poros) {
      if (p.fin !== null) continue;
      p.d += p.v * dt;
      if (p.d >= race.total) { p.d = race.total; p.fin = race.t + dt; race.finished.push(p.i); }
    }
    race.t += dt;
    const o2 = ranks(race), ld = o2[0];
    if (race.lastLead < 0) race.lastLead = ld.i;
    else if (ld.i !== race.lastLead && ld.d - race.poros[race.lastLead].d > 2 && race.t > 3) { race.leadChanges++; race.lastLead = ld.i; race.leadEvent = ld.i; }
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

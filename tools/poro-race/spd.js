// 구간별 평균 속도(m/초): 1바퀴 끝(50%) 기준 앞 3마리 vs 뒤 3마리
const E = require('./engine.js'); const STY = ['선두','추격','중위','후미'], APT = ['직진','코너'];
const over = JSON.parse(process.argv[3] || '{}'); for (const k in over) { const p = k.split('.'); let o = E.P; while (p.length > 1) o = o[p.shift()]; o[p[0]] = over[k]; }
const N = +process.argv[2] || 150, B = [0, .25, .5, .75, .9, 1];
E.CIRCUITS.forEach((c, ci) => { const acc = B.slice(1).map(() => ({ f: 0, fn: 0, b: 0, bn: 0, hf: 0, hb: 0 }));
  for (let s = 1; s <= N; s++) { const R = E.rng(s * 7919 + 13 + ci); const en = Array.from({ length: 8 }, () => ({ apt: APT[Math.floor(R() * 2)], style: STY[Math.floor(R() * 4)] }));
    const race = E.newRace(en, c, s + ci * 99991), lowAt = en.map(() => null), dl = en.map(() => R() * 3); const log = [];
    while (!race.done) { E.step(race, en.map(() => 1 / 8)); race.poros.forEach((p, i) => { if (p.e < 20 && lowAt[i] === null) lowAt[i] = race.t; if (lowAt[i] !== null && !p.snacked && race.t - lowAt[i] >= dl[i]) E.giveSnack(race, i); });
      log.push(race.poros.map(p => [p.d / race.total, p.v, p.hp, p.fin])); }
    // 그룹: 각 구간 시작 시점의 앞 3 / 뒤 3
    for (let k = 0; k < B.length - 1; k++) { const t0 = log.findIndex(r => Math.max(...r.map(x => x[0])) >= B[k]); const rk = log[Math.max(0, t0)].map((x, i) => [x[0], i]).sort((a, b) => b[0] - a[0]); const F = rk.slice(0, 3).map(x => x[1]), Bk = rk.slice(5).map(x => x[1]);
      for (let t = Math.max(0, t0); t < log.length; t++) { const lead = Math.max(...log[t].map(x => x[0])); if (lead >= B[k + 1]) break; const a = acc[k];
        F.forEach(i => { if (log[t][i][3] === null) { a.f += log[t][i][1]; a.fn++; a.hf += log[t][i][2]; } }); Bk.forEach(i => { if (log[t][i][3] === null) { a.b += log[t][i][1]; a.bn++; a.hb += log[t][i][2]; } }); } } }
  console.log(c.name + ' (선두 진행 구간: 앞3 속도 / 뒤3 속도 · 체력)'); acc.forEach((a, k) => console.log(`  ${B[k] * 100}~${B[k + 1] * 100}%: 앞3 ${(a.f / a.fn).toFixed(2)} / 뒤3 ${(a.b / a.bn).toFixed(2)} m/초 · 체력 ${Math.round(a.hf / a.fn)} / ${Math.round(a.hb / a.bn)}`)); });

// 무리 간격 점검: 꼴찌가 선두에서 얼마나 떨어지는지 · 선두 그룹이 지치는지
const E = require('./engine.js'); const STY = ['선두','추격','중위','후미'], APT = ['직진','코너'];
const over = JSON.parse(process.argv[3] || '{}'); for (const k in over) { const p = k.split('.'); let o = E.P; while (p.length > 1) o = o[p.shift()]; o[p[0]] = over[k]; }
const N = +process.argv[2] || 300, out = {};
E.CIRCUITS.forEach((c, ci) => { const g = { 25: 0, 50: 0, 75: 0, 90: 0 }, hpTop = { 50: 0, 90: 0 }, hpBot = { 50: 0, 90: 0 }; let fin = 0, top3hp = 0, win = {}, cnt = {}, back = 0;
  for (let s = 1; s <= N; s++) { const R = E.rng(s * 7919 + 13 + ci); const en = Array.from({ length: 8 }, () => ({ apt: APT[Math.floor(R() * 2)], style: STY[Math.floor(R() * 4)] }));
    const race = E.newRace(en, c, s + ci * 99991), lowAt = en.map(() => null), dl = en.map(() => R() * 3), seen = {}; let r75 = null;
    while (!race.done) { E.step(race, en.map(() => 1 / 8)); race.poros.forEach((p, i) => { if (p.e < 20 && lowAt[i] === null) lowAt[i] = race.t; if (lowAt[i] !== null && !p.snacked && race.t - lowAt[i] >= dl[i]) E.giveSnack(race, i); });
      const o = E.ranks(race), pr = o[0].d / race.total * 100;
      for (const k of [25, 50, 75, 90]) if (!seen[k] && pr >= k) { seen[k] = 1; g[k] += o[0].d - o[7].d; if (hpTop[k] !== undefined) { hpTop[k] += (o[0].hp + o[1].hp + o[2].hp) / 3; hpBot[k] += (o[5].hp + o[6].hp + o[7].hp) / 3; } if (k === 75) r75 = race.poros.map(p => p.rank); }
      if (race.finished.length === 1 && !seen.f) { seen.f = 1; fin += o[0].d - o[7].d; } }
    const w = race.finished[0]; if (r75[w] >= 4) back++;
    en.forEach((e, i) => { cnt[e.style] = (cnt[e.style] || 0) + 1; if (w === i) win[e.style] = (win[e.style] || 0) + 1; }); }
  out[c.name] = { '꼴찌와 선두 거리 25/50/75/90%/결승': [25, 50, 75, 90].map(k => Math.round(g[k] / N)).join('/') + '/' + Math.round(fin / N) + 'm', '체력 50%때 앞3/뒤3': Math.round(hpTop[50] / N) + '/' + Math.round(hpBot[50] / N), '체력 90%때 앞3/뒤3': Math.round(hpTop[90] / N) + '/' + Math.round(hpBot[90] / N), '500m전4위이하우승%': Math.round(back / N * 100), 각질: STY.map(k => k + ((win[k] || 0) / cnt[k] * 100).toFixed(1)).join(' ') }; });
console.log(JSON.stringify(out, null, 1));
